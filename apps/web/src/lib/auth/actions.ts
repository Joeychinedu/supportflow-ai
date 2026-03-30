"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, WORKSPACE_COOKIE_NAME } from "./constants";

const API_BASE_URL = process.env.API_BASE_URL || "http://127.0.0.1:8000/api";

type AuthActionState = {
  error?: string;
  success?: string;
  resetUrl?: string;
  previewFilePath?: string;
};

async function parseAuthResponse(response: Response) {
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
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

export async function loginAction(
  _: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const url = `${API_BASE_URL}/auth/login`;
  console.log("[LOGIN] API_BASE_URL env:", JSON.stringify(process.env.API_BASE_URL));
  console.log("[LOGIN] Resolved URL:", url);
  console.log("[LOGIN] URL length:", url.length);
  console.log("[LOGIN] URL charCodes:", [...url].map(c => c.charCodeAt(0)).join(","));

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      }),
    });
  } catch (err) {
    console.error("[LOGIN] Fetch failed:", err);
    console.error("[LOGIN] Cause:", (err as any)?.cause);
    return { error: `Fetch failed: ${(err as any)?.cause?.message || (err as Error).message}` };
  }

  const result = await parseAuthResponse(response);

  if (!result.ok) {
    return { error: result.error };
  }

  redirect(`/app/${result.workspaceSlug}/dashboard`);
}

export async function signupAction(
  _: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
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

  const body = (await response.json().catch(() => null)) as {
    message?: string;
    resetUrl?: string;
    delivery?: { previewFilePath?: string };
  } | null;

  if (!response.ok) {
    return {
      error: body?.message ?? "Unable to prepare reset link",
    };
  }

  return {
    success: body?.message ?? "Check your email for a reset link",
    resetUrl: body?.resetUrl,
    previewFilePath: body?.delivery?.previewFilePath,
  };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(WORKSPACE_COOKIE_NAME);
  redirect("/login");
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

  const body = (await response.json().catch(() => null)) as {
    message?: string;
    token?: string;
    workspace?: { slug: string } | null;
  } | null;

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
  }

  return {
    success: "Password reset successfully",
  };
}
