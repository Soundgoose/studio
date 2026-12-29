"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { sendBroadcastEmail, sendTestEmail } from "./actions";

export interface SendableItem {
  id: string;
  contentType: "newsletter" | "blog";
  title: string;
  slug: string;
  issueNumber?: number;
  subject: string;
  excerpt: string;
  statusLabel: string;
  statusTone: "approved" | "review" | "neutral";
  editHref: string;
}

interface EmailSenderProps {
  newsletters: SendableItem[];
  blogs: SendableItem[];
  canTestSend: boolean;
  canBroadcast: boolean;
  fromAddress: string;
}

export function EmailSender({
  newsletters,
  blogs,
  canTestSend,
  canBroadcast,
  fromAddress,
}: EmailSenderProps) {
  const defaultType: "newsletter" | "blog" =
    newsletters.length > 0 ? "newsletter" : "blog";
  const [contentType, setContentType] = useState<"newsletter" | "blog">(
    defaultType,
  );

  const items = contentType === "newsletter" ? newsletters : blogs;
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "");

  const selected =
    items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  const [subject, setSubject] = useState<string>(selected?.subject ?? "");
  const [excerpt, setExcerpt] = useState<string>(selected?.excerpt ?? "");
  const [testEmail, setTestEmail] = useState<string>("");
  const [confirming, setConfirming] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [isTestPending, startTestTransition] = useTransition();
  const [isBroadcastPending, startBroadcastTransition] = useTransition();

  const applyItem = (nextItem: SendableItem | null) => {
    setSelectedId(nextItem?.id ?? "");
    setSubject(nextItem?.subject ?? "");
    setExcerpt(nextItem?.excerpt ?? "");
    setConfirming(false);
    setFeedback(null);
  };

  const handleTypeChange = (nextType: "newsletter" | "blog") => {
    setContentType(nextType);
    const list = nextType === "newsletter" ? newsletters : blogs;
    applyItem(list[0] ?? null);
  };

  const handleSelectChange = (id: string) => {
    const nextItem = items.find((item) => item.id === id) ?? null;
    applyItem(nextItem);
  };

  const handleTestSend = () => {
    if (!selected) return;
    setFeedback(null);
    startTestTransition(async () => {
      const result = await sendTestEmail({
        contentType,
        itemId: selected.id,
        subject,
        excerpt,
        testEmail,
      });
      setFeedback({ ok: result.ok, text: result.message });
    });
  };

  const handleBroadcastSend = () => {
    if (!selected) return;
    setFeedback(null);
    startBroadcastTransition(async () => {
      const result = await sendBroadcastEmail({
        contentType,
        itemId: selected.id,
        subject,
        excerpt,
      });
      setConfirming(false);
      setFeedback({ ok: result.ok, text: result.message });
    });
  };

  return (
    <section className="sg-card sg-sender-card" aria-label="Send email">
      <div className="sg-sender-top">
        <div>
          <h2 className="sg-card-title">Send a newsletter or blog</h2>
          <p className="sg-card-body">
            From <code className="sg-code">{fromAddress}</code>
          </p>
        </div>

        <div className="sg-segmented" role="tablist" aria-label="Content type">
          <button
            type="button"
            role="tab"
            aria-selected={contentType === "newsletter"}
            className={`sg-chip ${
              contentType === "newsletter" ? "sg-chip-active" : ""
            }`}
            onClick={() => handleTypeChange("newsletter")}
          >
            Newsletters ({newsletters.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={contentType === "blog"}
            className={`sg-chip ${contentType === "blog" ? "sg-chip-active" : ""}`}
            onClick={() => handleTypeChange("blog")}
          >
            Blogs ({blogs.length})
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="sg-empty">
          <h3 className="sg-empty-title">
            No {contentType === "newsletter" ? "newsletters" : "blogs"} found
          </h3>
          <p className="sg-empty-body">
            Create one in Payload UI, then come back here to send it.
          </p>
          <Link
            href={
              contentType === "newsletter"
                ? "/admin/collections/newsletters/create"
                : "/admin/collections/posts/create"
            }
            className="sg-btn sg-btn-primary"
          >
            {contentType === "newsletter" ? "New newsletter" : "New blog"}
          </Link>
        </div>
      ) : (
        <div className="sg-sender-body">
          <div className="sg-field">
            <div className="sg-field-head">
              <label htmlFor="email-item-select" className="sg-label">
                Select {contentType === "newsletter" ? "issue" : "post"}
              </label>
              {selected && (
                <div className="sg-field-meta">
                  <span className={`sg-badge sg-badge-${selected.statusTone}`}>
                    {selected.statusLabel}
                  </span>
                  <Link href={selected.editHref} className="sg-card-link">
                    Edit in Payload
                  </Link>
                </div>
              )}
            </div>
            <select
              id="email-item-select"
              className="sg-input"
              value={selected?.id ?? ""}
              onChange={(e) => handleSelectChange(e.target.value)}
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.contentType === "newsletter" && item.issueNumber
                    ? `#${item.issueNumber} — ${item.title}`
                    : item.title}{" "}
                  ({item.statusLabel})
                </option>
              ))}
            </select>
          </div>

          <div className="sg-field">
            <label htmlFor="email-subject" className="sg-label">
              Email subject
            </label>
            <input
              id="email-subject"
              type="text"
              className="sg-input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject line"
            />
          </div>

          <div className="sg-field">
            <label htmlFor="email-excerpt" className="sg-label">
              Email teaser
            </label>
            <textarea
              id="email-excerpt"
              className="sg-input sg-textarea"
              rows={4}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short teaser sent before the Read Full Post link"
            />
          </div>

          <div className="sg-sender-actions-grid">
            <div className="sg-action-panel">
              <div className="sg-action-panel-title">1. Send test email</div>
              <p className="sg-action-panel-desc">
                Preview the formatted email in your inbox first.
              </p>
              <div className="sg-inline-form">
                <input
                  type="email"
                  className="sg-input"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="you@soundgoose.com"
                  aria-label="Test recipient email"
                  disabled={!canTestSend || isTestPending}
                />
                <button
                  type="button"
                  className="sg-btn sg-btn-secondary sg-nowrap"
                  onClick={handleTestSend}
                  disabled={
                    !canTestSend ||
                    isTestPending ||
                    !testEmail.trim() ||
                    !subject.trim() ||
                    !excerpt.trim()
                  }
                >
                  {isTestPending ? "Sending..." : "Send test"}
                </button>
              </div>
              {!canTestSend && (
                <p className="sg-hint">
                  Configure Resend or SMTP below to enable test sends.
                </p>
              )}
            </div>

            <div className="sg-action-panel">
              <div className="sg-action-panel-title">2. Send to audience</div>
              <p className="sg-action-panel-desc">
                Queues a Resend broadcast to your configured audience.
              </p>
              {!confirming ? (
                <button
                  type="button"
                  className="sg-btn sg-btn-primary"
                  onClick={() => setConfirming(true)}
                  disabled={
                    !canBroadcast || !subject.trim() || !excerpt.trim()
                  }
                >
                  Send broadcast
                </button>
              ) : (
                <div className="sg-confirm-row">
                  <button
                    type="button"
                    className="sg-btn sg-btn-primary"
                    onClick={handleBroadcastSend}
                    disabled={isBroadcastPending}
                  >
                    {isBroadcastPending ? "Sending..." : "Confirm send"}
                  </button>
                  <button
                    type="button"
                    className="sg-btn sg-btn-secondary"
                    onClick={() => setConfirming(false)}
                    disabled={isBroadcastPending}
                  >
                    Cancel
                  </button>
                </div>
              )}
              {!canBroadcast && (
                <p className="sg-hint">
                  Requires both <code className="sg-code">RESEND_API_KEY</code>{" "}
                  and <code className="sg-code">RESEND_AUDIENCE_ID</code>.
                </p>
              )}
            </div>
          </div>

          {feedback && (
            <p
              role={feedback.ok ? "status" : "alert"}
              className={`sg-feedback ${
                feedback.ok ? "sg-feedback-ok" : "sg-feedback-error"
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
