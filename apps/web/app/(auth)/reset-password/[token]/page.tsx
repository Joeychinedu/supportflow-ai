import { ResetPasswordForm } from "@/src/components/auth/reset-password-form";

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <main>
      <ResetPasswordForm token={token} />
    </main>
  );
}
