import postgres from "postgres";
import { type CaseStatus, createCohort, type LogEntry, type Message, type Student } from "@/lib/cohort";
import type { Consent, Reading } from "@/lib/health";

/**
 * One interface, two storages: Postgres when DATABASE_URL (or POSTGRES_URL) is set,
 * otherwise memory, which is refilled with the demo group on every server start.
 */
export interface Store {
  kind: "memory" | "postgres";
  list(): Promise<Student[]>;
  get(id: string): Promise<Student | null>;
  addReading(id: string, reading: Reading): Promise<void>;
  setConsent(id: string, consent: Consent): Promise<void>;
  setStatus(id: string, status: CaseStatus): Promise<void>;
  addMessage(id: string, message: Message): Promise<void>;
  log(entry: LogEntry): Promise<void>;
  logs(limit: number, studentId?: string): Promise<LogEntry[]>;
  reset(): Promise<void>;
}

const LOG_LIMIT = 500;

function memoryStore(): Store {
  let students = createCohort(new Date());
  let entries: LogEntry[] = [];
  const update = (id: string, change: (student: Student) => Student) => {
    students = students.map((student) => (student.id === id ? change(student) : student));
  };
  return {
    kind: "memory",
    list: async () => students,
    get: async (id) => students.find((student) => student.id === id) ?? null,
    addReading: async (id, reading) => update(id, (s) => ({ ...s, readings: [...s.readings, reading] })),
    setConsent: async (id, consent) => update(id, (s) => ({ ...s, consent })),
    setStatus: async (id, status) => update(id, (s) => ({ ...s, status })),
    addMessage: async (id, message) => update(id, (s) => ({ ...s, messages: [...s.messages, message] })),
    log: async (entry) => {
      entries = [entry, ...entries].slice(0, LOG_LIMIT);
    },
    logs: async (limit, studentId) => entries.filter((entry) => !studentId || entry.studentId === studentId).slice(0, limit),
    reset: async () => {
      students = createCohort(new Date());
      entries = [];
    },
  };
}

function postgresStore(url: string): Store {
  // prepare: false keeps it working through a transaction-mode pooler such as Neon's pooled URL.
  const sql = postgres(url, { max: 3, idle_timeout: 20, connect_timeout: 10, prepare: false, onnotice: () => {} });
  const iso = (value: Date | string) => new Date(value).toISOString();

  async function seed(tx: postgres.TransactionSql) {
    const cohort = createCohort(new Date());
    // One statement per table: 80 students would otherwise mean 80 round trips to the database.
    const students = cohort.map((s) => ({ id: s.id, name: s.name, grp: s.group, consent: { ...s.consent }, status: s.status }));
    await tx`insert into students (id, name, grp, consent, status)
      select * from jsonb_to_recordset(${sql.json(students)})
        as x(id text, name text, grp text, consent jsonb, status text)`;
    const readings = cohort.flatMap((student) =>
      student.readings.map((r) => ({ student_id: student.id, at: r.at, source: r.source, vals: r.values, note: r.note ?? null, habits: r.habits ?? null })),
    );
    await tx`insert into readings (student_id, at, source, vals, note, habits)
      select * from jsonb_to_recordset(${sql.json(readings)})
        as x(student_id text, at timestamptz, source text, vals jsonb, note text, habits int)`;
    const messages = cohort.flatMap((student) => student.messages.map((m) => ({ id: m.id, student_id: student.id, at: m.at, sender: m.from, body: m.text })));
    await tx`insert into messages (id, student_id, at, sender, body)
      select * from jsonb_to_recordset(${sql.json(messages)})
        as x(id text, student_id text, at timestamptz, sender text, body text)`;
  }

  // Creates the tables once per server instance and fills an empty database with the demo group.
  const setup = () => sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(4242)`;
    await tx`create table if not exists students (
      id text primary key, name text not null, grp text not null, consent jsonb not null, status text not null)`;
    await tx`create table if not exists readings (
      id bigserial primary key, student_id text not null references students(id) on delete cascade,
      at timestamptz not null, source text not null, vals jsonb not null, note text, habits int)`;
    await tx`create index if not exists readings_student_at on readings (student_id, at)`;
    await tx`create table if not exists messages (
      id text primary key, student_id text not null references students(id) on delete cascade,
      at timestamptz not null, sender text not null, body text not null)`;
    await tx`create table if not exists access_log (
      id bigserial primary key, at timestamptz not null, actor text not null, student_id text not null, action text not null)`;
    const [{ count }] = await tx<{ count: number }[]>`select count(*)::int as count from students`;
    if (count === 0) await seed(tx);
  });
  // Lazy, and tried again after a failure (for example, the database was asleep).
  let pending: Promise<unknown> | null = null;
  const ready = () =>
    (pending ??= setup().catch((error: unknown) => {
      pending = null;
      throw error;
    }));

  async function load(id?: string): Promise<Student[]> {
    await ready();
    const where = id ?? null;
    const [rows, readings, messages] = await Promise.all([
      sql<{ id: string; name: string; grp: string; consent: Consent; status: CaseStatus }[]>`
        select id, name, grp, consent, status from students where ${where}::text is null or id = ${where} order by id`,
      sql<{ student_id: string; at: Date; source: Reading["source"]; vals: Reading["values"]; note: string | null; habits: number | null }[]>`
        select student_id, at, source, vals, note, habits from readings
        where (${where}::text is null or student_id = ${where}) and at > now() - interval '60 days' order by at`,
      sql<{ id: string; student_id: string; at: Date; sender: Message["from"]; body: string }[]>`
        select id, student_id, at, sender, body from messages where ${where}::text is null or student_id = ${where} order by at`,
    ]);
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      group: row.grp,
      consent: row.consent,
      status: row.status,
      readings: readings
        .filter((r) => r.student_id === row.id)
        .map((r) => ({ at: iso(r.at), source: r.source, values: r.vals, note: r.note ?? undefined, habits: r.habits ?? undefined })),
      messages: messages.filter((m) => m.student_id === row.id).map((m) => ({ id: m.id, at: iso(m.at), from: m.sender, text: m.body })),
    }));
  }

  return {
    kind: "postgres",
    list: () => load(),
    get: async (id) => (await load(id))[0] ?? null,
    addReading: async (id, r) => {
      await ready();
      await sql`insert into readings (student_id, at, source, vals, note, habits)
        values (${id}, ${r.at}, ${r.source}, ${sql.json(r.values)}, ${r.note ?? null}, ${r.habits ?? null})`;
    },
    setConsent: async (id, consent) => {
      await ready();
      await sql`update students set consent = ${sql.json({ ...consent })} where id = ${id}`;
    },
    setStatus: async (id, status) => {
      await ready();
      await sql`update students set status = ${status} where id = ${id}`;
    },
    addMessage: async (id, m) => {
      await ready();
      await sql`insert into messages (id, student_id, at, sender, body) values (${m.id}, ${id}, ${m.at}, ${m.from}, ${m.text})`;
    },
    log: async (entry) => {
      await ready();
      await sql`insert into access_log (at, actor, student_id, action) values (${entry.at}, ${entry.actor}, ${entry.studentId}, ${entry.action})`;
    },
    logs: async (limit, studentId) => {
      await ready();
      const where = studentId ?? null;
      const rows = await sql<{ at: Date; actor: LogEntry["actor"]; student_id: string; action: LogEntry["action"] }[]>`
        select at, actor, student_id, action from access_log
        where ${where}::text is null or student_id = ${where} order by at desc limit ${limit}`;
      return rows.map((row) => ({ at: iso(row.at), actor: row.actor, studentId: row.student_id, action: row.action }));
    },
    reset: async () => {
      await ready();
      await sql.begin(async (tx) => {
        await tx`truncate access_log, messages, readings, students`;
        await seed(tx);
      });
    },
  };
}

// Kept on globalThis so the dev server's hot reload does not lose the memory data.
const holder = globalThis as typeof globalThis & { avegaStore?: Store };

export function store(): Store {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  holder.avegaStore ??= url ? postgresStore(url) : memoryStore();
  return holder.avegaStore;
}
