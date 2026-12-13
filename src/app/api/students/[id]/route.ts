import { parseStatus } from "@/lib/validate";
import { detail } from "@/lib/views";
import { body, curatorOnly, fail, guard, record } from "@/server/api";
import { store } from "@/server/store";

type Context = { params: Promise<{ id: string }> };

/** One student for the curator. Every opening is written to the access log the student can see. */
export async function GET(_request: Request, { params }: Context) {
  return guard(async () => {
    const denied = await curatorOnly();
    if (denied) return denied;
    const { id } = await params;
    const student = await store().get(id);
    if (!student) return fail(404, "Student not found.");
    await record("curator", id, "view");
    return Response.json(detail(student, new Date(), await store().logs(20, id)));
  });
}

/** Moves the case: { status: "new" | "progress" | "resolved" }. */
export async function PATCH(request: Request, { params }: Context) {
  return guard(async () => {
    const denied = await curatorOnly();
    if (denied) return denied;
    const { id } = await params;
    if (!(await store().get(id))) return fail(404, "Student not found.");
    const status = await body(request, parseStatus);
    if (status instanceof Response) return status;
    await store().setStatus(id, status);
    await record("curator", id, "status");
    const student = await store().get(id);
    return Response.json(detail(student!, new Date(), await store().logs(20, id)));
  });
}
