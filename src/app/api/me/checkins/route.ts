import { parseCheckIn } from "@/lib/validate";
import { me } from "@/lib/views";
import { body, guard, ME, record } from "@/server/api";
import { store } from "@/server/store";

/** A check-in typed by the student: { values: { pulse, sys, dia, sleep, mood, stress, energy }, note?, habits? }. */
export async function POST(request: Request) {
  return guard(async () => {
    const checkIn = await body(request, parseCheckIn);
    if (checkIn instanceof Response) return checkIn;
    await store().addReading(ME, { at: new Date().toISOString(), ...checkIn });
    await record("student", ME, "checkin");
    const student = await store().get(ME);
    return Response.json(me(student!, new Date(), store().kind, await store().logs(20, ME)), { status: 201 });
  });
}
