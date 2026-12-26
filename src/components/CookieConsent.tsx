"use client";

import { useEffect, useState } from "react";
import { CONSENT_KEY } from "./Analytics";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const savedConsent = localStorage.getItem(CONSENT_KEY);

    if (!savedConsent) {
      setVisible(true);
    }
  }, []);

  function handleConsent(value: "accepted" | "declined") {
    localStorage.setItem(CONSENT_KEY, value);
    setVisible(false);

    window.dispatchEvent(new Event("pun-house-consent-change"));
  }

  if (!visible) {
    return null;
  }

  return (
    <div className="fixed bottom-3 left-3 right-3 z-[100] rounded-2xl border border-retro-dark/15 bg-white shadow-xl sm:right-auto sm:max-w-sm">
      <div className="flex flex-col gap-2 p-3">
        <div className="max-w-3xl">
          <p className="text-sm leading-5">OK to use analytics cookies? They help us improve the shop.</p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleConsent("declined")}
            className="px-4 py-2 rounded-full border-2 border-gray-200 text-retro-dark font-bold text-sm hover:border-grape transition-colors"
          >
            No Thanks
          </button>

          <button
            type="button"
            onClick={() => handleConsent("accepted")}
            className="px-5 py-2 rounded-full bg-retro-dark text-white font-bold text-sm hover:bg-grape transition-colors"
          >
            Accept Analytics
          </button>
        </div>
      </div>
    </div>
  );
}