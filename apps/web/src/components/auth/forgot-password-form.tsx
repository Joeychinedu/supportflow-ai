"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction } from "@/src/lib/auth/actions";

const initialState: { error?: string; success?: string; resetUrl?: string; previewFilePath?: string } = {};

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(forgotPasswordAction, initialState);

  return (
    <>
      <div className="mx-auto max-w-3xl pb-12 text-center md:pb-16">
        <h1 className="font-inter-tight bg-linear-to-r from-zinc-500 via-zinc-900 to-zinc-900 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
          Reset your access
        </h1>
      </div>

      <div className="relative mx-auto max-w-[25rem] rounded-lg bg-linear-to-b from-zinc-100 to-zinc-50/70 p-6 shadow-2xl before:absolute before:-top-12 before:-left-16 before:-z-10 before:h-96 before:w-96 before:rounded-full before:bg-zinc-900 before:opacity-[.15] before:blur-3xl">
        <form action={formAction}>
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-800" htmlFor="email">
              Work email
            </label>
            <input id="email" name="email" className="sf-input" placeholder="sarah@supportflow.ai" />
          </div>

          {state.error ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</div>
          ) : null}
          {state.success ? (
            <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{state.success}</div>
          ) : null}
          {state.resetUrl ? (
            <Link href={state.resetUrl} className="mt-4 block rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 shadow-sm">
              Open reset link
            </Link>
          ) : null}
          {state.previewFilePath ? (
            <div className="mt-4 rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 shadow-sm">
              Local email preview saved to <span className="font-medium">{state.previewFilePath}</span>
            </div>
          ) : null}

          <div className="mt-5">
            <button disabled={isPending} className="btn w-full bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800">
              {isPending ? "Sending..." : "Send reset email"}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center text-xs text-zinc-500">
          If SMTP is not configured locally, SupportFlow saves an email preview on disk so the flow still stays testable.{" "}
          <Link className="underline hover:no-underline" href="/login">
            Back to login
          </Link>
        </div>
      </div>
    </>
  );
}
