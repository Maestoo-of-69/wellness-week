import type { CSSProperties } from "react";

const COLOURS = [
  "bg-accent-blue",
  "bg-accent-green",
  "bg-accent-amber",
  "bg-accent-coral",
  "bg-accent-violet",
  "bg-accent-cyan",
];

/** A fan of pieces: each one has its own direction, distance and turn. */
const PIECES = Array.from({ length: 26 }, (_, index) => {
  const angle = Math.PI * (0.12 + (0.76 * index) / 25);
  const distance = 130 + ((index * 53) % 120);
  return {
    "--dx": `${Math.round(Math.cos(angle) * distance * 1.4)}px`,
    "--dy": `${Math.round(-Math.sin(angle) * distance)}px`,
    "--turn": `${(index % 2 ? 1 : -1) * (180 + index * 20)}deg`,
  } as CSSProperties;
});

/** One short burst for a new achievement. Hidden when the visitor prefers reduced motion. */
export default function Confetti() {
  return (
    <span aria-hidden="true" className="absolute top-0 left-1/2">
      {PIECES.map((style, index) => (
        <span
          key={index}
          style={style}
          className={`confetti absolute h-3 w-2 rounded-xs ${COLOURS[index % COLOURS.length]}`}
        />
      ))}
    </span>
  );
}
