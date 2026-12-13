"use client";

import { type FormEvent, useId, useState } from "react";
import { api, useApi } from "@/lib/api-client";
import { type Consent, LIMITS, type Metric, METRICS, norm, type Reading, type Values } from "@/lib/health";
import { useT } from "@/lib/i18n";
import type { MeView } from "@/lib/views";
import Button from "../Button";
import Icon from "../Icon";
import { FlagList, LevelBadge, LoadState, Panel, rangeText, Thread, TrendPanel, when } from "./ui";

const BODY: Metric[] = ["pulse", "sys", "dia", "sleep"];
const MIND = ["mood", "stress", "energy"] as const;

interface StudentViewProps {
  /** Shows a short confirmation at the bottom of the screen. */
  onToast: (text: string) => void;
}

/** "My health": today's check-in, the student's own signals and trends. */
export function HealthView({ onToast, habits }: StudentViewProps & { habits: number }) {
  const t = useT();
  const me = useApi<MeView>("/api/me");
  if (!me.data) return <LoadState error={me.error} onRetry={me.reload} />;
  const data = me.data;
  const now = new Date();

  return (
    <>
      <PageHead title={t.avega.health.heading} lead={t.avega.health.lead} />
      <LatestRow readings={data.readings} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
        <CheckInForm
          readings={data.readings}
          habits={habits}
          onSaved={(next) => {
            me.setData(next);
            onToast(t.avega.health.saved);
          }}
        />
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Panel title={t.avega.health.signals}>
            <FlagList flags={data.flags} audience="student" empty={t.avega.health.noSignals} />
            <p className="mt-4 text-sm text-muted">{t.avega.health.disclaimer}</p>
          </Panel>
          <TrendPanel title={t.avega.nav.health} readings={data.readings} metrics={[...METRICS]} now={now} />
        </div>
      </div>
    </>
  );
}

export function PageHead({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="pt-1">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-[68ch] text-muted">{lead}</p>
    </div>
  );
}

/** The latest value of four key metrics against the student's usual range. */
function LatestRow({ readings }: { readings: Reading[] }) {
  const t = useT();
  const tiles: Metric[] = ["pulse", "sys", "sleep", "mood"];
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((metric) => {
        const index = readings.findLastIndex((reading) => reading.values[metric] !== undefined);
        const value = readings[index]?.values[metric];
        const usual = norm(readings.slice(0, Math.max(index, 0)), metric);
        const inRange = value === undefined || !usual || Math.abs(value - usual.mean) <= usual.sd;
        const shown = value === undefined ? "—" : metric === "sys" ? `${value}/${readings[index].values.dia ?? "?"}` : t.avega.value(metric, value);
        return (
          <li key={metric} className={`min-w-0 rounded-tile p-3 sm:p-4 ${inRange ? "bg-tile-ok" : "bg-tile-warn"}`}>
            <p className="flex items-center gap-2 text-sm font-medium text-ink-2">
              <Icon name={inRange ? "check" : "alert"} className={`size-4 ${inRange ? "text-green-ink" : "text-amber-ink"}`} />
              {metric === "sys" ? t.avega.health.pressure.split(",")[0] : t.avega.short[metric]}
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums">{shown}</p>
            <p className="mt-1 text-xs text-muted">{usual ? rangeText(metric, usual, t) : t.avega.health.noData.split(":")[0]}</p>
          </li>
        );
      })}
    </ul>
  );
}

type Draft = Record<Metric, string>;
const EMPTY: Draft = { pulse: "", sys: "", dia: "", sleep: "", mood: "", stress: "", energy: "" };

/** A demo wearable: values near the student's usual ones. A browser cannot read a real sensor. */
function simulate(readings: Reading[]): Partial<Draft> {
  const out: Partial<Draft> = {};
  for (const metric of BODY) {
    const usual = norm(readings, metric);
    const base = usual?.mean ?? { pulse: 68, sys: 118, dia: 76, sleep: 7.2 }[metric as "pulse"];
    const spread = usual?.sd ?? 2;
    const value = base + (Math.random() - 0.5) * spread * 1.6;
    out[metric] = metric === "sleep" ? value.toFixed(1) : String(Math.round(value));
  }
  return out;
}

function CheckInForm({ readings, habits, onSaved }: { readings: Reading[]; habits: number; onSaved: (me: MeView) => void }) {
  const t = useT();
  const h = t.avega.health;
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [note, setNote] = useState("");
  const [simulated, setSimulated] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Metric | "form", string>>>({});
  const [busy, setBusy] = useState(false);
  const id = useId();

  function set(metric: Metric, value: string) {
    setDraft((current) => ({ ...current, [metric]: value }));
    setErrors((current) => ({ ...current, [metric]: undefined, form: undefined }));
  }

  function check(): Values | null {
    const values: Values = {};
    const found: typeof errors = {};
    for (const metric of METRICS) {
      const raw = draft[metric].trim().replace(",", ".");
      if (!raw) continue;
      const value = Number(raw);
      const [min, max] = LIMITS[metric];
      if (!Number.isFinite(value) || value < min || value > max) found[metric] = h.range(min, max);
      else values[metric] = value;
    }
    if ((values.sys === undefined) !== (values.dia === undefined) && !found.sys && !found.dia) found.sys = h.both;
    if (values.sys !== undefined && values.dia !== undefined && values.sys <= values.dia) found.sys = h.order;
    if (Object.keys(values).length === 0 && Object.keys(found).length === 0) found.form = h.empty;
    setErrors(found);
    return Object.keys(found).length ? null : values;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const values = check();
    if (!values) return;
    setBusy(true);
    try {
      const me = await api<MeView>("/api/me/checkins", {
        method: "POST",
        body: { values, note: note.trim() || undefined, habits, source: simulated ? "simulated" : "manual" },
      });
      setDraft(EMPTY);
      setNote("");
      setSimulated(false);
      onSaved(me);
    } catch (error) {
      setErrors({ form: error instanceof Error && error.message ? error.message : t.avega.errors.save });
    } finally {
      setBusy(false);
    }
  }

  const field = (metric: Metric, label: string, step = "1") => (
    <div>
      <label htmlFor={`${id}-${metric}`} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input
        id={`${id}-${metric}`}
        inputMode={step === "1" ? "numeric" : "decimal"}
        value={draft[metric]}
        onChange={(event) => set(metric, event.target.value)}
        aria-invalid={errors[metric] ? true : undefined}
        aria-describedby={errors[metric] ? `${id}-${metric}-error` : undefined}
        placeholder={`${LIMITS[metric][0]}–${LIMITS[metric][1]}`}
        className="min-h-11 w-full rounded-tile border border-line bg-card-soft px-3.5 tabular-nums placeholder:text-muted/70 aria-invalid:border-red"
      />
      {errors[metric] && (
        <p id={`${id}-${metric}-error`} className="mt-1 text-sm text-red">
          {errors[metric]}
        </p>
      )}
    </div>
  );

  return (
    <Panel
      title={h.checkin}
      actions={
        <Button
          type="button"
          variant="soft"
          icon="wearable"
          onClick={() => {
            setDraft((current) => ({ ...current, ...simulate(readings) }));
            setErrors({});
            setSimulated(true);
          }}
        >
          {h.wearable}
        </Button>
      }
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        <fieldset className="grid gap-3">
          <legend className="mb-2 flex items-center gap-2 font-semibold">
            {h.body}
            {simulated && <span className="rounded-full bg-amber-soft px-2 py-0.5 text-xs font-semibold text-amber-ink">{h.simulated}</span>}
          </legend>
          {simulated && <p className="-mt-1 text-sm text-muted">{h.wearableHint}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            {field("pulse", h.pulse)}
            {field("sleep", h.sleep, "0.1")}
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">{h.pressure}</legend>
            <div className="grid grid-cols-2 gap-3">
              {field("sys", h.sys)}
              {field("dia", h.dia)}
            </div>
          </fieldset>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="mb-2 font-semibold">{h.mind}</legend>
          {MIND.map((metric) => (
            <fieldset key={metric}>
              <legend className="mb-1.5 text-sm font-medium">{t.avega.metrics[metric]}</legend>
              <div className="grid grid-cols-5 gap-1.5">
                {t.avega.scale[metric].map((label, index) => {
                  const value = String(index + 1);
                  return (
                    <label key={value} className="group relative">
                      <input
                        type="radio"
                        name={`${id}-${metric}`}
                        value={value}
                        checked={draft[metric] === value}
                        onChange={() => set(metric, value)}
                        className="peer sr-only"
                      />
                      <span className="flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-tile border border-line bg-card-soft px-1 text-center transition-[background-color,scale] duration-150 ease-out peer-checked:border-transparent peer-checked:bg-linear-to-b peer-checked:from-(--btn-from) peer-checked:to-(--btn-to) peer-checked:text-on-btn peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand active:scale-97 hover:bg-brand-soft">
                        <span className="text-lg leading-none font-bold">{value}</span>
                        <span className="mt-1 text-[11px] leading-tight max-sm:sr-only">{label}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </fieldset>

        <div>
          <label htmlFor={`${id}-note`} className="mb-1.5 block text-sm font-medium">
            {h.note}
          </label>
          <textarea
            id={`${id}-note`}
            value={note}
            maxLength={500}
            rows={2}
            placeholder={h.notePlaceholder}
            onChange={(event) => setNote(event.target.value)}
            className="w-full resize-y rounded-tile border border-line bg-card-soft px-3.5 py-2.5 placeholder:text-muted/70"
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button type="submit" icon="check" disabled={busy} className="disabled:opacity-60">
            {busy ? h.sending : h.send}
          </Button>
          <p className="text-sm text-muted">{h.habits(habits)}</p>
        </div>
        {errors.form && (
          <p role="alert" className="text-sm font-medium text-red">
            {errors.form}
          </p>
        )}
      </form>
    </Panel>
  );
}

/** "My curator": what is shared, what the curator sees, messages and the access log. */
export function CareView({ onToast }: StudentViewProps) {
  const t = useT();
  const c = t.avega.care;
  const me = useApi<MeView>("/api/me");
  const [saving, setSaving] = useState(false);
  if (!me.data) return <LoadState error={me.error} onRetry={me.reload} />;
  const data = me.data;

  async function toggle(key: keyof Consent) {
    setSaving(true);
    try {
      me.setData(await api<MeView>("/api/me", { method: "PATCH", body: { ...data.consent, [key]: !data.consent[key] } }));
    } catch {
      onToast(t.avega.errors.save);
    } finally {
      setSaving(false);
    }
  }

  const options: { key: keyof Consent; label: string }[] = [
    { key: "body", label: c.body },
    { key: "mind", label: c.mind },
    { key: "note", label: c.note },
  ];

  return (
    <>
      <PageHead title={c.heading} lead={c.lead} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Panel title={c.consent}>
            <ul className="grid gap-2">
              {options.map(({ key, label }) => (
                <li key={key}>
                  <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-tile border border-line bg-card-soft px-4 py-2">
                    <span className="flex items-center gap-3">
                      <Icon name={data.consent[key] ? "eye" : "lock"} className={`size-5 shrink-0 ${data.consent[key] ? "text-brand-ink" : "text-muted"}`} />
                      <span className="font-medium">{label}</span>
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      checked={data.consent[key]}
                      disabled={saving}
                      onChange={() => toggle(key)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="relative h-7 w-12 shrink-0 rounded-full bg-line transition-colors duration-200 peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform after:duration-200 after:ease-out peer-checked:after:translate-x-5"
                    />
                  </label>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title={c.preview} actions={<LevelBadge level={data.curator.level} />}>
            <dl className="mb-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-3 text-sm">
              {options.map(({ key, label }) => (
                <div key={key} className={`rounded-tile p-3 ${data.consent[key] ? "bg-tile-ok" : "bg-pill"}`}>
                  <dt className="text-muted">{label.split(":")[0]}</dt>
                  <dd className="mt-1 font-semibold">{data.consent[key] ? c.shared : c.hidden}</dd>
                </div>
              ))}
            </dl>
            <FlagList flags={data.curator.flags} audience="student" empty={c.noFlags} />
          </Panel>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Panel title={c.messages}>
            <Thread
              messages={data.messages}
              self="student"
              label={c.write}
              onSend={async (text) => {
                await api("/api/me/messages", { method: "POST", body: { text } });
                me.reload();
              }}
            />
          </Panel>
          <Panel title={c.log}>
            {data.log.length === 0 ? (
              <p className="text-muted">{c.noLog}</p>
            ) : (
              <ul className="grid gap-2">
                {data.log.map((entry, index) => (
                  <li key={`${entry.at}-${index}`} className="flex items-center gap-3 text-sm">
                    <Icon name="eye" className="size-4 shrink-0 text-muted" />
                    <span className="min-w-0 flex-1">
                      {c.curator} {t.avega.log[entry.action]}
                    </span>
                    <time dateTime={entry.at} className="shrink-0 text-muted tabular-nums">
                      {when(entry.at, t.avega.locale)}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}

