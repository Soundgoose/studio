export interface EmailEnvStatus {
  resendApiKey: boolean;
  resendAudienceId: boolean;
  smtpConfigured: boolean;
  smtpHost: string;
  fromAddress: string;
  customBroadcastSecret: boolean;
  canTestSend: boolean;
  canBroadcast: boolean;
  providerLabel: string;
}

export function getEmailEnvStatus(): EmailEnvStatus {
  const resendApiKey = Boolean(process.env.RESEND_API_KEY?.trim());
  const resendAudienceId = Boolean(process.env.RESEND_AUDIENCE_ID?.trim());
  const smtpUser = Boolean(
    (process.env.PURELYMAIL_USER || process.env.SMTP_USER)?.trim(),
  );
  const smtpPass = Boolean(
    (process.env.PURELYMAIL_PASSWORD || process.env.SMTP_PASS)?.trim(),
  );
  const smtpConfigured = smtpUser && smtpPass;
  const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.purelymail.com";
  const fromAddress =
    process.env.EMAIL_FROM_ADDRESS?.trim() || "hello@soundgoose.com";
  const customBroadcastSecret = Boolean(
    process.env.NEWSLETTER_BROADCAST_SECRET?.trim(),
  );

  const canTestSend = resendApiKey || smtpConfigured;
  const canBroadcast = resendApiKey && resendAudienceId;

  const providerLabel = canBroadcast
    ? "Resend ready"
    : resendApiKey
      ? "Missing audience ID"
      : smtpConfigured
        ? "SMTP test only"
        : "Not configured";

  return {
    resendApiKey,
    resendAudienceId,
    smtpConfigured,
    smtpHost,
    fromAddress,
    customBroadcastSecret,
    canTestSend,
    canBroadcast,
    providerLabel,
  };
}
