import { BillingPanel } from "@/src/components/settings/billing-panel";
import { AppShell } from "@/src/components/ui/app-shell";
import { getBilling } from "@/src/lib/api/client";

export default async function SettingsBillingPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const billing = await getBilling(workspaceSlug);

  return (
    <AppShell
      heading="Billing"
      subheading="Review plan, seat usage, and modeled billing posture for the workspace."
      workspaceSlug={workspaceSlug}
    >
      <BillingPanel billing={billing} />
    </AppShell>
  );
}
