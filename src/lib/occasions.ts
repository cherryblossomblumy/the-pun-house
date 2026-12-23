// "Shop by occasion". Each list follows what the card itself says it is for.
export type Occasion = { key: string; emoji: string; name: string; blurb: string; slugs: string[] };

export const occasions: Occasion[] = [
  { key: "valentines", emoji: "💘", name: "Valentine's Day", blurb: "Olive you, cannoli you. Puns for your favorite person.",
    slugs: ["olive-you", "my-one-cannoli", "you-pickle-my-fancy", "love-at-first-strike", "i-donut-know-what-i-d-do-without-you", "you-re-all-that-and-dim-sum", "you-make-miso-happy", "better-than-a-hole-in-one", "i-mozz-be-dreaming-greeting-card", "living-with-you-greeting-card",
      "appley-ever-after", "best-buds", "ikura-lot-about-you", "i-love-you-more-than-a-lily-bit", "crabsolutely", "my-life-would-succ-without-you", "its-hard-to-be-leave", "im-so-glad-i-fondue", "round-of-a-claws", "as-time-rose-by", "i-love-you-fairy-much", "all-i-avo-wanted", "you-make-my-heart-sink", "peas-be-mine", "will-you-brie-mine", "taco-bout-how-much"] },
  { key: "birthday", emoji: "🎂", name: "Birthday", blurb: "Another year punnier.",
    slugs: ["hap-brie-birthday", "out-of-this-world-birthday", "let-s-shellebrate", "best-by-par-birthday", "hope-your-birthday-is-lei-d-back", "have-a-fin-tastic-day", "you-re-mermaizing"] },
  { key: "anniversary", emoji: "💞", name: "Love & Anniversary", blurb: "For the one you're stuck with, happily.",
    slugs: ["better-than-a-hole-in-one", "you-make-miso-happy", "love-at-first-strike", "my-one-cannoli", "olive-you", "you-pickle-my-fancy", "i-mozz-be-dreaming-greeting-card", "living-with-you-greeting-card", "appley-ever-after", "as-time-rose-by", "all-i-avo-wanted", "im-so-glad-i-fondue"] },
  { key: "thank-you", emoji: "🙏", name: "Thank You", blurb: "Say thanks fur everything.",
    slugs: ["thanks-fur-everything", "you-bake-the-world-a-better-place", "i-donut-know-what-i-d-do-without-you"] },
  { key: "just-because", emoji: "😄", name: "Just Because", blurb: "No reason needed for a good groan.",
    slugs: ["have-a-fin-tastic-day", "i-donut-know-what-i-d-do-without-you", "you-re-all-that-and-dim-sum", "you-re-mermaizing", "sorry-i-lost-my-tempura", "my-one-cannoli"] },
];
