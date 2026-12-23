"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Option = { value: string; label: string };

// Two compact lists, so adding more occasions or product types never adds rows to the page.
// combos holds "occasion|category" pairs that have products; a pick that would show nothing clears the other list.
export function ShopFilters({ occasion, category, occasions, categories, combos }: {
  occasion: string; category: string; occasions: Option[]; categories: Option[]; combos: string[];
}) {
  const router = useRouter();
  const [picked, setPicked] = useState({ occasion, category });

  const go = (next: { occasion: string; category: string }) => {
    setPicked(next);
    const query = new URLSearchParams();
    if (next.occasion) query.set("occasion", next.occasion);
    if (next.category) query.set("category", next.category);
    router.push(query.size ? `/shop?${query}` : "/shop", { scroll: false });
  };

  const list = (id: string, label: string, value: string, all: string, options: Option[], onPick: (value: string) => void) => (
    <div className="min-w-0 flex-1">
      <label htmlFor={id} className="mb-1 block text-sm font-bold text-retro-dark">{label}</label>
      <div className="relative">
        <select id={id} value={value} onChange={(e) => onPick(e.target.value)}
          className="h-12 w-full appearance-none rounded-xl border-2 border-gray-200 bg-white pl-3 pr-8 text-base font-bold text-retro-dark hover:border-bubblegum">
          <option value="">{all}</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-grape">▼</span>
      </div>
    </div>
  );

  return (
    <div role="group" aria-label="Filter products" className="mx-auto mb-6 flex max-w-xs flex-col gap-3 sm:max-w-md sm:flex-row">
      {list("shop-occasion", "Occasion", picked.occasion, "All occasions", occasions, (value) =>
        go({ occasion: value, category: !value || combos.includes(`${value}|${picked.category}`) ? picked.category : "" }))}
      {list("shop-type", "Product type", picked.category, "All products", categories, (value) =>
        go({ category: value, occasion: !value || combos.includes(`${picked.occasion}|${value}`) ? picked.occasion : "" }))}
    </div>
  );
}
