"use client";

import { useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { CATEGORIES, type Category, type HabitDraft } from "@/lib/types";
import Button from "./Button";
import Icon, { CATEGORY_TONE } from "./Icon";
import Modal from "./Modal";

interface HabitFormProps {
  /** Present when an existing habit is edited. */
  initial?: HabitDraft;
  /** Names already in the list, used to reject duplicates. */
  takenNames: string[];
  onSubmit: (draft: HabitDraft) => void;
  onClose: () => void;
}

const INPUT =
  "mt-1.5 block min-h-11 w-full rounded-xl border border-control bg-card px-3.5 text-base text-ink placeholder:text-muted aria-invalid:border-red";

export default function HabitForm({ initial, takenNames, onSubmit, onClose }: HabitFormProps) {
  const t = useT();
  const [name, setName] = useState(initial?.name ?? "");
  const [goal, setGoal] = useState(initial?.goal ?? "");
  const [category, setCategory] = useState<Category>(initial?.category ?? "movement");
  const [error, setError] = useState<"short" | "duplicate" | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const clean = name.trim().replace(/\s+/g, " ");
    const duplicate = takenNames.some((taken) => taken.toLowerCase() === clean.toLowerCase());
    if (clean.length < 2 || duplicate) {
      setError(duplicate ? "duplicate" : "short");
      nameRef.current?.focus();
      return;
    }
    onSubmit({ name: clean, goal: goal.trim(), category });
  }

  return (
    <Modal title={initial ? t.form.editTitle : t.form.addTitle} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="mt-5 grid gap-5">
        <div>
          <label htmlFor="habit-name" className="font-medium">
            {t.form.name}
          </label>
          <input
            ref={nameRef}
            id="habit-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
            maxLength={40}
            required
            autoComplete="off"
            placeholder={t.form.namePlaceholder}
            aria-invalid={error !== null}
            aria-describedby={error ? "habit-name-error" : undefined}
            className={INPUT}
          />
          {error && (
            <p id="habit-name-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-red">
              <Icon name="alert" />
              {t.form.errors[error]}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="habit-goal" className="font-medium">
            {t.form.goal}
          </label>
          <input
            id="habit-goal"
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            maxLength={30}
            autoComplete="off"
            placeholder={t.form.goalPlaceholder}
            className={INPUT}
          />
        </div>

        <fieldset className="min-w-0">
          <legend className="font-medium">{t.form.category}</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {CATEGORIES.map((item) => (
              <label
                key={item}
                className="relative flex min-h-12 items-center gap-2 rounded-xl border border-control px-2 font-medium text-ink-2 has-checked:border-brand has-checked:bg-brand-soft has-checked:text-brand-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
              >
                <input
                  type="radio"
                  name="category"
                  value={item}
                  checked={category === item}
                  onChange={() => setCategory(item)}
                  className="sr-only"
                />
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${CATEGORY_TONE[item]}`}>
                  <Icon name={item} />
                </span>
                <span className="text-sm">{t.categories[item]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="soft" onClick={onClose}>
            {t.form.cancel}
          </Button>
          <Button type="submit">{initial ? t.form.save : t.habits.add}</Button>
        </div>
      </form>
    </Modal>
  );
}
