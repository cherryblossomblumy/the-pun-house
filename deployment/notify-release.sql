-- Additive schema and one guarded publish routine for the Notify me catalog.
BEGIN;
CREATE TABLE IF NOT EXISTS catalog_releases (
  id varchar(64) PRIMARY KEY,
  draft jsonb NOT NULL,
  cap integer NOT NULL CHECK(cap BETWEEN 1 AND 99),
  published_at timestamp,
  accepting_orders boolean NOT NULL DEFAULT false,
  CHECK (id ~ '^[a-z0-9][a-z0-9-]{1,63}$')
);
CREATE TABLE IF NOT EXISTS catalog_release_media (
  release_id varchar(64) NOT NULL REFERENCES catalog_releases(id),
  slug varchar(255) NOT NULL,
  role varchar(8) NOT NULL CHECK (role IN ('front','inside')),
  image bytea NOT NULL CHECK(octet_length(image) BETWEEN 4 AND 1048576),
  PRIMARY KEY (release_id,slug,role)
);
ALTER TABLE products ADD COLUMN IF NOT EXISTS release_id varchar(64) REFERENCES catalog_releases(id),
  ADD COLUMN IF NOT EXISTS notify_only boolean NOT NULL DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS options jsonb;
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS size varchar(40), ADD COLUMN IF NOT EXISTS color varchar(40);
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS size varchar(40), ADD COLUMN IF NOT EXISTS color varchar(40);
CREATE TABLE IF NOT EXISTS availability_requests (
  id serial PRIMARY KEY,
  product_id integer NOT NULL REFERENCES products(id),
  email varchar(254) NOT NULL,
  requested_at timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'UTC'),
  UNIQUE (product_id,email)
);
CREATE INDEX IF NOT EXISTS availability_requests_product_time ON availability_requests(product_id,requested_at);
ALTER TABLE availability_requests ADD COLUMN IF NOT EXISTS first_name varchar(60);
CREATE TABLE IF NOT EXISTS contact_messages (
  id serial PRIMARY KEY,
  name varchar(80),
  email varchar(254) NOT NULL,
  message varchar(3000) NOT NULL,
  emailed boolean NOT NULL DEFAULT false,
  received_at timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
);
CREATE TABLE IF NOT EXISTS pun_of_day_signups (
  id serial PRIMARY KEY,
  email varchar(254) NOT NULL UNIQUE,
  token varchar(40) NOT NULL UNIQUE,
  signed_up_at timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'UTC'),
  welcome_sent_at timestamp,
  unsubscribed_at timestamp,
  sent_count integer NOT NULL DEFAULT 0,
  last_sent_on varchar(10)
);
CREATE TABLE IF NOT EXISTS newsletter_signups (
  id serial PRIMARY KEY,
  email varchar(254) NOT NULL UNIQUE,
  signed_up_at timestamp NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')
);

-- New product rows only come into existence on
-- successful commit. This invoker-security routine is not exposed as an HTTP action.
CREATE OR REPLACE FUNCTION publish_pun_notify_catalog(target varchar, approved_digest text)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER AS $$
DECLARE
  batch catalog_releases%ROWTYPE;
  category_id_value integer;
  inserted integer;
  updated integer;
BEGIN
  SELECT * INTO batch FROM catalog_releases WHERE id=target FOR UPDATE;
  IF NOT FOUND OR batch.published_at IS NOT NULL OR approved_digest IS NULL OR
    approved_digest !~ '^[0-9a-f]{64}$' OR
    encode(sha256(convert_to(jsonb_build_object('release',batch.id,'cap',batch.cap,'draft',batch.draft)::text,'UTF8')),'hex') <> approved_digest THEN
    RAISE EXCEPTION 'Release is missing, already published, or does not match the authorized digest';
  END IF;
  IF jsonb_typeof(batch.draft) IS DISTINCT FROM 'array' OR jsonb_array_length(batch.draft) <> 17 OR
     (SELECT count(DISTINCT a->>'slug') FROM jsonb_array_elements(batch.draft) a) <> 17 OR
     (SELECT count(DISTINCT a->>'sku') FROM jsonb_array_elements(batch.draft) a) <> 17 OR
     (SELECT count(*) FROM catalog_release_media WHERE release_id=target) <> 34 THEN
    RAISE EXCEPTION 'Release does not contain the exact number of distinct cards and image pairs';
  END IF;
  PERFORM 1 FROM catalog_release_media WHERE release_id=target FOR SHARE;
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(batch.draft) a
    WHERE COALESCE(a->>'slug','') !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR length(a->>'slug') > 150 OR
      a->>'price' IS DISTINCT FROM '7.99' OR
      COALESCE(length(trim(a->>'name')),0) NOT BETWEEN 1 AND 255 OR
      COALESCE(length(trim(a->>'tagline')),0) NOT BETWEEN 1 AND 255 OR
      COALESCE(length(trim(a->>'description')),0) NOT BETWEEN 1 AND 12000 OR
      COALESCE(length(trim(a->>'sku')),0) NOT BETWEEN 1 AND 200 OR
      COALESCE(a->>'frontHash','') !~ '^[0-9a-f]{64}$' OR COALESCE(a->>'insideHash','') !~ '^[0-9a-f]{64}$' OR
      NOT EXISTS (SELECT 1 FROM catalog_release_media WHERE release_id=target AND slug=a->>'slug' AND role='front' AND encode(sha256(image),'hex')=a->>'frontHash' AND substring(image from 1 for 3)=decode('ffd8ff','hex')) OR
      NOT EXISTS (SELECT 1 FROM catalog_release_media WHERE release_id=target AND slug=a->>'slug' AND role='inside' AND encode(sha256(image),'hex')=a->>'insideHash' AND substring(image from 1 for 3)=decode('ffd8ff','hex')) OR
      EXISTS (SELECT 1 FROM products p WHERE p.slug=a->>'slug' OR lower(trim(p.name))=lower(trim(a->>'name')))
  ) THEN RAISE EXCEPTION 'Release entry or media invalid, or name/slug collision'; END IF;
  SELECT id INTO STRICT category_id_value FROM categories WHERE slug='greeting-cards';
  INSERT INTO products (name,slug,tagline,description,price,image,images,category_id,featured,best_seller,stock_count,published,release_id,notify_only)
  SELECT a->>'name',a->>'slug',a->>'tagline',a->>'description',(a->>'price')::numeric,
    '/api/catalog-media/'||target||'/'||(a->>'slug')||'/front',
    jsonb_build_array('/api/catalog-media/'||target||'/'||(a->>'slug')||'/front','/api/catalog-media/'||target||'/'||(a->>'slug')||'/inside'),
    category_id_value,false,false,0,true,target,true
  FROM jsonb_array_elements(batch.draft) a;
  GET DIAGNOSTICS inserted=ROW_COUNT;
  UPDATE products SET price=7.99, notify_only=true
    WHERE products.published AND NOT products.notify_only AND round(price::numeric,2) IN (6.99,7.99) AND compare_price IS NULL AND category_id=category_id_value
    AND (id,slug) IN ((15,'hope-your-birthday-is-lei-d-back'),(18,'i-mozz-be-dreaming-greeting-card'),(19,'living-with-you-greeting-card'));
  GET DIAGNOSTICS updated=ROW_COUNT;
  IF updated<>3 OR (SELECT count(*) FROM products WHERE notify_only AND published)<>20 OR
      (SELECT count(*) FROM products WHERE notify_only AND (id,slug) IN ((15,'hope-your-birthday-is-lei-d-back'),(18,'i-mozz-be-dreaming-greeting-card'),(19,'living-with-you-greeting-card')))<>3 THEN
      RAISE EXCEPTION 'Existing three greeting cards differ from expected baseline';
  END IF;
  IF inserted<>17 THEN RAISE EXCEPTION 'Release count mismatch'; END IF;
  UPDATE catalog_releases SET published_at=now(),accepting_orders=false WHERE id=target;
  RETURN inserted+3;
END;
$$;
REVOKE EXECUTE ON FUNCTION publish_pun_notify_catalog(varchar,text) FROM PUBLIC;
COMMIT;

-- Failed admin sign-ins, for the lockout.
CREATE TABLE IF NOT EXISTS login_attempts (
  id serial PRIMARY KEY,
  ip varchar(64) NOT NULL,
  attempted_at timestamp NOT NULL DEFAULT now()
);
