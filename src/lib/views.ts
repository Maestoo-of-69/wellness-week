import type { CaseStatus, LogEntry, Message, Student } from "./cohort.ts";
import { type Consent, type Flag, flags, type Level, type Reading, riskLevel, shared, sharedGroups, type Values } from "./health.ts";

/** What the API sends. Built on the server, typed for the browser. */

export type Storage = "memory" | "postgres";

/** A student as the curator sees them: only the shared groups, flags from shared data only. */
export interface StudentSummary {
  id: string;
  name: string;
  group: string;
  status: CaseStatus;
  consent: Consent;
  level: Level;
  flags: Flag[];
  lastAt: string | null;
  latest: Values;
  habits: number | null;
  waiting: number; // student messages after the curator's last one
}

export interface StudentDetail extends StudentSummary {
  readings: Reading[];
  messages: Message[];
  log: LogEntry[];
}

export interface CohortView {
  storage: Storage;
  students: StudentSummary[];
  log: LogEntry[];
}

export interface MeView {
  storage: Storage;
  id: string;
  name: string;
  group: string;
  consent: Consent;
  readings: Reading[];
  /** From all the student's own data. */
  flags: Flag[];
  /** Exactly what the curator gets. */
  curator: StudentSummary;
  messages: Message[];
  /** When the curator opened or changed this student's data. */
  log: LogEntry[];
}

function waiting(messages: Message[], from: Message["from"]): number {
  let count = 0;
  for (let i = messages.length - 1; i >= 0 && messages[i].from === from; i--) count++;
  return count;
}

export function summary(student: Student, now: Date): StudentSummary {
  const readings = shared(student.readings, student.consent);
  const list = flags(readings, now, sharedGroups(student.consent));
  const last = readings.at(-1);
  return {
    id: student.id,
    name: student.name,
    group: student.group,
    status: student.status,
    consent: student.consent,
    level: riskLevel(list),
    flags: list,
    lastAt: last?.at ?? null,
    latest: last?.values ?? {},
    habits: last?.habits ?? null,
    waiting: waiting(student.messages, "student"),
  };
}

export function detail(student: Student, now: Date, log: LogEntry[]): StudentDetail {
  return { ...summary(student, now), readings: shared(student.readings, student.consent), messages: student.messages, log };
}

export function me(student: Student, now: Date, storage: Storage, log: LogEntry[]): MeView {
  return {
    storage,
    id: student.id,
    name: student.name,
    group: student.group,
    consent: student.consent,
    readings: student.readings,
    flags: flags(student.readings, now),
    curator: summary(student, now),
    messages: student.messages,
    log: log.filter((entry) => entry.actor === "curator"),
  };
}
