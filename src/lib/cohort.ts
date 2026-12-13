import type { Consent, Reading, Values } from "./health.ts";

/**
 * Fictional demo cohort. The six groups and their sizes follow the real ISU-25 intake;
 * every name is made up: first names are common ones, surnames come from a general list,
 * and no combination belongs to a real student. Every value is made up too.
 */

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
/** The real ISU-25 groups and their sizes (80 students). */
export const GROUPS = [
  ["ISU-25-1-1", 16],
  ["ISU-25-1-2", 15],
  ["ISU-25-2-1", 16],
  ["ISU-25-2-2", 13],
  ["ISU-25-3-1", 10],
  ["ISU-25-3-2", 10],
] as const;
export type GroupCode = (typeof GROUPS)[number][0];
/** The demo student's group, opened first on the curator side. */
export const DEMO_GROUP: GroupCode = "ISU-25-2-1";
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
  group: GroupCode;
  consent?: Consent;
  status?: CaseStatus;
  /** Days ago with no check-in. */
  silentFor?: number;
  /** Changes on a given number of days ago. */
  change?: (daysAgo: number) => Values;
  notes?: Record<number, string>;
  /** The last three days sit on the student's usual values, so random noise raises no signal. */
  steady?: boolean;
  messages?: { daysAgo: number; from: Message["from"]; text: string }[];
}

const DESIGNED: Profile[] = [
  {
    id: "s1",
    name: "Aruzhan Bekova", group: "ISU-25-2-1",
    messages: [{ daysAgo: 6, from: "curator", text: "Hi Aruzhan! I am your curator. Write here any time if something worries you." }],
  },
  {
    id: "s2",
    name: "Daniyar Seitkali", group: "ISU-25-2-1",
    change: (d) => (d <= 1 ? { sys: 143 + d * 3, dia: 92 } : {}),
    notes: { 0: "Headache in the morning." },
  },
  {
    id: "s3",
    name: "Madina Ospanova", group: "ISU-25-2-1",
    status: "progress",
    change: (d) => (d <= 3 ? { mood: 2, stress: 5, energy: 2, sleep: 6 } : {}),
    notes: { 1: "Exams this week, I can hardly sleep." },
    messages: [
      { daysAgo: 1, from: "curator", text: "Madina, I see a hard week in your check-ins. Shall we meet on Thursday at 14:00?" },
      { daysAgo: 0, from: "student", text: "Yes, thank you. Thursday works." },
    ],
  },
  { id: "s4", name: "Timur Akhmetov", group: "ISU-25-1-1", change: (d) => (d <= 2 ? { sleep: 4.6, pulse: 80, energy: 2 } : {}) },
  { id: "s5", name: "Aigerim Nurlanova", group: "ISU-25-1-2", silentFor: 5 },
  {
    id: "s6",
    name: "Yerlan Kassym", group: "ISU-25-2-1",
    // Shares body data only: his low mood stays private, the curator sees the pulse.
    consent: { body: true, mind: false, note: false },
    change: (d) => ({ ...(d === 0 ? { pulse: 82 } : {}), ...(d <= 2 ? { mood: 2 } : {}) }),
  },
  {
    id: "s7",
    name: "Kamila Zhunus", group: "ISU-25-2-2",
    status: "resolved",
    messages: [
      { daysAgo: 9, from: "curator", text: "Kamila, your sleep looked short last week. How are you?" },
      { daysAgo: 8, from: "student", text: "Better now, the project deadline is over." },
    ],
  },
  { id: "s8", name: "Alikhan Serik", group: "ISU-25-2-1", change: (d) => (d === 0 ? { sys: 186, dia: 112, pulse: 96 } : {}) },
];

// Name parts for the generated students. Gendered surname pairs: [male, female].
const FIRST_M = [
  "Azamat", "Alisher", "Arlan", "Arsen", "Artem", "Damir", "Daniil", "Darkhan", "Dastan", "Daulet", "Ivan", "Ilya",
  "Kuanysh", "Madi", "Maksim", "Mansur", "Nikita", "Nurdaulet", "Ramil", "Roman", "Sanzhar", "Sergey", "Farkhat",
  "Chingiz", "Yaroslav", "Abylaikhan", "Alimzhan", "Gleb", "David", "Zhanat", "Stepan", "Vladislav", "Yeldar", "Samgat",
  "Tamerlan", "Beibarys", "Nursultan", "Askar",
];
const FIRST_F = [
  "Alina", "Arina", "Viktoria", "Ekaterina", "Ksenia", "Malika", "Anna", "Amina", "Nurai", "Dana", "Sofia", "Polina",
  "Zhansaya", "Tomiris", "Aliya", "Dariga", "Aisulu",
];
const SURNAMES: [string, string][] = [
  ["Abenov", "Abenova"], ["Bekov", "Bekova"], ["Dzhumabaev", "Dzhumabaeva"], ["Ermekov", "Ermekova"],
  ["Ibraimov", "Ibraimova"], ["Kairatov", "Kairatova"], ["Karimov", "Karimova"], ["Kenzhebaev", "Kenzhebaeva"],
  ["Mukhanov", "Mukhanova"], ["Nurpeisov", "Nurpeisova"], ["Omarov", "Omarova"], ["Suleimenov", "Suleimenova"],
  ["Tokhtarov", "Tokhtarova"], ["Zhaksylykov", "Zhaksylykova"], ["Baimukhanov", "Baimukhanova"], ["Esenov", "Esenova"],
  ["Kasymov", "Kasymova"], ["Orazov", "Orazova"], ["Rakhimov", "Rakhimova"], ["Sarsenov", "Sarsenova"],
  ["Tulegenov", "Tulegenova"], ["Aitbayev", "Aitbayeva"], ["Dauletov", "Dauletova"], ["Iskakov", "Iskakova"],
  ["Zhakupov", "Zhakupova"], ["Belov", "Belova"], ["Volkov", "Volkova"], ["Gusev", "Guseva"], ["Egorov", "Egorova"],
  ["Zaitsev", "Zaitseva"], ["Kuznetsov", "Kuznetsova"], ["Lebedev", "Lebedeva"], ["Morozov", "Morozova"],
  ["Novikov", "Novikova"], ["Orlov", "Orlova"], ["Pavlov", "Pavlova"], ["Smirnov", "Smirnova"], ["Sokolov", "Sokolova"],
  ["Fedorov", "Fedorova"], ["Tarasov", "Tarasova"], ["Kovalenko", "Kovalenko"], ["Melnikov", "Melnikova"],
];

type Template = Pick<Profile, "change" | "silentFor" | "notes">;
// Mild cases spread over the groups; the one urgent case stays the designed one.
const TEMPLATES: Template[] = [
  { change: (d) => (d <= 2 ? { sleep: 4.9, energy: 2 } : {}), notes: { 0: "Coursework until 3 am." } },
  { change: (d) => (d <= 3 ? { mood: 2, stress: 5 } : {}) },
  { silentFor: 4 },
  { change: (d) => (d <= 1 ? { sys: 142, dia: 91 } : {}) },
  { change: (d) => (d === 0 ? { pulse: 84 } : {}) },
];

/** Fills every group up to its real size with generated students, the same on every start. */
function generated(): Profile[] {
  const next = random(2025);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(next() * list.length)];
  const used = new Set(DESIGNED.map((profile) => profile.name));
  const list: Profile[] = [];
  for (const [group, size] of GROUPS) {
    const mates = DESIGNED.filter((profile) => profile.group === group);
    // No two students of one group share a surname, so the list does not read like siblings.
    const taken = new Set(mates.map((profile) => profile.name.split(" ")[1].replace(/a$/, "")));
    for (let i = 0; i < size - mates.length; i++) {
      let name: string;
      let pair: [string, string];
      do {
        pair = pick(SURNAMES);
        const female = next() < 0.25;
        name = `${pick(female ? FIRST_F : FIRST_M)} ${female ? pair[1] : pair[0]}`;
      } while (used.has(name) || taken.has(pair[0]));
      used.add(name);
      taken.add(pair[0]);
      const roll = next();
      list.push({
        id: `s${DESIGNED.length + list.length + 1}`,
        name,
        group,
        ...(roll < 0.25 ? pick(TEMPLATES) : { steady: true }),
        consent: roll > 0.85 ? { body: true, mind: false, note: false } : undefined,
        status: roll < 0.08 ? "progress" : roll > 0.95 ? "resolved" : undefined,
      });
    }
  }
  return list;
}

const PROFILES: Profile[] = [...DESIGNED, ...generated()];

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
      const calm = profile.steady && daysAgo <= 2;
      const values: Required<Values> = {
        pulse: Math.round(BASE.pulse + noise(4)),
        sys: Math.round(BASE.sys + noise(5)),
        dia: Math.round(BASE.dia + noise(4)),
        sleep: Math.round((BASE.sleep + noise(0.6)) * 10) / 10,
        mood: Math.round(clamp(BASE.mood + noise(0.8), 3, 5)),
        stress: Math.round(clamp(BASE.stress + noise(0.8), 1, 3)),
        energy: Math.round(clamp(BASE.energy + noise(0.8), 3, 5)),
        ...(calm ? BASE : {}),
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
      group: profile.group,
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
