import { useT } from "@/lib/i18n";
import { CATEGORIES, type Filter } from "@/lib/types";

interface CategoryFilterProps {
  value: Filter;
  onChange: (filter: Filter) => void;
}

export default function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  const t = useT();
  return (
    <div role="group" aria-label={t.habits.filter} className="flex flex-wrap gap-2">
      {(["all", ...CATEGORIES] as const).map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={value === filter}
          onClick={() => onChange(filter)}
          className="min-h-11 rounded-full border border-line bg-card px-4 font-medium text-ink-2 transition-colors hover:bg-brand-soft aria-pressed:border-transparent aria-pressed:bg-(--btn-to) aria-pressed:text-on-btn"
        >
          {t.categories[filter]}
        </button>
      ))}
    </div>
  );
}
