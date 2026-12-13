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
  home: "M4 11.500 12 4.500l8 7M6 10v9.500h12V10M10 19.500V14h4v5.500",
  list: "M4.500 6.500l1.300 1.300L8.300 5M4.500 12.500l1.300 1.300 2.500-2.800M4.500 18.500l1.300 1.300 2.500-2.800M12 6.500h8M12 12.500h8M12 18.500h8",
  chart: "M4 4v16h16M7.500 15l3.500-4 3 2.500L19.500 7",
  bulb: "M9 17.500h6M10 20.500h4M12 3.500a6 6 0 0 0-3.500 10.900c.4.3.5.8.5 1.300v1.800h6v-1.800c0-.5.1-1 .5-1.300A6 6 0 0 0 12 3.500Z",
  medal: "M7 15a5 5 0 1 0 10 0 5 5 0 1 0-10 0M9 11 6 3.500h4l2 4.500 2-4.500h4L15 11",
  balance: "M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z",
  half: "M3.500 12a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0M12 3.500v17M15 8h2.500M15 12h4M15 16h2.500",
  alert: "M12 8v5M12 16.200v.1M3.500 12a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0",
  pulse: "M3 12h4l2.500-5.500 4.500 11 2.500-5.500H21",
  users: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 20c.6-3.500 3.200-5.500 6.500-5.500s5.900 2 6.500 5.500M16 4.300a3.500 3.500 0 0 1 0 6.400M18 14.800c1.900.7 3.200 2.400 3.500 5.200",
  bell: "M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15ZM10 20.500h4",
  eye: "M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12ZM9.500 12a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0",
  message: "M4.500 5.500h15v10h-9l-4 3.500v-3.500h-2Z",
  send: "M4 11.500 20 4l-5 16-3.500-6.500ZM11.500 13.500 20 4",
  back: "M10 6 4 12l6 6M4 12h16",
  book: "M4.500 5.500c2.500-1 5-1 7.500.5v13c-2.500-1.500-5-1.500-7.500-.5ZM19.500 5.500c-2.500-1-5-1-7.500.5v13c2.500-1.500 5-1.500 7.500-.5Z",
  wearable: "M8 7.500h8v9H8ZM9.500 7.500 10 3.500h4l.5 4M9.500 16.500l.5 4h4l.5-4M10 12h1.500l1-1.500 1 3 .5-1.500",
  clock: "M3.500 12a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0M12 7.500V12l3 2",
  lock: "M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
  shield: "M12 3.500 5 6v5.500c0 4.300 3 7.700 7 9 4-1.300 7-4.700 7-9V6ZM9 12l2 2 4-4",
  student: "M2.500 9 12 5l9.500 4L12 13ZM6.500 11v4.500c3 2 8 2 11 0V11M21.500 9v5",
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
  movement: "bg-coral-soft text-coral-ink",
  nutrition: "bg-green-soft text-green-ink",
  sleep: "bg-brand-soft text-brand-ink",
  mind: "bg-violet-soft text-violet-ink",
};

/** Line colour of each category in charts. */
export const CATEGORY_ACCENT: Record<Category, string> = {
  movement: "text-accent-coral",
  nutrition: "text-accent-green",
  sleep: "text-accent-blue",
  mind: "text-accent-violet",
};
