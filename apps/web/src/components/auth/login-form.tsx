"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/src/lib/auth/actions";

const initialState: { error?: string } = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <>
      <div className="mx-auto max-w-3xl pb-12 text-center md:pb-16">
        <h1 className="font-inter-tight bg-linear-to-r from-zinc-500 via-zinc-900 to-zinc-900 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
          Log in to SupportFlow AI
        </h1>
      </div>

      <div className="relative mx-auto max-w-[25rem] rounded-lg bg-linear-to-b from-zinc-100 to-zinc-50/70 p-6 shadow-2xl before:absolute before:-top-12 before:-left-16 before:-z-10 before:h-96 before:w-96 before:rounded-full before:bg-zinc-900 before:opacity-[.15] before:blur-3xl">
        <form action={formAction}>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-800" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                className="sf-input"
                type="email"
                placeholder="sarah@supportflow.ai"
                defaultValue="sarah@supportflow.ai"
              />
            </div>
            <div>
              <div className="flex justify-between">
                <label className="mb-2 block text-sm font-medium text-zinc-800" htmlFor="password">
                  Password
                </label>
                <Link className="ml-2 text-sm font-medium text-zinc-500 underline hover:no-underline" href="/forgot-password">
                  Forgot?
                </Link>
              </div>
              <input
                id="password"
                name="password"
                className="sf-input"
                type="password"
                defaultValue="password123"
              />
            </div>
          </div>

          {state.error ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</div>
          ) : null}

          <div className="mt-5">
            <button disabled={isPending} className="btn w-full bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800">
              {isPending ? "Logging in..." : "Log in"}
            </button>
          </div>
        </form>

        <div className="my-5 flex items-center before:mr-3 before:grow before:border-t before:border-zinc-200 after:ml-3 after:grow after:border-t after:border-zinc-200">
          <div className="text-xs italic text-zinc-400">Workspace access</div>
        </div>

        <div className="rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-500 shadow-sm">
          Demo access is seeded for portfolio review. Create a new workspace or use the default Acorn Commerce account.
        </div>

        <div className="mt-6 text-center text-xs text-zinc-500">
          Need a workspace?{" "}
          <Link className="underline hover:no-underline" href="/signup">
            Create one
          </Link>
        </div>
      </div>
    </>
  );
}
