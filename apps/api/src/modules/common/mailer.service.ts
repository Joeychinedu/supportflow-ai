import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import nodemailer from "nodemailer";

type DeliveryResult = {
  delivered: boolean;
  mode: "smtp" | "preview";
  messageId?: string;
  previewFilePath?: string;
};

type MailPayload = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

@Injectable()
export class MailerService {
  constructor(private readonly configService: ConfigService) {}

  private getAppBaseUrl() {
    return (
      this.configService.get<string>("APP_BASE_URL") ??
      this.configService.get<string>("NEXT_PUBLIC_APP_URL") ??
      "http://localhost:3000"
    ).replace(/\/$/, "");
  }

  private getFromAddress() {
    const fromEmail = this.configService.get<string>("MAIL_FROM_EMAIL") ?? "no-reply@supportflow.local";
    const fromName = this.configService.get<string>("MAIL_FROM_NAME") ?? "SupportFlow AI";
    return `"${fromName}" <${fromEmail}>`;
  }

  private createTransport() {
    const host = this.configService.get<string>("SMTP_HOST");
    const port = Number(this.configService.get<string>("SMTP_PORT") ?? "587");
    const user = this.configService.get<string>("SMTP_USER");
    const pass = this.configService.get<string>("SMTP_PASS");
    const secure = this.configService.get<string>("SMTP_SECURE") === "true" || port === 465;

    if (!host || !port) {
      return null;
    }

    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: user && pass ? { user, pass } : undefined,
    });
  }

  private async savePreview(payload: MailPayload) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const safeSubject = payload.subject.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const directory = join(process.cwd(), "tmp", "email-previews");
    const filePath = join(directory, `${timestamp}-${safeSubject || "message"}.html`);

    await mkdir(directory, { recursive: true });
    await writeFile(
      filePath,
      [
        "<!doctype html>",
        "<html><body style=\"font-family: Inter, Arial, sans-serif; padding: 24px; color: #18181b;\">",
        `<p style="font-size:12px;color:#71717a;">To: ${payload.to}</p>`,
        `<p style="font-size:12px;color:#71717a;">Subject: ${payload.subject}</p>`,
        "<hr style=\"border:none;border-top:1px solid #e4e4e7;margin:16px 0;\"/>",
        payload.html,
        "<hr style=\"border:none;border-top:1px solid #e4e4e7;margin:16px 0;\"/>",
        `<pre style="white-space:pre-wrap;font-size:12px;color:#3f3f46;">${payload.text}</pre>`,
        "</body></html>",
      ].join(""),
      "utf8",
    );

    return filePath;
  }

  async sendMail(payload: MailPayload): Promise<DeliveryResult> {
    const transport = this.createTransport();

    if (!transport) {
      return {
        delivered: false,
        mode: "preview",
        previewFilePath: await this.savePreview(payload),
      };
    }

    const info = await transport.sendMail({
      from: this.getFromAddress(),
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    });

    return {
      delivered: true,
      mode: "smtp",
      messageId: info.messageId,
    };
  }

  async sendPasswordResetEmail(email: string, resetToken: string) {
    const resetUrl = `${this.getAppBaseUrl()}/reset-password/${resetToken}`;

    return this.sendMail({
      to: email,
      subject: "Reset your SupportFlow password",
      html: `
        <div style="max-width:560px">
          <h1 style="font-size:24px;margin:0 0 12px;">Reset your SupportFlow access</h1>
          <p style="line-height:1.6;color:#3f3f46;">A request was made to reset your SupportFlow AI password. Use the button below to choose a new password.</p>
          <p style="margin:24px 0;">
            <a href="${resetUrl}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#18181b;color:#fafafa;text-decoration:none;font-weight:600;">Reset password</a>
          </p>
          <p style="line-height:1.6;color:#71717a;">This link expires in 2 hours. If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
      text: `Reset your SupportFlow access.\n\nOpen this link to choose a new password:\n${resetUrl}\n\nThis link expires in 2 hours.`,
    });
  }

  async sendWorkspaceInviteEmail(input: {
    email: string;
    inviteToken: string;
    workspaceName: string;
    role: string;
  }) {
    const inviteUrl = `${this.getAppBaseUrl()}/reset-password/${input.inviteToken}`;

    return this.sendMail({
      to: input.email,
      subject: `You were invited to ${input.workspaceName} on SupportFlow`,
      html: `
        <div style="max-width:560px">
          <h1 style="font-size:24px;margin:0 0 12px;">Join ${input.workspaceName}</h1>
          <p style="line-height:1.6;color:#3f3f46;">You were invited to SupportFlow AI as a <strong>${input.role.replace("_", " ")}</strong>. Set your password to activate your access.</p>
          <p style="margin:24px 0;">
            <a href="${inviteUrl}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#18181b;color:#fafafa;text-decoration:none;font-weight:600;">Accept invite</a>
          </p>
          <p style="line-height:1.6;color:#71717a;">This invite link expires in 48 hours.</p>
        </div>
      `,
      text: `You were invited to ${input.workspaceName} on SupportFlow AI as a ${input.role.replace("_", " ")}.\n\nAccept your invite here:\n${inviteUrl}\n\nThis link expires in 48 hours.`,
    });
  }
}
