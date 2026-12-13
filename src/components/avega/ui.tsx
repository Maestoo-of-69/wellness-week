"use client";

import { type FormEvent, type ReactNode, useId, useState } from "react";
import type { Message } from "@/lib/cohort";
import { type Flag, type Level, type Metric, norm, type Reading, series } from "@/lib/health";
import { type Dictionary, useT } from "@/lib/i18n";
import Button from "../Button";
import Icon, { type IconName } from "../Icon";

/** Shared pieces of the AVEGA screens. */

export const CARD = "rounded-card border border-line bg-card p-4 shadow-card sm:p-5";

interface PanelProps {
  title: string;
  lead?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Panel({ title, lead, actions, children, className = "" }: PanelProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={`${CARD} ${className}`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className="text-xl font-bold">
            {title}
          </h2>
          {lead && <p className="mt-1 max-w-[62ch] text-muted">{lead}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

const LEVEL_STYLE: Record<Level, { tone: string; icon: IconName }> = {
  ok: { tone: "bg-green-soft text-green-ink", icon: "check" },
  watch: { tone: "bg-amber-soft text-amber-ink", icon: "eye" },
  attention: { tone: "bg-coral-soft text-coral-ink", icon: "alert" },
  urgent: { tone: "bg-red text-card", icon: "bell" },
};

export function LevelBadge({ level }: { level: Level }) {
  const t = useT();
  const { tone, icon } = LEVEL_STYLE[level];
  return (
    <span className={`inline-flex min-h-7 w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold ${tone}`}>
      <Icon name={icon} className="size-4" />
      {t.avega.levels[level]}
    </span>
  );
}

const round = (metric: Metric, value: number) => (metric === "sleep" ? Math.round(value * 10) / 10 : Math.round(value));

export function rangeText(metric: Metric, usual: { mean: number; sd: number }, t: Dictionary): string {
  const low = round(metric, usual.mean - usual.sd);
  const lowText = metric === "sleep" ? low.toLocaleString(t.avega.locale, { minimumFractionDigits: 1 }) : String(low);
  return `${lowText}–${t.avega.value(metric, round(metric, usual.mean + usual.sd))}`;
}

export function flagText(flag: Flag, t: Dictionary): string {
  const a = t.avega;
  const metric = flag.metric ? a.metrics[flag.metric] : "";
  const value = flag.metric && flag.value !== undefined ? a.value(flag.metric, flag.value) : "";
  const range = flag.metric && flag.norm ? rangeText(flag.metric, flag.norm, t) : "";
  return a.rules[flag.rule](metric, value, range);
}

interface FlagListProps {
  flags: Flag[];
  audience: "student" | "curator";
  empty: string;
}

export function FlagList({ flags, audience, empty }: FlagListProps) {
  const t = useT();
  if (flags.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-tile bg-tile-ok p-3 text-green-ink">
        <Icon name="check" />
        {empty}
      </p>
    );
  }
  return (
    <ul className="grid gap-2">
      {flags.map((flag, index) => (
        <li key={`${flag.rule}-${flag.metric ?? ""}-${index}`} className="flex flex-col gap-2 rounded-tile border border-line bg-card-soft p-3 sm:flex-row sm:items-start sm:gap-3">
          <LevelBadge level={flag.level} />
          <div className="min-w-0">
            <p className="font-medium">{flagText(flag, t)}</p>
            {flag.rule === "bp-crisis" && <p className="mt-1 text-sm font-semibold text-red">{t.avega.crisis}</p>}
            {audience === "curator" && flag.rule !== "bp-crisis" && <p className="mt-1 text-sm text-muted">{t.avega.actions[flag.level]}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

const DAY = 86_400_000;

interface MetricChartProps {
  readings: Reading[];
  metric: Metric;
  now: Date;
}

/** 14 days of one metric with the student's usual range as a band. */
export function MetricChart({ readings, metric, now }: MetricChartProps) {
  const t = useT();
  const values = series(readings, metric, now, 14);
  const usual = norm(readings.slice(0, -1), metric);
  const known = values.filter((v): v is number => v !== null);
  if (known.length === 0) return <p className="text-muted">{t.avega.health.noData}</p>;

  const low = Math.min(...known, usual ? usual.mean - usual.sd : Infinity);
  const high = Math.max(...known, usual ? usual.mean + usual.sd : -Infinity);
  const pad = (high - low) * 0.2 || 1;
  const [min, max] = [low - pad, high + pad];
  const W = 600;
  const H = 180;
  const x = (i: number) => 24 + (i * (W - 48)) / 13;
  const y = (v: number) => 12 + ((max - v) / (max - min)) * (H - 44);

  // Lines only between neighbouring days that both have a value.
  const segments: string[] = [];
  values.forEach((v, i) => {
    const next = values[i + 1];
    if (v !== null && next !== undefined && next !== null) segments.push(`M${x(i)} ${y(v)}L${x(i + 1)} ${y(next)}`);
  });
  const lastIndex = values.findLastIndex((v) => v !== null);
  const last = values[lastIndex]!;
  const dayLabel = (i: number) => new Date(now.getTime() - (13 - i) * DAY).toLocaleDateString(t.avega.locale, { day: "numeric", month: "short" });
  const usualText = usual ? `${t.avega.health.norm}: ${rangeText(metric, usual, t)}` : t.avega.health.noData;

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${t.avega.metrics[metric]}. ${t.avega.health.lastValue(t.avega.value(metric, last))}. ${usualText}.`}
        className="h-auto w-full overflow-visible"
      >
        {usual && (
          <rect
            x={x(0) - 8}
            width={x(13) - x(0) + 16}
            y={y(usual.mean + usual.sd)}
            height={Math.max(2, y(usual.mean - usual.sd) - y(usual.mean + usual.sd))}
            rx="8"
            className="fill-brand-soft"
          />
        )}
        {[0, 4, 9, 13].map((i) => (
          <text key={i} x={x(i)} y={H - 6} textAnchor="middle" className="fill-muted text-[13px]">
            {dayLabel(i)}
          </text>
        ))}
        <path d={segments.join("")} fill="none" stroke="var(--accent-blue)" strokeWidth="2.5" strokeLinecap="round" />
        {values.map((v, i) =>
          v === null ? null : (
            <circle
              key={i}
              cx={x(i)}
              cy={y(v)}
              r={i === lastIndex ? 6 : 3.5}
              fill={i === lastIndex ? "var(--accent-blue)" : "var(--card)"}
              stroke="var(--accent-blue)"
              strokeWidth="2"
            />
          ),
        )}
      </svg>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <span className="font-semibold text-ink">{t.avega.health.lastValue(t.avega.value(metric, last))}</span>
        <span className="inline-flex items-center gap-2">
          {usual && <span aria-hidden="true" className="h-3 w-5 rounded bg-brand-soft ring-1 ring-line" />}
          {usualText}
        </span>
      </figcaption>
    </figure>
  );
}

interface TrendPanelProps {
  readings: Reading[];
  metrics: Metric[];
  now: Date;
  title: string;
}

/** A metric picker and its chart. */
export function TrendPanel({ readings, metrics, now, title }: TrendPanelProps) {
  const t = useT();
  const [metric, setMetric] = useState<Metric | null>(null);
  const shown = metric && metrics.includes(metric) ? metric : metrics[0];
  return (
    <Panel title={title} lead={t.avega.health.trend}>
      {!shown ? (
        <p className="text-muted">{t.avega.curator.hiddenMetrics}</p>
      ) : (
        <>
          <div role="group" aria-label={title} className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
            {metrics.map((item) => (
              <button key={item} type="button" aria-pressed={item === shown} onClick={() => setMetric(item)} className="pill-tab shrink-0 text-sm">
                {t.avega.short[item]}
              </button>
            ))}
          </div>
          <MetricChart readings={readings} metric={shown} now={now} />
        </>
      )}
    </Panel>
  );
}

export function when(iso: string, locale: string): string {
  return new Date(iso).toLocaleString(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function ago(iso: string | null, t: Dictionary): string {
  if (!iso) return t.avega.curator.never;
  const minutes = Math.round((Date.now() - Date.parse(iso)) / 60_000);
  if (minutes < 1) return t.avega.relative.justNow;
  const format = new Intl.RelativeTimeFormat(t.avega.locale, { numeric: "auto" });
  if (minutes < 60) return format.format(-minutes, "minute");
  if (minutes < 60 * 24) return format.format(-Math.round(minutes / 60), "hour");
  return format.format(-Math.round(minutes / 1440), "day");
}

interface ThreadProps {
  messages: Message[];
  self: Message["from"];
  label: string;
  onSend: (text: string) => Promise<void>;
}

/** Messages between a student and the curator, with a reply box. */
export function Thread({ messages, self, label, onSend }: ThreadProps) {
  const t = useT();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputId = useId();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError("");
    try {
      await onSend(text.trim());
      setText("");
    } catch {
      setError(t.avega.errors.save);
    } finally {
      setBusy(false);
    }
  }

  const author = (from: Message["from"]) => (from === self ? t.avega.care.you : from === "curator" ? t.avega.care.curator : t.avega.roles.student);

  return (
    <div>
      {messages.length === 0 ? (
        <p className="text-muted">{t.avega.care.noMessages}</p>
      ) : (
        <ol className="grid max-h-96 gap-2.5 overflow-y-auto pr-1">
          {messages.map((message) => {
            const mine = message.from === self;
            return (
              <li key={message.id} className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
                <p className={`max-w-[85%] rounded-2xl px-4 py-2.5 wrap-anywhere ${mine ? "rounded-br-md bg-brand-soft" : "rounded-bl-md bg-pill"}`}>{message.text}</p>
                <span className="mt-1 px-1 text-xs text-muted">
                  {author(message.from)} · {when(message.at, t.avega.locale)}
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
            {label}
          </label>
          <textarea
            id={inputId}
            value={text}
            maxLength={500}
            rows={2}
            onChange={(event) => setText(event.target.value)}
            className="w-full resize-y rounded-tile border border-line bg-card-soft px-3.5 py-2.5"
          />
        </div>
        <Button type="submit" icon="send" disabled={busy || !text.trim()} className="disabled:opacity-60">
          {t.avega.care.send}
        </Button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red">
          {error}
        </p>
      )}
    </div>
  );
}

export function LoadState({ error, onRetry }: { error: boolean; onRetry: () => void }) {
  const t = useT();
  if (error) {
    return (
      <div role="alert" className={`${CARD} flex flex-wrap items-center justify-between gap-3`}>
        <p className="flex items-center gap-2 font-medium text-red">
          <Icon name="alert" />
          {t.avega.errors.load}
        </p>
        <Button variant="soft" icon="reset" onClick={onRetry}>
          {t.avega.errors.retry}
        </Button>
      </div>
    );
  }
  return (
    <div aria-busy="true" className="grid gap-4">
      {[0, 1].map((i) => (
        <div key={i} className={`${CARD} h-40 animate-pulse`} />
      ))}
    </div>
  );
}
