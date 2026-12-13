"use client";

import { useId, useState } from "react";
import { api, useApi } from "@/lib/api-client";
import { CASE_STATUSES, type CaseStatus, DEMO_GROUP, GROUPS } from "@/lib/cohort";
import { LEVELS, type Level, type Metric, METRIC_GROUP, METRICS } from "@/lib/health";
import { SOURCES } from "@/lib/i18n-avega";
import { useT } from "@/lib/i18n";
import { readItem, writeItem } from "@/lib/storage";
import type { CohortView, StudentDetail, StudentSummary } from "@/lib/views";
import Button from "../Button";
import Icon from "../Icon";
import { PageHead } from "./StudentViews";
import { ago, CARD, flagText, FlagList, LevelBadge, LoadState, Panel, Thread, TrendPanel, when } from "./ui";

interface CuratorViewProps {
  onToast: (text: string) => void;
}

const LEVEL_DOT: Record<Level, string> = {
  ok: "bg-green",
  watch: "bg-amber-ink",
  attention: "bg-coral-ink",
  urgent: "bg-red",
};

const ALL = "all";
const GROUP_KEY = "avega-curator-group";

function StorageNote({ storage }: { storage: CohortView["storage"] }) {
  const t = useT();
  return (
    <p className="flex items-center gap-2 text-sm text-muted">
      <Icon name={storage === "postgres" ? "shield" : "clock"} className="size-4 shrink-0" />
      {storage === "postgres" ? t.avega.curator.postgres : t.avega.curator.memory}
    </p>
  );
}

/** "Group": every student sorted by urgency; a student opens in place of the list. */
export function GroupView({ onToast }: CuratorViewProps) {
  const t = useT();
  const cohort = useApi<CohortView>("/api/students");
  const [open, setOpen] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  // The chosen group is remembered between tabs and visits. The list renders only after the
  // data loads in the browser, so reading storage here cannot cause a hydration mismatch.
  const [group, setGroup] = useState<string>(() => {
    const saved = readItem(GROUP_KEY);
    return saved === ALL || GROUPS.some(([code]) => code === saved) ? saved! : DEMO_GROUP;
  });
  function choose(next: string) {
    setGroup(next);
    writeItem(GROUP_KEY, next);
  }

  if (open) {
    return (
      <StudentCard
        id={open}
        onToast={onToast}
        onBack={() => {
          setOpen(null);
          cohort.reload();
          scrollTo({ top: 0 });
        }}
      />
    );
  }
  if (!cohort.data) return <LoadState error={cohort.error} onRetry={cohort.reload} />;
  const { storage } = cohort.data;
  const all = cohort.data.students;
  const students = group === ALL ? all : all.filter((student) => student.group === group);
  const counts = LEVELS.map((level) => ({ level, count: students.filter((student) => student.level === level).length })).reverse();

  async function reset() {
    try {
      await api("/api/demo/reset", { method: "POST" });
      setConfirmReset(false);
      cohort.reload();
      onToast(t.avega.curator.resetDone);
    } catch {
      onToast(t.avega.errors.save);
    }
  }

  return (
    <>
      <PageHead
        title={t.avega.curator.heading}
        lead={t.avega.curator.lead(group === ALL ? t.avega.curator.allGroups : t.avega.curator.groupName(group), students.length)}
      />

      <p className="-mt-2 flex items-start gap-2 text-sm text-muted">
        <Icon name="users" className="mt-0.5 size-4 shrink-0" />
        {t.avega.curator.generated}
      </p>

      <div role="group" aria-label={t.avega.curator.pickGroup} className="flex flex-wrap gap-2">
        {[ALL, ...GROUPS.map(([code]) => code)].map((code) => {
          const members = code === ALL ? all : all.filter((student) => student.group === code);
          const worst = members.reduce<Level>((top, student) => (LEVELS.indexOf(student.level) > LEVELS.indexOf(top) ? student.level : top), "ok");
          return (
            <button
              key={code}
              type="button"
              aria-pressed={group === code}
              onClick={() => choose(code)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-semibold text-ink-2 transition-[scale,background-color,color] duration-150 ease-out hover:bg-brand-soft active:scale-97 aria-pressed:border-transparent aria-pressed:bg-linear-to-b aria-pressed:from-(--btn-from) aria-pressed:to-(--btn-to) aria-pressed:text-on-btn aria-pressed:shadow-btn"
            >
              <span aria-hidden="true" className={`size-2.5 rounded-full ${LEVEL_DOT[worst]}`} />
              {code === ALL ? t.avega.curator.allGroups : t.avega.curator.groupName(code)}
              <span className="tabular-nums opacity-70">{members.length}</span>
            </button>
          );
        })}
      </div>

      <ul aria-label={t.avega.curator.counts} className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:grid-cols-4">
        {counts.map(({ level, count }) => (
          <li key={level} className={`${CARD} flex items-center justify-between gap-3`}>
            <LevelBadge level={level} />
            <span className="text-3xl font-bold tabular-nums">{count}</span>
          </li>
        ))}
      </ul>

      <section aria-label={t.avega.nav.cohort} className={`${CARD} p-0 sm:p-0`}>
        <ul className="divide-y divide-line">
          {students.map((student) => (
            <li key={student.id}>
              <StudentRow student={student} showGroup={group === ALL} onOpen={() => {
                setOpen(student.id);
                scrollTo({ top: 0 });
              }} />
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <StorageNote storage={storage} />
        {confirmReset ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" icon="reset" onClick={reset}>
              {t.avega.curator.reset}
            </Button>
            <Button variant="soft" onClick={() => setConfirmReset(false)}>
              {t.form.cancel}
            </Button>
          </div>
        ) : (
          <Button variant="soft" icon="reset" onClick={() => setConfirmReset(true)}>
            {t.avega.curator.reset}
          </Button>
        )}
      </div>
    </>
  );
}

function StudentRow({ student, showGroup, onOpen }: { student: StudentSummary; showGroup: boolean; onOpen: () => void }) {
  const t = useT();
  const top = student.flags[0];
  const initials = student.name
    .split(" ")
    .map((part) => part[0])
    .join("");
  return (
    <button
      type="button"
      onClick={onOpen}
      className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-4 py-4 text-left transition-colors duration-150 hover:bg-card-soft sm:px-5 md:grid-cols-[auto_minmax(0,1.3fr)_minmax(0,2fr)_minmax(0,1.5fr)]"
    >
      <span className="relative grid size-11 place-items-center rounded-full bg-brand-soft font-bold text-brand-ink">
        {initials}
        <span aria-hidden="true" className={`absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full ring-2 ring-card ${LEVEL_DOT[student.level]}`} />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold [overflow-wrap:anywhere]">{student.name}</span>
        <span className="block text-sm text-muted">
          {showGroup && `${t.avega.curator.groupName(student.group)} · `}
          {t.avega.curator.lastCheckin}: {ago(student.lastAt, t)}
        </span>
      </span>
      <span className="col-span-2 min-w-0 text-sm text-ink-2 md:col-span-1">
        {top ? <span className="line-clamp-2">{flagText(top, t)}</span> : <span className="text-muted">{t.avega.actions.ok}</span>}
      </span>
      <span className="col-span-2 flex flex-wrap items-center gap-2 md:col-span-1 md:justify-end">
        <LevelBadge level={student.level} />
        <span className="rounded-full bg-pill px-2.5 py-1 text-xs font-semibold text-ink-2">{t.avega.status[student.status]}</span>
        {student.waiting > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-ink">
            <Icon name="message" className="size-3.5" />
            {t.avega.curator.waiting(student.waiting)}
          </span>
        )}
      </span>
    </button>
  );
}

function StudentCard({ id, onBack, onToast }: { id: string; onBack: () => void; onToast: (text: string) => void }) {
  const t = useT();
  const cu = t.avega.curator;
  const detail = useApi<StudentDetail>(`/api/students/${id}`);
  const statusId = useId();
  if (!detail.data) return <LoadState error={detail.error} onRetry={detail.reload} />;
  const student = detail.data;
  const metrics: Metric[] = METRICS.filter((metric) => student.consent[METRIC_GROUP[metric]]);
  const groups = (["body", "mind", "note"] as const).filter((group) => student.consent[group]);
  const notes = student.readings.filter((reading) => reading.note).slice(-4).reverse();

  async function setStatus(status: CaseStatus) {
    try {
      await api(`/api/students/${id}`, { method: "PATCH", body: { status } });
      detail.setData({ ...student, status });
      onToast(cu.statusSaved);
    } catch {
      onToast(t.avega.errors.save);
    }
  }

  return (
    <>
      <div>
        <Button variant="soft" icon="back" onClick={onBack}>
          {cu.back}
        </Button>
      </div>
      <div className={`${CARD} flex flex-wrap items-center gap-4`}>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight">{student.name}</h1>
          <p className="mt-1 text-muted">
            {cu.groupName(student.group)} · {cu.lastCheckin}: {ago(student.lastAt, t)}
          </p>
          <p className="mt-2 text-sm text-ink-2">
            {groups.length ? `${cu.shares}: ${groups.map((group) => cu.groups[group]).join(", ")}` : cu.sharesNothing}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <LevelBadge level={student.level} />
          <label htmlFor={statusId} className="text-sm font-medium">
            {cu.caseStatus}
          </label>
          <select
            id={statusId}
            value={student.status}
            onChange={(event) => setStatus(event.target.value as CaseStatus)}
            className="min-h-11 rounded-full border border-line bg-card-soft px-4 font-medium"
          >
            {CASE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t.avega.status[status]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Panel title={cu.signals} lead={cu.action}>
            <FlagList flags={student.flags} audience="curator" empty={cu.clear} />
            {metrics.length < METRICS.length && <p className="mt-4 flex gap-2 text-sm text-muted"><Icon name="lock" className="size-4 shrink-0" />{cu.hiddenMetrics}</p>}
          </Panel>
          <TrendPanel title={cu.health} readings={student.readings} metrics={metrics} now={new Date()} />
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Panel title={t.avega.care.messages}>
            <Thread
              messages={student.messages}
              self="curator"
              label={cu.write}
              onSend={async (text) => {
                await api(`/api/students/${id}/messages`, { method: "POST", body: { text } });
                detail.reload();
                onToast(cu.sent);
              }}
            />
          </Panel>
          {student.consent.note && (
            <Panel title={cu.notes}>
              {notes.length === 0 ? (
                <p className="text-muted">{cu.noNotes}</p>
              ) : (
                <ul className="grid gap-2">
                  {notes.map((reading) => (
                    <li key={reading.at} className="rounded-tile bg-card-soft p-3">
                      <p className="wrap-anywhere">{reading.note}</p>
                      <time dateTime={reading.at} className="mt-1 block text-xs text-muted">
                        {when(reading.at, t.avega.locale)}
                      </time>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}

/** "Signals": every flag in the group, the most serious first. */
export function AlertsView() {
  const t = useT();
  const cohort = useApi<CohortView>("/api/students");
  if (!cohort.data) return <LoadState error={cohort.error} onRetry={cohort.reload} />;
  const rows = cohort.data.students
    .flatMap((student) => student.flags.map((flag) => ({ student, flag })))
    .sort((a, b) => LEVELS.indexOf(b.flag.level) - LEVELS.indexOf(a.flag.level));

  return (
    <>
      <PageHead title={t.avega.curator.signalsHeading} lead={t.avega.curator.signalsLead} />
      {rows.length === 0 ? (
        <p className={CARD}>{t.avega.curator.noSignals}</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map(({ student, flag }, index) => (
            <li key={`${student.id}-${flag.rule}-${flag.metric ?? ""}-${index}`} className={`${CARD} flex flex-col gap-3 sm:flex-row sm:items-start`}>
              <LevelBadge level={flag.level} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {student.name} <span className="font-normal text-muted">· {t.avega.curator.groupName(student.group)}</span>
                </p>
                <p className="mt-0.5">{flagText(flag, t)}</p>
                <p className="mt-1 text-sm text-muted">{flag.rule === "bp-crisis" ? t.avega.crisis : t.avega.actions[flag.level]}</p>
              </div>
              <span className="shrink-0 rounded-full bg-pill px-2.5 py-1 text-xs font-semibold text-ink-2">{t.avega.status[student.status]}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** "Access log": every opening or change of a student's data. */
export function AccessLogView() {
  const t = useT();
  const cohort = useApi<CohortView>("/api/students");
  if (!cohort.data) return <LoadState error={cohort.error} onRetry={cohort.reload} />;
  const names = new Map(cohort.data.students.map((student) => [student.id, student.name]));
  const { log } = cohort.data;
  const actor = (value: string) => (value === "curator" ? t.avega.care.curator : t.avega.roles.student);

  return (
    <>
      <PageHead title={t.avega.curator.logHeading} lead={t.avega.curator.logLead} />
      <section aria-label={t.avega.curator.logHeading} className={CARD}>
        {log.length === 0 ? (
          <p className="text-muted">{t.avega.curator.noLog}</p>
        ) : (
          <ol className="divide-y divide-line">
            {log.map((entry, index) => (
              <li key={`${entry.at}-${index}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 first:pt-0 last:pb-0">
                <Icon name={entry.actor === "curator" ? "eye" : "student"} className="size-5 shrink-0 text-muted" />
                <span className="min-w-0 flex-1">
                  <span className="font-semibold">{actor(entry.actor)}</span> {t.avega.log[entry.action]} · {names.get(entry.studentId) ?? entry.studentId}
                </span>
                <time dateTime={entry.at} className="text-sm text-muted tabular-nums">
                  {when(entry.at, t.avega.locale)}
                </time>
              </li>
            ))}
          </ol>
        )}
      </section>
      <StorageNote storage={cohort.data.storage} />
    </>
  );
}

/** "How it works": the method, the fixed limits and their sources. Open to both roles. */
export function MethodView() {
  const t = useT();
  const m = t.avega.method;
  return (
    <>
      <PageHead title={m.heading} lead={m.lead} />
      <ol className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {m.steps.map(([title, text], index) => (
          <li key={title} className={`${CARD} flex flex-col gap-2`}>
            <span className="grid size-9 place-items-center rounded-full bg-linear-to-b from-(--btn-from) to-(--btn-to) font-bold text-on-btn">{index + 1}</span>
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="text-ink-2">{text}</p>
          </li>
        ))}
      </ol>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title={m.limitsHeading}>
          <ul className="grid gap-2">
            {m.limits.map((line) => (
              <li key={line} className="flex gap-3 rounded-tile bg-card-soft p-3">
                <Icon name="pulse" className="mt-0.5 size-5 shrink-0 text-brand-ink" />
                {line}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={m.sourcesHeading}>
          <ul className="grid gap-3">
            {SOURCES.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-brand-ink underline decoration-brand-ink/30 underline-offset-4 hover:decoration-brand-ink">
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 flex gap-2 rounded-tile bg-tile-warn p-3 text-sm">
            <Icon name="alert" className="size-5 shrink-0 text-amber-ink" />
            {m.disclaimer}
          </p>
        </Panel>
      </div>
    </>
  );
}
