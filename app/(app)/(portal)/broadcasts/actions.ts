"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import config from "@payload-config";
import { getPayload } from "payload";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import { generateNewsletterEmailHtml } from "../../../components/newsletter-email-template";
import { getGatewayConfig, verifySessionToken } from "../../../lib/gateway";
import { LOGO_BASE64 } from "../../../logo-base64";

export interface SendEmailInput {
  contentType: "newsletter" | "blog";
  itemId: string;
  subject: string;
  excerpt: string;
  testEmail?: string;
}

export interface SendEmailResult {
  ok: boolean;
  message: string;
}

async function assertAuthorized(): Promise<string | null> {
  const gateway = getGatewayConfig();
  if (!gateway.enabled) return null;

  const cookieStore = await cookies();
  const token = cookieStore.get(gateway.cookieName)?.value;
  const valid = await verifySessionToken(token, gateway.signingSecret);
  if (!valid) {
    return "Your session expired. Sign in again to send emails.";
  }
  return null;
}

async function loadContentItem(
  contentType: "newsletter" | "blog",
  itemId: string,
) {
  const payload = await getPayload({ config });

  if (contentType === "newsletter") {
    const doc = await payload.findByID({
      collection: "newsletters",
      id: itemId,
      draft: true,
    });
    const tldr = Array.isArray(doc.tldr)
      ? doc.tldr.map((entry) => entry.point).filter(Boolean)
      : undefined;

    return {
      payload,
      id: doc.id,
      title: doc.title || "Untitled draft",
      slug: doc.slug || "",
      issueNumber: doc.issueNumber,
      tldr,
      actionableNextStep: doc.actionableNextStep ?? undefined,
    };
  }

  const doc = await payload.findByID({
    collection: "posts",
    id: itemId,
    draft: true,
  });

  return {
    payload,
    id: doc.id,
    title: doc.title || "Untitled draft",
    slug: doc.slug || "",
    issueNumber: undefined,
    tldr: undefined,
    actionableNextStep: undefined,
  };
}

export async function sendTestEmail(
  input: SendEmailInput,
): Promise<SendEmailResult> {
  const authError = await assertAuthorized();
  if (authError) return { ok: false, message: authError };

  const recipient = input.testEmail?.trim() ?? "";
  if (!recipient || !recipient.includes("@")) {
    return { ok: false, message: "Enter a valid test recipient email." };
  }

  const subject = input.subject.trim();
  const excerpt = input.excerpt.trim();
  if (!subject || !excerpt) {
    return { ok: false, message: "Subject and email teaser are required." };
  }

  try {
    const item = await loadContentItem(input.contentType, input.itemId);
    if (!item.slug) {
      return {
        ok: false,
        message: "This item needs a slug in Payload before sending a test.",
      };
    }
    const html = generateNewsletterEmailHtml({
      contentType: input.contentType,
      issueNumber: item.issueNumber,
      title: item.title,
      slug: item.slug,
      emailExcerpt: excerpt,
      tldr: item.tldr,
      actionableNextStep: item.actionableNextStep,
    });

    const fromAddress =
      process.env.EMAIL_FROM_ADDRESS?.trim() || "hello@soundgoose.com";
    const testSubject = `[TEST] ${subject}`;

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    if (resendApiKey) {
      const resend = new Resend(resendApiKey);
      const { error } = await resend.emails.send({
        from: `Sound Goose <${fromAddress}>`,
        to: recipient,
        subject: testSubject,
        html,
      });

      if (error) {
        return { ok: false, message: error.message };
      }

      return {
        ok: true,
        message: `Test email sent to ${recipient} via Resend.`,
      };
    }

    const user = (process.env.PURELYMAIL_USER || process.env.SMTP_USER)?.trim();
    const pass = (
      process.env.PURELYMAIL_PASSWORD || process.env.SMTP_PASS
    )?.trim();

    if (user && pass) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST?.trim() || "smtp.purelymail.com",
        port: Number(process.env.SMTP_PORT || 465),
        secure: true,
        auth: { user, pass },
      });

      await transporter.sendMail({
        from: `"Sound Goose" <${fromAddress}>`,
        to: recipient,
        subject: testSubject,
        html,
        attachments: [
          {
            filename: "logo.png",
            content: Buffer.from(LOGO_BASE64, "base64"),
            cid: "soundgoose-logo",
          },
        ],
      });

      return {
        ok: true,
        message: `Test email sent to ${recipient} via SMTP.`,
      };
    }

    return {
      ok: false,
      message:
        "No mail provider configured. Set RESEND_API_KEY or SMTP credentials.",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Failed to send test email.",
    };
  }
}

export async function sendBroadcastEmail(
  input: SendEmailInput,
): Promise<SendEmailResult> {
  const authError = await assertAuthorized();
  if (authError) return { ok: false, message: authError };

  const subject = input.subject.trim();
  const excerpt = input.excerpt.trim();
  if (!subject || !excerpt) {
    return { ok: false, message: "Subject and email teaser are required." };
  }

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const resendAudienceId = process.env.RESEND_AUDIENCE_ID?.trim();

  if (!resendApiKey) {
    return {
      ok: false,
      message: "RESEND_API_KEY is not set. Configure Resend to send broadcasts.",
    };
  }

  if (!resendAudienceId) {
    return {
      ok: false,
      message:
        "RESEND_AUDIENCE_ID is not set. Add your Resend audience ID to send broadcasts.",
    };
  }

  try {
    const item = await loadContentItem(input.contentType, input.itemId);
    if (!item.slug) {
      return {
        ok: false,
        message: "This item needs a slug in Payload before broadcasting.",
      };
    }
    const html = generateNewsletterEmailHtml({
      contentType: input.contentType,
      issueNumber: item.issueNumber,
      title: item.title,
      slug: item.slug,
      emailExcerpt: excerpt,
      tldr: item.tldr,
      actionableNextStep: item.actionableNextStep,
    });

    const fromAddress =
      process.env.EMAIL_FROM_ADDRESS?.trim() || "hello@soundgoose.com";
    const resend = new Resend(resendApiKey);

    const created = await resend.broadcasts.create({
      audienceId: resendAudienceId,
      from: `Sound Goose <${fromAddress}>`,
      subject,
      html,
    });

    if (created.error || !created.data?.id) {
      return {
        ok: false,
        message: created.error?.message || "Resend failed to create broadcast.",
      };
    }

    const sent = await resend.broadcasts.send(created.data.id);
    if (sent.error) {
      return {
        ok: false,
        message: sent.error.message,
      };
    }

    if (input.contentType === "newsletter") {
      await item.payload.update({
        collection: "newsletters",
        id: item.id,
        data: {
          broadcastStatus: "sent",
          broadcastSentAt: new Date().toISOString(),
          broadcastResendId: created.data.id,
        },
      });
    }

    revalidatePath("/");
    revalidatePath("/broadcasts");

    return {
      ok: true,
      message: `Broadcast queued in Resend (${created.data.id}).`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Failed to send broadcast email.",
    };
  }
}
