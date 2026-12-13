import { parseMessage } from "@/lib/validate";
import { me } from "@/lib/views";
import { body, guard, ME, record } from "@/server/api";
import { store } from "@/server/store";

/** The student writes to the curator: { text }. */
export async function POST(request: Request) {
  return guard(async () => {
    const text = await body(request, parseMessage);
    if (text instanceof Response) return text;
    await store().addMessage(ME, { id: crypto.randomUUID(), at: new Date().toISOString(), from: "student", text });
    await record("student", ME, "message");
    const student = await store().get(ME);
    return Response.json(me(student!, new Date(), store().kind, await store().logs(20, ME)), { status: 201 });
  });
}
