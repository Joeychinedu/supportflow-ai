"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "@/src/lib/auth/actions";

const initialState: { error?: string } = {};

export function ResetPasswordForm({ token }: { token: string }) {
  const boundAction = resetPasswordAction.bind(null, token);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);

  return (
    <>
      <div className="mx-auto max-w-3xl pb-12 text-center md:pb-16">
        <h1 className="font-inter-tight bg-linear-to-r from-zinc-500 via-zinc-900 to-zinc-900 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
          Set your password
        </h1>
      </div>

      <div className="relative mx-auto max-w-[25rem] rounded-lg bg-linear-to-b from-zinc-100 to-zinc-50/70 p-6 shadow-2xl before:absolute before:-top-12 before:-left-16 before:-z-10 before:h-96 before:w-96 before:rounded-full before:bg-zinc-900 before:opacity-[.15] before:blur-3xl">
        <form action={formAction}>
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-800" htmlFor="password">
              New password
            </label>
            <input id="password" name="password" className="sf-input" type="password" placeholder="Create a secure password" />
          </div>

          {state.error ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</div>
          ) : null}

          <div className="mt-5">
            <button disabled={isPending} className="btn w-full bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800">
              {isPending ? "Saving..." : "Set password"}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center text-xs text-zinc-500">
          This completes either a team invite or an account recovery flow.
        </div>
      </div>
    </>
  );
}
