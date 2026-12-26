// Cheap bot checks for the contact form. No outside service.
const scrambled = (s: string) => /^\S{10,}$/.test(s) && (s.match(/[a-z][A-Z]/g)?.length ?? 0) >= 3;

export function looksLikeBot(name: string | null, email: string, message: string, elapsed: unknown) {
  // The page reports how long the form was open. Scripts that post straight to the API don't.
  if (typeof elapsed !== "number" || elapsed < 3000) return true;
  const [local, domain] = email.split("@");
  if (/^(gmail|googlemail)\.com$/.test(domain) && local.split(".").length > 4) return true;
  return scrambled(message) || (!!name && scrambled(name) && !/\s/.test(message));
}
