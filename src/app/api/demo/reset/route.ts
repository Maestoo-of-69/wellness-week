import { curatorOnly, guard } from "@/server/api";
import { store } from "@/server/store";

/** Puts the demo group back to its first state. Curator role only. */
export async function POST() {
  return guard(async () => {
    const denied = await curatorOnly();
    if (denied) return denied;
    await store().reset();
    return new Response(null, { status: 204 });
  });
}
