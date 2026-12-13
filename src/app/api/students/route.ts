import { levelRank } from "@/lib/health";
import { type CohortView, summary } from "@/lib/views";
import { curatorOnly, guard } from "@/server/api";
import { store } from "@/server/store";

/** The curator's group: shared data only, the most serious first. */
export async function GET() {
  return guard(async () => {
    const denied = await curatorOnly();
    if (denied) return denied;
    const now = new Date();
    const students = (await store().list())
      .map((student) => summary(student, now))
      .sort((a, b) => levelRank(b.level) - levelRank(a.level) || b.flags.length - a.flags.length || a.name.localeCompare(b.name));
    const view: CohortView = { storage: store().kind, students, log: await store().logs(30) };
    return Response.json(view);
  });
}
