import { parseConsent } from "@/lib/validate";
import { me } from "@/lib/views";
import { body, fail, guard, ME, record } from "@/server/api";
import { store } from "@/server/store";

/** The demo student's own data and exactly what their curator sees. */
export async function GET() {
  return guard(async () => {
    const student = await store().get(ME);
    return student ? Response.json(me(student, new Date(), store().kind, await store().logs(20, ME))) : fail(404, "Student not found.");
  });
}

/** Changes what is shared: { body, mind, note }. */
export async function PATCH(request: Request) {
  return guard(async () => {
    const consent = await body(request, parseConsent);
    if (consent instanceof Response) return consent;
    await store().setConsent(ME, consent);
    await record("student", ME, "consent");
    const student = await store().get(ME);
    return Response.json(me(student!, new Date(), store().kind, await store().logs(20, ME)));
  });
}
