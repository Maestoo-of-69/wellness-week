import { useT } from "@/lib/i18n";
import { percent, type Achievement, type AchievementId } from "@/lib/progress";
import Icon, { type IconName } from "./Icon";

const ICONS: Record<AchievementId, IconName> = {
  streak: "flame",
  perfectDay: "star",
  balance: "balance",
  halfway: "half",
};

export default function AchievementCard({ id, value, target, earned }: Achievement) {
  const t = useT();
  const [title, text] = t.achievements.items[id];
  const unit = id === "halfway" ? "%" : "";
  return (
    <li
      className={`flex flex-col rounded-card border-[1.5px] p-4 sm:p-5 ${earned ? "border-accent-amber/55 bg-tile-warn shadow-[0_0_14px_rgb(242_169_59/0.14)]" : "border-line bg-card-soft"}`}
    >
      <span
        className={`grid size-14 place-items-center rounded-full ring-4 ${earned ? "bg-linear-to-b from-[#ffd466] to-[#f2a93b] text-[#4d2c00] ring-accent-amber/25" : "bg-card-soft text-muted ring-line"}`}
      >
        <Icon name={ICONS[id]} className="size-7" />
      </span>
      <h3 className="mt-4 font-bold">{title}</h3>
      <p className="mb-4 text-sm text-ink-2">{text}</p>
      <div className="mt-auto">
        <p className="flex justify-between gap-3 text-sm font-semibold">
          <span className={earned ? "text-green-ink" : "text-muted"}>
            {earned ? t.achievements.earned : t.achievements.locked}
          </span>
          <span className="whitespace-nowrap text-ink-2 tabular-nums">{`${value}${unit} / ${target}${unit}`}</span>
        </p>
        <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-full bg-brand-soft">
          <span
            className={`block h-full origin-left rounded-full transition-[scale] duration-300 ease-out ${earned ? "bg-accent-amber" : "bg-accent-blue"}`}
            style={{ scale: `${percent(value, target) / 100} 1` }}
          />
        </span>
      </div>
    </li>
  );
}
