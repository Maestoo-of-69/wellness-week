import { DAYS } from "@/lib/types";

/** Small line of daily percents. The space on the right is the rest of the week. */
export default function Sparkline({ values, className = "" }: { values: number[]; className?: string }) {
  const points = values.map((value, day) => [4 + (day * 92) / (DAYS - 1), 27 - (value / 100) * 22]);
  const [lastX, lastY] = points[points.length - 1];
  return (
    <span aria-hidden="true" className={`relative block h-8 ${className}`}>
      <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d="M4 27H96" stroke="var(--control)" strokeOpacity=".5" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
        <polyline
          points={points.join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        className="absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-card"
        style={{ left: `${lastX}%`, top: `${(lastY / 32) * 100}%` }}
      />
    </span>
  );
}
