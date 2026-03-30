import Link from "next/link";
import { ReactNode } from "react";
import { logoutAction } from "@/src/lib/auth/actions";

export function AppShell({
  children,
  heading,
  subheading,
  workspaceSlug,
  workspaceName = "Acorn Commerce",
}: {
  children: ReactNode;
  heading: string;
  subheading: string;
  workspaceSlug: string;
  workspaceName?: string;
}) {
  const navItems = [
    { href: `/app/${workspaceSlug}/dashboard`, label: "Dashboard" },
    { href: `/app/${workspaceSlug}/inbox`, label: "Inbox" },
    { href: `/app/${workspaceSlug}/assistant`, label: "AI Assistant" },
    { href: `/app/${workspaceSlug}/knowledge`, label: "Knowledge Base" },
    { href: `/app/${workspaceSlug}/analytics`, label: "Analytics" },
    { href: `/app/${workspaceSlug}/settings`, label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-linear-to-b from-white via-zinc-50 to-zinc-100/80">
      <div className="sf-container py-6">
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="self-start">
            <div className="sf-surface p-5">
              <div className="mb-8 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-white shadow-xs shadow-zinc-950/20">
                  <span className="font-inter-tight text-sm font-semibold">SF</span>
                </div>
                <div>
                  <div className="text-sm font-medium text-zinc-900">SupportFlow AI</div>
                  <div className="text-xs text-zinc-500">{workspaceName}</div>
                </div>
              </div>

              <nav className="grid gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-md px-3 py-2 text-sm font-medium text-zinc-500 transition duration-200 ease-out hover:-translate-y-0.5 hover:bg-zinc-100 hover:shadow-[0_10px_24px_-18px_rgba(24,24,27,0.28)] hover:text-zinc-900"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                <div className="text-xs font-medium uppercase tracking-[0.16em] text-zinc-500">Workspace mode</div>
                <div className="mt-2 text-sm text-zinc-700">AI-assisted support operations with knowledge ingestion and escalation controls.</div>
              </div>
            </div>
          </aside>

          <main className="pb-10">
            <header className="sf-surface mb-6 p-6">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                <div className="max-w-2xl">
                  <div className="text-sm font-medium uppercase tracking-[0.18em] text-zinc-500">Workspace operations</div>
                  <h1 className="font-inter-tight mt-3 text-4xl font-bold text-zinc-900 md:text-5xl">{heading}</h1>
                  <p className="mt-3 text-sm leading-7 text-zinc-500">{subheading}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <form action={logoutAction}>
                    <button className="btn bg-white text-zinc-600 shadow-sm hover:text-zinc-900">Sign out</button>
                  </form>
                  <button className="btn bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800">New workflow</button>
                </div>
              </div>
            </header>

            <div className="space-y-6">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
