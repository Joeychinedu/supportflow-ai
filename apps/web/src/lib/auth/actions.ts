"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, WORKSPACE_COOKIE_NAME } from "./constants";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:4000/api";

type AuthActionState = {
  error?: string;
  success?: string;
  resetUrl?: string;
  previewFilePath?: string;
};

async function parseAuthResponse(response: Response) {
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    return {
      ok: false,
      error: body?.message ?? "Authentication request failed",
    };
  }

  const body = (await response.json()) as {
    token: string;
    workspace: { slug: string };
  };

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, body.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });

  cookieStore.set(WORKSPACE_COOKIE_NAME, body.workspace.slug, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });

  return {
    ok: true,
    workspaceSlug: body.workspace.slug,
  };
}

export async function loginAction(_: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    }),
  });

  const result = await parseAuthResponse(response);

  if (!result.ok) {
    return { error: result.error };
  }

  redirect(`/app/${result.workspaceSlug}/dashboard`);
}

export async function signupAction(_: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      firstName: String(formData.get("firstName") ?? ""),
      lastName: String(formData.get("lastName") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      workspaceName: String(formData.get("workspaceName") ?? ""),
    }),
  });

  const result = await parseAuthResponse(response);

  if (!result.ok) {
    return { error: result.error };
  }

  redirect(`/app/${result.workspaceSlug}/dashboard`);
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }).catch(() => undefined);
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(WORKSPACE_COOKIE_NAME);
  redirect("/login");
}

export async function forgotPasswordAction(
  _: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: String(formData.get("email") ?? ""),
    }),
  });

  const body = (await response.json().catch(() => null)) as
    | { message?: string; resetUrl?: string; delivery?: { previewFilePath?: string } }
    | null;

  if (!response.ok) {
    return {
      error: body?.message ?? "Unable to prepare reset link",
    };
  }

  return {
    success: body?.message ?? "Reset link prepared.",
    resetUrl: body?.resetUrl,
    previewFilePath: body?.delivery?.previewFilePath,
  };
}

export async function resetPasswordAction(
  token: string,
  _: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token,
      password: String(formData.get("password") ?? ""),
    }),
  });

  const body = (await response.json().catch(() => null)) as
    | {
        message?: string;
        token?: string;
        workspace?: { slug: string } | null;
      }
    | null;

  if (!response.ok || !body?.token) {
    return {
      error: body?.message ?? "Unable to reset password",
    };
  }

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, body.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });

  if (body.workspace?.slug) {
    cookieStore.set(WORKSPACE_COOKIE_NAME, body.workspace.slug, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    redirect(`/app/${body.workspace.slug}/dashboard`);
  }

  redirect("/login");
}
