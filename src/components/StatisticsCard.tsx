import Icon, { type IconName } from "./Icon";

interface StatisticsCardProps {
  icon: IconName;
  tone: string;
  label: string;
  value: string;
  hint: string;
}

export default function StatisticsCard({ icon, tone, label, value, hint }: StatisticsCardProps) {
  return (
    <li className="flex flex-col gap-3 rounded-card border border-line bg-card p-4 sm:flex-row sm:gap-4 sm:p-5 shadow-card">
      <span className={`grid size-11 shrink-0 place-items-center rounded-tile ${tone}`}>
        <Icon name={icon} className="size-6" />
      </span>
      <div className="min-w-0">
        <h3 className="text-sm font-medium text-muted">{label}</h3>
        <p className="mt-0.5 text-xl leading-snug font-bold wrap-anywhere">{value}</p>
        <p className="mt-0.5 text-sm wrap-anywhere text-ink-2">{hint}</p>
      </div>
    </li>
  );
}
