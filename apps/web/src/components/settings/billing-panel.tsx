import type { BillingResponse } from "@/src/lib/api/types";

export function BillingPanel({ billing }: { billing: BillingResponse }) {
  const includedRemaining = Math.max(billing.seatsIncluded - billing.activeSeats, 0);
  const overageSeats = Math.max(billing.activeSeats - billing.seatsIncluded, 0);

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <div className="grid gap-6">
        <div className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
          <div className="text-sm uppercase tracking-[0.18em] text-zinc-500">Subscription</div>
          <h2 className="font-inter-tight mt-2 text-3xl font-semibold capitalize">{billing.plan} plan</h2>
          <div className="mt-5 rounded-lg bg-zinc-900 p-5 text-white">
            <div className="text-sm text-white/60">Current billing</div>
            <div className="font-inter-tight mt-2 text-4xl font-semibold">${billing.amount}</div>
            <div className="mt-2 text-sm text-white/70">Billed {billing.billingCycle}</div>
          </div>
          <div className="mt-4 text-sm leading-7 text-zinc-500">
            Status is {billing.status}. This v1 does not process real payments, but it exposes plan shape, seat usage, and upgrade framing.
          </div>
        </div>

        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Seat usage</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              [String(billing.activeSeats), "Active seats"],
              [String(billing.seatsIncluded), "Included seats"],
              [String(overageSeats), "Overage seats"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-lg border border-zinc-200 bg-white p-5">
                <div className="font-inter-tight text-4xl font-semibold text-zinc-900">{value}</div>
                <div className="mt-2 text-sm text-zinc-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Operational usage</h2>
          <div className="mt-5 grid gap-3">
            <div className="rounded-md border border-zinc-200 bg-white px-4 py-3">
              <div className="text-sm text-zinc-500">Messages handled</div>
              <div className="font-inter-tight mt-1 text-3xl font-semibold text-zinc-900">{billing.usage.messagesHandled}</div>
            </div>
            <div className="rounded-md border border-zinc-200 bg-white px-4 py-3">
              <div className="text-sm text-zinc-500">AI suggestions generated</div>
              <div className="font-inter-tight mt-1 text-3xl font-semibold text-zinc-900">{billing.usage.aiSuggestions}</div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Upgrade framing</h2>
          <div className="mt-4 text-sm leading-7 text-zinc-500">
            {includedRemaining > 0
              ? `${includedRemaining} included seats remain before overage pricing applies.`
              : `You are currently over your included seats. Additional seats are modeled at $${billing.overageRate}/seat.`}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="btn bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800">Contact Sales</button>
            <button className="btn bg-white text-zinc-600 shadow-sm hover:text-zinc-900">Compare Plans</button>
          </div>
        </div>
      </div>
    </div>
  );
}
