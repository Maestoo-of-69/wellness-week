import { useT } from "@/lib/i18n";
import type { AchievementId } from "@/lib/progress";
import Icon from "./Icon";

interface AchievementCardProps {
  id: AchievementId;
  earned: boolean;
}

export default function AchievementCard({ id, earned }: AchievementCardProps) {
  const t = useT();
  const [title, text] = t.achievements.items[id];
  return (
    <li
      className={`flex gap-4 rounded-card border p-5 ${earned ? "border-line bg-card shadow-card" : "border-dashed border-control bg-card-soft"}`}
    >
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-tile ${earned ? "bg-amber-soft text-amber-ink" : "bg-brand-soft text-muted"}`}
      >
        <Icon name={earned ? "star" : "lock"} className="size-6" />
      </span>
      <div>
        <h3 className="font-bold">{title}</h3>
        <p className="text-sm text-ink-2">{text}</p>
        <p className={`mt-1 text-sm font-semibold ${earned ? "text-green-ink" : "text-muted"}`}>
          {earned ? t.achievements.earned : t.achievements.locked}
        </p>
      </div>
    </li>
  );
}
