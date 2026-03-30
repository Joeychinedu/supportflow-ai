import Link from "next/link";
import { WorkspaceSettingsForm } from "@/src/components/settings/workspace-settings-form";
import { AppShell } from "@/src/components/ui/app-shell";
import { getWorkspace } from "@/src/lib/api/client";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const workspace = await getWorkspace(workspaceSlug);

  return (
    <AppShell
      heading="Workspace settings"
      subheading="Manage branding, team access, billing placeholders, and future API provider credentials from one admin surface."
      workspaceSlug={workspaceSlug}
    >
      <WorkspaceSettingsForm workspace={workspace} />
      <div className="grid gap-6 md:grid-cols-3">
        {[
          ["Team members", "Review workspace roles and agent access.", `/app/${workspaceSlug}/settings/team`],
          ["API keys", "OpenAI-compatible provider credentials will live here.", `/app/${workspaceSlug}/settings/api-keys`],
          ["Billing", "Placeholder plan details and upgrade surface.", `/app/${workspaceSlug}/settings/billing`],
        ].map(([title, body, href]) => (
          <Link
            key={title}
            href={href}
            className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03] transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/[0.05]"
          >
            <div className="text-xs uppercase tracking-[0.18em] text-gray-500">Settings module</div>
            <h2 className="font-inter-tight mt-3 text-2xl font-semibold text-gray-800">{title}</h2>
            <p className="mt-4 text-sm leading-7 text-gray-500">{body}</p>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
