import type { Category } from "@/lib/types";

/** Outline icons in the AVEGA style: 24px grid, 1.8 stroke, round caps. */
const PATHS = {
  movement: "M13.5 5.2a1.7 1.7 0 1 0 3.4 0 1.7 1.7 0 1 0-3.4 0M7 11l3.500-2.500L14 10l1.500 2.500 3 1M12 9.500l-1.500 5 3 2.500 1 4.500M9.500 16L8 19H4.500",
  nutrition: "M12 8c-1.500-1.500-6.500-2-6.500 4 0 4.500 3 8.500 5 8.500.7 0 1-.4 1.500-.4s.8.4 1.500.4c2 0 5-4 5-8.500 0-6-5-5.500-6.500-4ZM12 8c0-2.500 1-4.200 3.200-4.800",
  sleep: "M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500Z",
  mind: "M12 20.500C7 17 4 14 4 10a4 4 0 0 1 8-1.200A4 4 0 0 1 20 10c0 4-3 7-8 10.500Z",
  plus: "M12 5v14M5 12h14",
  check: "M5 12.500l4.500 4.500L19 7.500",
  minus: "M8 12h8",
  edit: "M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4",
  trash: "M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10.500 11v5M13.500 11v5",
  reset: "M4.500 12a7.500 7.500 0 1 0 2.300-5.400M4.500 4.500V9H9",
  sun: "M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2.500V5M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800",
  moon: "M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500Z",
  flame: "M12 21c-3.600 0-6-2.400-6-5.700 0-4 3.500-5.300 4-10.300 3 1.500 4 4 3.800 6.200 1-.5 1.600-1.400 1.800-2.400 1.600 1.600 2.400 4 2.400 6.200C18 18.600 15.600 21 12 21Z",
  star: "M12 3.800l2.500 5.200 5.700.8-4.100 4 1 5.600-5.100-2.700-5.100 2.700 1-5.600-4.100-4 5.700-.8Z",
  alert: "M12 8v5M12 16.200v.1M3.500 12a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0",
  lock: "M6.500 11h11v8.500h-11ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
} as const;

export type IconName = keyof typeof PATHS;

interface IconProps {
  name: IconName;
  className?: string;
}

export default function Icon({ name, className = "size-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Each category has its own colour and icon, so colour is never the only cue. */
export const CATEGORY_TONE: Record<Category, string> = {
  movement: "bg-brand-soft text-brand-ink",
  nutrition: "bg-green-soft text-green-ink",
  sleep: "bg-teal-soft text-teal-ink",
  mind: "bg-amber-soft text-amber-ink",
};
