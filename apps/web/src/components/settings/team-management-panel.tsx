"use client";

import { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { inviteWorkspaceMember, updateWorkspaceMember } from "@/src/lib/api/client";
import type { WorkspaceMembersResponse } from "@/src/lib/api/types";

export function TeamManagementPanel({
  workspaceSlug,
  members,
}: {
  workspaceSlug: string;
  members: WorkspaceMembersResponse["members"];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"owner" | "admin" | "support_agent">("support_agent");
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [invitePreviewFilePath, setInvitePreviewFilePath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setInviteUrl(null);
    setInvitePreviewFilePath(null);

    const email = inviteEmail.trim().toLowerCase();

    if (!email.includes("@")) {
      setError("Enter a valid work email.");
      return;
    }

    startTransition(async () => {
      const result = await inviteWorkspaceMember(workspaceSlug, {
        email,
        role: inviteRole,
      });
      setInviteEmail("");
      setInviteRole("support_agent");
      setInviteUrl(result.inviteUrl ?? null);
      setInvitePreviewFilePath(result.delivery.previewFilePath ?? null);
      setSuccess(
        result.delivery.mode === "smtp"
          ? "Invitation sent successfully."
          : "Invitation generated. SMTP is not configured, so a local email preview was saved.",
      );
      router.refresh();
    });
  }

  function mutateMember(
    memberId: string,
    input: { role?: "owner" | "admin" | "support_agent"; status?: "active" | "invited" | "disabled" },
  ) {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      await updateWorkspaceMember(workspaceSlug, memberId, input);
      setSuccess("Member updated.");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6">
      <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm uppercase tracking-[0.18em] text-zinc-500">Team</div>
            <h2 className="font-inter-tight mt-2 text-3xl font-semibold text-zinc-900">Members and roles</h2>
          </div>
          <div className="rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-500">
            {members.length} members
          </div>
        </div>

        <form onSubmit={handleInvite} className="mt-6 grid gap-4 rounded-lg bg-zinc-800 p-5 text-zinc-200 lg:grid-cols-[1.2fr_220px_180px] lg:items-end">
          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Invite by email</span>
            <input
              value={inviteEmail}
              onChange={(event) => setInviteEmail(event.target.value)}
              className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400"
              placeholder="teammate@company.com"
            />
          </label>

          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Role</span>
            <select
              value={inviteRole}
              onChange={(event) =>
                setInviteRole(event.target.value as "owner" | "admin" | "support_agent")
              }
              className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 focus:border-zinc-400"
            >
              <option value="support_agent">Support Agent</option>
              <option value="admin">Admin</option>
              <option value="owner">Owner</option>
            </select>
          </label>

          <button disabled={isPending} className="btn bg-white text-zinc-900 shadow-sm hover:bg-zinc-100">
            {isPending ? "Inviting..." : "Invite Member"}
          </button>
        </form>

        <div className="mt-6 grid gap-4">
          {members.map((member) => (
            <div key={member.id} className="rounded-lg border border-zinc-200 bg-white p-5">
              <div className="grid gap-4 lg:grid-cols-[1.2fr_180px_180px] lg:items-center">
                <div>
                  <div className="font-inter-tight text-lg font-semibold text-zinc-900">
                    {member.user.firstName} {member.user.lastName}
                  </div>
                  <div className="mt-1 text-sm text-zinc-500">{member.user.email}</div>
                </div>

                <label className="grid gap-2 text-sm">
                  <span className="text-zinc-500">Role</span>
                  <select
                    defaultValue={member.role}
                    disabled={isPending}
                    onChange={(event) =>
                      mutateMember(member.id, {
                        role: event.target.value as "owner" | "admin" | "support_agent",
                      })
                    }
                    className="sf-input"
                  >
                    <option value="owner">Owner</option>
                    <option value="admin">Admin</option>
                    <option value="support_agent">Support Agent</option>
                  </select>
                </label>

                <label className="grid gap-2 text-sm">
                  <span className="text-zinc-500">Status</span>
                  <select
                    defaultValue={member.status}
                    disabled={isPending}
                    onChange={(event) =>
                      mutateMember(member.id, {
                        status: event.target.value as "active" | "invited" | "disabled",
                      })
                    }
                    className="sf-input"
                  >
                    <option value="active">Active</option>
                    <option value="invited">Invited</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
      {success ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <div>{success}</div>
          {inviteUrl ? (
            <Link href={inviteUrl} className="mt-2 inline-block underline">
              Open invite acceptance link
            </Link>
          ) : null}
          {invitePreviewFilePath ? (
            <div className="mt-2 text-emerald-800">Preview saved to {invitePreviewFilePath}</div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
