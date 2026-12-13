import { cookies } from "next/headers";
import { readJson } from "@/lib/validate";
import { fail, role, ROLE_COOKIE } from "@/server/api";
import { store } from "@/server/store";

export async function GET() {
  return Response.json({ role: await role(), storage: store().kind });
}

/** Switches the demo role: { "role": "student" | "curator" }. */
export async function POST(request: Request) {
  const input = await readJson(request);
  const value = input.ok ? input.value : null;
  const next = typeof value === "object" && value !== null ? (value as { role?: unknown }).role : undefined;
  if (next !== "student" && next !== "curator") return fail(400, "role must be student or curator");
  (await cookies()).set(ROLE_COOKIE, next, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return Response.json({ role: next, storage: store().kind });
}
