import { parseMessage } from "@/lib/validate";
import { detail } from "@/lib/views";
import { body, curatorOnly, fail, guard, record } from "@/server/api";
import { store } from "@/server/store";

type Context = { params: Promise<{ id: string }> };

/** The curator writes to a student: { text }. */
export async function POST(request: Request, { params }: Context) {
  return guard(async () => {
    const denied = await curatorOnly();
    if (denied) return denied;
    const { id } = await params;
    if (!(await store().get(id))) return fail(404, "Student not found.");
    const text = await body(request, parseMessage);
    if (text instanceof Response) return text;
    await store().addMessage(id, { id: crypto.randomUUID(), at: new Date().toISOString(), from: "curator", text });
    await record("curator", id, "message");
    const student = await store().get(id);
    return Response.json(detail(student!, new Date(), await store().logs(20, id)), { status: 201 });
  });
}
