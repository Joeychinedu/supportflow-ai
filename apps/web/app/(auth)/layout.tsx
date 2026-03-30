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
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-t from-blue-600 to-blue-500 shadow-sm">
                  <span className="font-inter-tight text-sm font-semibold text-white">SF</span>
                </div>
                <span className="text-sm font-medium text-gray-700">SupportFlow AI</span>
              </Link>

              <nav className="flex items-center gap-2">
                <Link className="px-3 py-2 text-sm font-medium text-gray-500 transition hover:text-gray-900" href="/login">
                  Log in
                </Link>
                <Link className="btn-sm bg-linear-to-t from-blue-600 to-blue-500 text-white shadow-sm hover:shadow-md" href="/signup">
                  Create Workspace
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </header>

      <main className="grow">
        <section className="relative before:absolute before:inset-0 before:-z-10 before:h-80 before:bg-linear-to-br before:from-gray-50 before:to-blue-50/30 before:pointer-events-none">
          <div className="px-4 pt-32 pb-12 sm:px-6 md:pt-40 md:pb-20">{children}</div>
        </section>
      </main>
    </>
  );
}
