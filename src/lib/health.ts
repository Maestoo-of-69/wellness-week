/**
 * AVEGA early-warning rules. Pure functions, shared by the server and the browser.
 * Most flags compare a value with the student's own norm (mean ± SD of earlier check-ins),
 * as the AVEGA prototype does. Only blood pressure and resting pulse also use published
 * population limits (American Heart Association). Nothing here is a diagnosis.
 */

export const METRICS = ["pulse", "sys", "dia", "sleep", "mood", "stress", "energy"] as const;
export type Metric = (typeof METRICS)[number];

/** body = physiology, mind = self-rated psychology. The student shares each group separately. */
export type MetricGroup = "body" | "mind";
export const METRIC_GROUP: Record<Metric, MetricGroup> = {
  pulse: "body",
  sys: "body",
  dia: "body",
  sleep: "body",
  mood: "mind",
  stress: "mind",
  energy: "mind",
};

/** +1: a higher value is worse; -1: a lower value is worse. */
export const WORSE: Record<Metric, 1 | -1> = { pulse: 1, sys: 1, dia: 1, sleep: -1, mood: -1, stress: 1, energy: -1 };

/** Accepted input range, also the server's validation limits. */
export const LIMITS: Record<Metric, [min: number, max: number]> = {
  pulse: [30, 220],
  sys: [70, 250],
  dia: [40, 150],
  sleep: [0, 16],
  mood: [1, 5],
  stress: [1, 5],
  energy: [1, 5],
};

/** The smallest SD used, so a very steady student is not flagged for a tiny change. */
const MIN_SD: Record<Metric, number> = { pulse: 3, sys: 4, dia: 3, sleep: 0.4, mood: 0.5, stress: 0.5, energy: 0.5 };

/** A norm needs at least this many earlier check-ins. */
export const NORM_MIN = 5;
/** Days without a check-in before the curator is told. */
export const SILENT_DAYS = 3;

export type Values = Partial<Record<Metric, number>>;

export interface Reading {
  at: string; // ISO date and time
  source: "manual" | "simulated";
  values: Values;
  note?: string;
  /** Share of the week's habit marks done, 0..100, sent with the check-in. */
  habits?: number;
}

export interface Consent {
  body: boolean;
  mind: boolean;
  note: boolean;
}

export const NO_CONSENT: Consent = { body: false, mind: false, note: false };

export const LEVELS = ["ok", "watch", "attention", "urgent"] as const;
export type Level = (typeof LEVELS)[number];

export type Rule = "norm" | "norm-strong" | "sustained" | "bp-crisis" | "bp-high" | "pulse-high" | "mood-low" | "silent";

export interface Norm {
  mean: number;
  sd: number;
  count: number;
}

export interface Flag {
  rule: Rule;
  level: Level;
  metric?: Metric;
  value?: number;
  norm?: Norm;
}

const byTime = (a: Reading, b: Reading) => a.at.localeCompare(b.at);
const get = (reading: Reading | undefined, metric: Metric) => reading?.values[metric];

/** Mean and SD of a metric over the given readings, or null with too little data. */
export function norm(readings: Reading[], metric: Metric): Norm | null {
  const values = readings.map((reading) => reading.values[metric]).filter((v): v is number => typeof v === "number");
  if (values.length < NORM_MIN) return null;
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (values.length - 1);
  return { mean, sd: Math.max(Math.sqrt(variance), MIN_SD[metric]), count: values.length };
}

/** How many SDs a value is from the norm in the unfavourable direction (negative = better). */
export function deviation(value: number, metricNorm: Norm, metric: Metric): number {
  return ((value - metricNorm.mean) / metricNorm.sd) * WORSE[metric];
}

export function levelRank(level: Level): number {
  return LEVELS.indexOf(level);
}

export function sharedGroups(consent: Consent): MetricGroup[] {
  return (["body", "mind"] as const).filter((group) => consent[group]);
}

/** Only the values and notes the student shares. */
export function shared(readings: Reading[], consent: Consent): Reading[] {
  return readings.map((reading) => ({
    ...reading,
    values: Object.fromEntries(
      Object.entries(reading.values).filter(([metric]) => consent[METRIC_GROUP[metric as Metric]]),
    ) as Values,
    note: consent.note ? reading.note : undefined,
  }));
}

/**
 * All flags for one student, most serious first.
 * `groups` limits the rules to the data the viewer may see.
 */
export function flags(readings: Reading[], now: Date, groups: MetricGroup[] = ["body", "mind"]): Flag[] {
  const sorted = [...readings].sort(byTime);
  const latest = sorted.at(-1);
  const out: Flag[] = [];

  if (!latest || now.getTime() - Date.parse(latest.at) > SILENT_DAYS * 86_400_000) {
    out.push({ rule: "silent", level: "watch" });
  }
  if (!latest) return out;

  const previous = sorted.slice(0, -1);
  const lastThree = sorted.slice(-3);
  for (const metric of METRICS) {
    if (!groups.includes(METRIC_GROUP[metric])) continue;
    const current = get(latest, metric);
    if (current === undefined) continue;

    // Three worse check-ins in a row, compared with the norm from before them.
    const before = norm(sorted.slice(0, -3), metric);
    const sustained =
      before !== null &&
      lastThree.length === 3 &&
      lastThree.every((reading) => {
        const v = get(reading, metric);
        return v !== undefined && deviation(v, before, metric) >= 1;
      });
    if (sustained) {
      out.push({ rule: "sustained", level: "attention", metric, value: current, norm: before });
      continue;
    }

    const metricNorm = norm(previous, metric);
    if (!metricNorm) continue;
    const z = deviation(current, metricNorm, metric);
    if (z >= 2) out.push({ rule: "norm-strong", level: "attention", metric, value: current, norm: metricNorm });
    else if (z >= 1) out.push({ rule: "norm", level: "watch", metric, value: current, norm: metricNorm });
  }

  const secondLast = sorted.at(-2);
  if (groups.includes("body")) {
    const sys = get(latest, "sys") ?? 0;
    const dia = get(latest, "dia") ?? 0;
    const high = (reading?: Reading) => (get(reading, "sys") ?? 0) >= 140 || (get(reading, "dia") ?? 0) >= 90;
    // AHA: higher than 180 and/or higher than 120 needs medical care at once.
    if (sys > 180 || dia > 120) {
      out.push({ rule: "bp-crisis", level: "urgent", metric: sys > 180 ? "sys" : "dia", value: sys > 180 ? sys : dia });
    } else if (high(latest) && high(secondLast)) {
      // AHA stage 2 starts at 140 or 90; two readings in a row, not one.
      out.push({ rule: "bp-high", level: "attention", metric: "sys", value: sys });
    }
    // AHA: a normal resting heart rate is 60 to 100 beats a minute.
    if ((get(latest, "pulse") ?? 0) > 100 && (get(secondLast, "pulse") ?? 0) > 100) {
      out.push({ rule: "pulse-high", level: "attention", metric: "pulse", value: get(latest, "pulse") });
    }
  }

  // Demo rule, not a clinical one: low mood (1-2 of 5) on 3 of the last 5 check-ins.
  if (groups.includes("mind")) {
    const lowMood = sorted.slice(-5).filter((reading) => (get(reading, "mood") ?? 5) <= 2).length;
    if (lowMood >= 3) out.push({ rule: "mood-low", level: "attention", metric: "mood", value: get(latest, "mood") });
  }

  return out.sort((a, b) => levelRank(b.level) - levelRank(a.level));
}

export function riskLevel(list: Flag[]): Level {
  return list.reduce<Level>((top, flag) => (levelRank(flag.level) > levelRank(top) ? flag.level : top), "ok");
}

/** One value a day for the last `days` days (the day's latest reading), null for gaps. */
export function series(readings: Reading[], metric: Metric, now: Date, days = 14): (number | null)[] {
  const out: (number | null)[] = Array(days).fill(null);
  const dayOf = (date: Date) => Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const end = dayOf(now);
  for (const reading of [...readings].sort(byTime)) {
    const index = days - 1 - Math.round((end - dayOf(new Date(reading.at))) / 86_400_000);
    const v = reading.values[metric];
    if (index >= 0 && index < days && v !== undefined) out[index] = v;
  }
  return out;
}
