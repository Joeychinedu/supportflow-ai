import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, WORKSPACE_COOKIE_NAME } from "./constants";

export async function getSessionToken() {
  return (await cookies()).get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function getWorkspaceSlug() {
  return (await cookies()).get(WORKSPACE_COOKIE_NAME)?.value ?? null;
}

