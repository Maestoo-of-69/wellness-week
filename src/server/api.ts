import { cookies } from "next/headers";
import { DEMO_STUDENT, type LogAction } from "@/lib/cohort";
import { readJson, type Result } from "@/lib/validate";
import { store } from "./store";

/**
 * Demo sign-in: the role sits in an httpOnly cookie, without a password.
 * Shortcut: anyone can choose the curator role; real accounts are needed before real data.
 */
export type Role = "student" | "curator";
export const ROLE_COOKIE = "avega-role";

export async function role(): Promise<Role> {
  return (await cookies()).get(ROLE_COOKIE)?.value === "curator" ? "curator" : "student";
}

export function fail(status: number, error: string): Response {
  return Response.json({ error }, { status });
}

/** Runs a handler and turns an unexpected error into a 500 without leaking details. */
export async function guard(handler: () => Promise<Response>): Promise<Response> {
  try {
    return await handler();
  } catch (error) {
    console.error("[avega api]", error);
    return fail(500, "The server could not finish the request. Try again.");
  }
}

export async function curatorOnly(): Promise<Response | null> {
  return (await role()) === "curator" ? null : fail(403, "Only the curator role can open this.");
}

/** Reads and checks a JSON body; returns the value or a 400 response. */
export async function body<T>(request: Request, parse: (input: unknown) => Result<T>): Promise<T | Response> {
  const raw = await readJson(request);
  if (!raw.ok) return fail(400, raw.error);
  const parsed = parse(raw.value);
  return parsed.ok ? parsed.value : fail(400, parsed.error);
}

export async function record(actor: Role, studentId: string, action: LogAction) {
  await store().log({ at: new Date().toISOString(), actor, studentId, action });
}

export const ME = DEMO_STUDENT;
