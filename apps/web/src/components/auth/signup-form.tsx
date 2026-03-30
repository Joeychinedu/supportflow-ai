"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signupAction } from "@/src/lib/auth/actions";

const initialState: { error?: string } = {};

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signupAction, initialState);

  return (
    <>
      <div className="mx-auto max-w-3xl pb-12 text-center md:pb-16">
        <h1 className="font-inter-tight bg-linear-to-r from-gray-400 via-gray-800 to-gray-800 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
          Create your SupportFlow workspace
        </h1>
      </div>

      <div className="relative mx-auto max-w-2xl rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03] before:absolute before:-top-12 before:-left-16 before:-z-10 before:h-96 before:w-96 before:rounded-full before:bg-blue-500 before:opacity-[.08] before:blur-3xl">
        <form action={formAction}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-800" htmlFor="firstName">
                First name
              </label>
              <input id="firstName" name="firstName" className="sf-input" placeholder="Sarah" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-800" htmlFor="lastName">
                Last name
              </label>
              <input id="lastName" name="lastName" className="sf-input" placeholder="Morgan" />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-800" htmlFor="email">
                Work email
              </label>
              <input id="email" name="email" className="sf-input" placeholder="team@company.com" />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-800" htmlFor="workspaceName">
                Workspace name
              </label>
              <input id="workspaceName" name="workspaceName" className="sf-input" placeholder="Acorn Commerce" />
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-800" htmlFor="password">
                Password
              </label>
              <input id="password" name="password" className="sf-input" type="password" placeholder="Minimum 8 characters" />
            </div>
          </div>

          {state.error ? (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</div>
          ) : null}

          <div className="mt-5">
            <button disabled={isPending} className="btn w-full bg-linear-to-t from-blue-600 to-blue-500 text-white shadow-sm hover:shadow-md">
              {isPending ? "Creating workspace..." : "Create workspace"}
            </button>
          </div>
        </form>

        <div className="mt-6 flex items-center justify-between text-xs text-gray-500">
          <span>Multi-user support, roles, and demo data are provisioned after signup.</span>
          <Link className="text-blue-500 underline hover:no-underline" href="/login">
            Already have access?
          </Link>
        </div>
      </div>
    </>
  );
}
