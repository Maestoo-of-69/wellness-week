"use client";

import { useSyncExternalStore } from "react";
import { createSampleWeek } from "@/lib/sample-data";
import { LANG_KEY, parseWeek, readItem, STATE_KEY } from "@/lib/storage";
import Dashboard from "./Dashboard";

const subscribe = () => () => {};

/**
 * The server and the first browser render use the sample week in English, so the markup
 * always matches. After hydration the dashboard is mounted again with the saved data.
 */
export default function WellnessApp() {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  if (!hydrated) {
    return (
      <div data-prerendered>
        <Dashboard initialWeek={createSampleWeek()} initialLang="en" initialDark={false} />
      </div>
    );
  }

  const lang = readItem(LANG_KEY);
  return (
    <Dashboard
      persist
      askLanguage={lang !== "en" && lang !== "ru"}
      initialWeek={parseWeek(readItem(STATE_KEY)) ?? createSampleWeek()}
      initialLang={lang === "ru" ? "ru" : "en"}
      initialDark={document.documentElement.dataset.theme === "dark"}
    />
  );
}
