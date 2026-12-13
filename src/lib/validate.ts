import { CASE_STATUSES, type CaseStatus } from "./cohort.ts";
import { type Consent, LIMITS, METRICS, type Values } from "./health.ts";

/** Checks of everything the API receives. The browser is never trusted. */

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

export const MAX_BODY = 4096;
export const MAX_TEXT = 500;

export interface CheckIn {
  values: Values;
  source: "manual" | "simulated";
  note?: string;
  habits?: number;
}

const isObject = (input: unknown): input is Record<string, unknown> =>
  typeof input === "object" && input !== null && !Array.isArray(input);

function text(input: unknown, max = MAX_TEXT): Result<string> {
  if (typeof input !== "string") return { ok: false, error: "text must be a string" };
  const value = input.trim();
  if (value.length === 0) return { ok: false, error: "text is empty" };
  if (value.length > max) return { ok: false, error: `text is longer than ${max} characters` };
  return { ok: true, value };
}

export function parseCheckIn(input: unknown): Result<CheckIn> {
  if (!isObject(input) || !isObject(input.values)) return { ok: false, error: "values are missing" };
  const values: Values = {};
  for (const [key, raw] of Object.entries(input.values)) {
    if (!(METRICS as readonly string[]).includes(key)) return { ok: false, error: `unknown metric ${key}` };
    const metric = key as keyof typeof LIMITS;
    const [min, max] = LIMITS[metric];
    if (typeof raw !== "number" || !Number.isFinite(raw) || raw < min || raw > max) {
      return { ok: false, error: `${metric} must be a number from ${min} to ${max}` };
    }
    values[metric] = metric === "sleep" ? Math.round(raw * 10) / 10 : Math.round(raw);
  }
  if (Object.keys(values).length === 0) return { ok: false, error: "enter at least one value" };
  if ((values.sys === undefined) !== (values.dia === undefined)) return { ok: false, error: "enter both blood pressure numbers" };
  if (values.sys !== undefined && values.dia !== undefined && values.sys <= values.dia) {
    return { ok: false, error: "the upper blood pressure number must be higher than the lower one" };
  }

  const source = input.source ?? "manual";
  if (source !== "manual" && source !== "simulated") return { ok: false, error: "source must be manual or simulated" };
  const checkIn: CheckIn = { values, source };
  if (input.note !== undefined && input.note !== "") {
    const note = text(input.note);
    if (!note.ok) return note;
    checkIn.note = note.value;
  }
  if (input.habits !== undefined) {
    const habits = input.habits;
    if (typeof habits !== "number" || !Number.isInteger(habits) || habits < 0 || habits > 100) {
      return { ok: false, error: "habits must be a whole number from 0 to 100" };
    }
    checkIn.habits = habits;
  }
  return { ok: true, value: checkIn };
}

export function parseConsent(input: unknown): Result<Consent> {
  if (!isObject(input)) return { ok: false, error: "consent is missing" };
  const { body, mind, note } = input;
  if (typeof body !== "boolean" || typeof mind !== "boolean" || typeof note !== "boolean") {
    return { ok: false, error: "consent needs body, mind and note as true or false" };
  }
  return { ok: true, value: { body, mind, note } };
}

export function parseStatus(input: unknown): Result<CaseStatus> {
  const status = isObject(input) ? input.status : undefined;
  return (CASE_STATUSES as readonly unknown[]).includes(status)
    ? { ok: true, value: status as CaseStatus }
    : { ok: false, error: `status must be one of ${CASE_STATUSES.join(", ")}` };
}

export function parseMessage(input: unknown): Result<string> {
  return text(isObject(input) ? input.text : undefined);
}

/** Reads a JSON body of at most MAX_BODY characters. */
export async function readJson(request: Request): Promise<Result<unknown>> {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return { ok: false, error: "request is too large" };
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch {
    return { ok: false, error: "request is not valid JSON" };
  }
}
