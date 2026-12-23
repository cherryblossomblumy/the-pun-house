import Link from "next/link";
import { etsyReviewsUrl, etsySummary, type Review } from "@/lib/reviews";

export function Reviews({ reviews, heading }: { reviews: Review[]; heading: string }) {
  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-retro-dark" style={{ fontFamily: "var(--font-display)" }}>{heading}</h2>
        <p className="mt-2 font-semibold text-gray-600">
          <span aria-hidden="true" className="text-grape">★★★★★</span> {etsySummary}
        </p>
      </div>
      <ul className={`grid gap-4 ${reviews.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : "max-w-xl mx-auto"}`}>
        {reviews.map((review) => (
          <li key={review.name + review.date} className="rounded-2xl border-2 border-sunshine/40 bg-white p-5 shadow-md flex flex-col">
            <p aria-label="5 out of 5 stars" className="text-grape">★★★★★</p>
            <blockquote className="mt-2 flex-1 text-gray-700">&ldquo;{review.text}&rdquo;</blockquote>
            <p className="mt-3 text-sm font-bold text-retro-dark">{review.name}, {review.date}</p>
            <p className="text-sm text-gray-600">
              From Etsy:{" "}
              {review.slug ? <Link href={`/product/${review.slug}`} className="underline">{review.item}</Link> : review.item}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center">
        <a href={etsyReviewsUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-grape underline">Read all our reviews on Etsy</a>
      </p>
    </section>
  );
}
