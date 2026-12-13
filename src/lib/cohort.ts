import type { Consent, Reading, Values } from "./health.ts";

/** Fictional demo group. Every person and value here is made up. */

export const CASE_STATUSES = ["new", "progress", "resolved"] as const;
export type CaseStatus = (typeof CASE_STATUSES)[number];

export interface Message {
  id: string;
  at: string;
  from: "curator" | "student";
  text: string;
}

export interface Student {
  id: string;
  name: string;
  group: string;
  consent: Consent;
  status: CaseStatus;
  readings: Reading[];
  messages: Message[];
}

export type LogAction = "view" | "status" | "message" | "checkin" | "consent";
export interface LogEntry {
  at: string;
  actor: "curator" | "student";
  studentId: string;
  action: LogAction;
}

/** The visitor's own demo account in the student role. */
export const DEMO_STUDENT = "s1";
export const DEMO_GROUP = "Demo group A";
const DAY = 86_400_000;
const ALL: Consent = { body: true, mind: true, note: true };

/** Small seeded random generator (mulberry32), so the demo looks the same on every start. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BASE: Required<Values> = { pulse: 68, sys: 116, dia: 74, sleep: 7.4, mood: 4, stress: 2, energy: 4 };

interface Profile {
  id: string;
  name: string;
  consent?: Consent;
  status?: CaseStatus;
  /** Days ago with no check-in. */
  silentFor?: number;
  /** Changes on a given number of days ago. */
  change?: (daysAgo: number) => Values;
  notes?: Record<number, string>;
  messages?: { daysAgo: number; from: Message["from"]; text: string }[];
}

const PROFILES: Profile[] = [
  {
    id: "s1",
    name: "Aruzhan Bekova",
    messages: [{ daysAgo: 6, from: "curator", text: "Hi Aruzhan! I am your curator. Write here any time if something worries you." }],
  },
  {
    id: "s2",
    name: "Daniyar Seitkali",
    change: (d) => (d <= 1 ? { sys: 143 + d * 3, dia: 92 } : {}),
    notes: { 0: "Headache in the morning." },
  },
  {
    id: "s3",
    name: "Madina Ospanova",
    status: "progress",
    change: (d) => (d <= 3 ? { mood: 2, stress: 5, energy: 2, sleep: 6 } : {}),
    notes: { 1: "Exams this week, I can hardly sleep." },
    messages: [
      { daysAgo: 1, from: "curator", text: "Madina, I see a hard week in your check-ins. Shall we meet on Thursday at 14:00?" },
      { daysAgo: 0, from: "student", text: "Yes, thank you. Thursday works." },
    ],
  },
  { id: "s4", name: "Timur Akhmetov", change: (d) => (d <= 2 ? { sleep: 4.6, pulse: 80, energy: 2 } : {}) },
  { id: "s5", name: "Aigerim Nurlanova", silentFor: 5 },
  {
    id: "s6",
    name: "Yerlan Kassym",
    // Shares body data only: his low mood stays private, the curator sees the pulse.
    consent: { body: true, mind: false, note: false },
    change: (d) => ({ ...(d === 0 ? { pulse: 82 } : {}), ...(d <= 2 ? { mood: 2 } : {}) }),
  },
  {
    id: "s7",
    name: "Kamila Zhunus",
    status: "resolved",
    messages: [
      { daysAgo: 9, from: "curator", text: "Kamila, your sleep looked short last week. How are you?" },
      { daysAgo: 8, from: "student", text: "Better now, the project deadline is over." },
    ],
  },
  { id: "s8", name: "Alikhan Serik", change: (d) => (d === 0 ? { sys: 186, dia: 112, pulse: 96 } : {}) },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** 21 days of check-ins for every demo student, ending just before `now`. */
export function createCohort(now: Date): Student[] {
  return PROFILES.map((profile, index) => {
    const next = random(index + 1);
    const noise = (spread: number) => (next() + next() + next() - 1.5) * spread;
    const readings: Reading[] = [];
    for (let daysAgo = 20; daysAgo >= 0; daysAgo--) {
      if (daysAgo < (profile.silentFor ?? 0)) continue;
      if (daysAgo > 2 && next() < 0.1) continue; // a missed day now and then
      const values: Required<Values> = {
        pulse: Math.round(BASE.pulse + noise(4)),
        sys: Math.round(BASE.sys + noise(5)),
        dia: Math.round(BASE.dia + noise(4)),
        sleep: Math.round((BASE.sleep + noise(0.6)) * 10) / 10,
        mood: Math.round(clamp(BASE.mood + noise(0.8), 3, 5)),
        stress: Math.round(clamp(BASE.stress + noise(0.8), 1, 3)),
        energy: Math.round(clamp(BASE.energy + noise(0.8), 3, 5)),
        ...profile.change?.(daysAgo),
      };
      readings.push({
        at: new Date(now.getTime() - daysAgo * DAY - (2 + next()) * 3_600_000).toISOString(),
        source: daysAgo % 3 === 0 ? "simulated" : "manual",
        values,
        note: profile.notes?.[daysAgo],
        habits: Math.round(40 + next() * 50),
      });
    }
    return {
      id: profile.id,
      name: profile.name,
      group: DEMO_GROUP,
      consent: profile.consent ?? ALL,
      status: profile.status ?? "new",
      readings,
      messages: (profile.messages ?? []).map((message, number) => ({
        id: `${profile.id}-m${number}`,
        at: new Date(now.getTime() - message.daysAgo * DAY - (1 - number * 0.1) * 3_600_000).toISOString(),
        from: message.from,
        text: message.text,
      })),
    };
  });
}
