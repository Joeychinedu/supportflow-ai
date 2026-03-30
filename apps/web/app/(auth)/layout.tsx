import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="absolute top-2 z-30 w-full md:top-6">
        <div className="px-4 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <div className="sf-surface flex h-14 items-center justify-between px-3">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-white shadow-xs shadow-zinc-950/20">
                  <span className="font-inter-tight text-sm font-semibold">SF</span>
                </div>
                <span className="text-sm font-medium text-zinc-700">SupportFlow AI</span>
              </Link>

              <nav className="flex items-center gap-2">
                <Link className="px-3 py-2 text-sm font-medium text-zinc-500 transition hover:text-zinc-900" href="/login">
                  Log in
                </Link>
                <Link className="btn-sm bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800" href="/signup">
                  Create Workspace
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </header>

      <main className="grow">
        <section className="relative before:absolute before:inset-0 before:-z-10 before:h-80 before:bg-linear-to-b before:from-zinc-100 before:to-transparent before:pointer-events-none">
          <div className="px-4 pt-32 pb-12 sm:px-6 md:pt-40 md:pb-20">{children}</div>
        </section>
      </main>
    </>
  );
}
