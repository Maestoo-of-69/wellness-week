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
    <li className="flex flex-col rounded-card border border-line bg-card p-4 shadow-card sm:px-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="pt-1 text-sm text-muted">{label}</h3>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}>
          <Icon name={icon} />
        </span>
      </div>
      <p className="mt-2 text-xl leading-tight font-bold tracking-tight wrap-anywhere sm:text-2xl">{value}</p>
      <p className="mt-1 text-sm wrap-anywhere text-muted">{hint}</p>
    </li>
  );
}
