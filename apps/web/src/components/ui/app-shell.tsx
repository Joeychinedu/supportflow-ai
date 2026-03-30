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
    <div className="min-h-screen bg-linear-to-b from-gray-50 via-gray-50 to-gray-100/80">
      <div className="sf-container py-6">
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="self-start">
            <div className="rounded-2xl border border-gray-200/60 bg-white/80 backdrop-blur-sm p-5 shadow-lg shadow-black/[0.03]">
              <div className="mb-8 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-t from-blue-600 to-blue-500 shadow-sm">
                  <span className="font-inter-tight text-sm font-semibold text-white">SF</span>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-800">SupportFlow AI</div>
                  <div className="text-xs text-gray-500">{workspaceName}</div>
                </div>
              </div>

              <nav className="grid gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-gray-500 transition duration-200 ease-out hover:bg-blue-50 hover:text-blue-600"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="mt-8 rounded-xl border border-gray-200/60 bg-blue-50/40 p-4">
                <div className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">Workspace mode</div>
                <div className="mt-2 text-sm text-gray-600">AI-assisted support operations with knowledge ingestion and escalation controls.</div>
              </div>
            </div>
          </aside>

          <main className="pb-10">
            <header className="mb-6 rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                <div className="max-w-2xl">
                  <div className="text-sm font-medium uppercase tracking-[0.18em] text-gray-500">Workspace operations</div>
                  <h1 className="font-inter-tight mt-3 text-4xl font-bold text-gray-800 md:text-5xl">{heading}</h1>
                  <p className="mt-3 text-sm leading-7 text-gray-500">{subheading}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <form action={logoutAction}>
                    <button className="btn bg-white text-gray-700 border border-gray-200 shadow-sm hover:bg-gray-50">Sign out</button>
                  </form>
                  <button className="btn bg-linear-to-t from-blue-600 to-blue-500 text-white shadow-sm hover:shadow-md">New workflow</button>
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
