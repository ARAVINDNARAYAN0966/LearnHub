"use client";

import { useState } from "react";
import Link from "next/link";

const CATEGORIES = [
  { id: "general", label: "General Feedback", icon: "💬" },
  { id: "bug", label: "Bug Report", icon: "🐛" },
  { id: "feature", label: "Feature Request", icon: "💡" },
  { id: "ui_ux", label: "UI / UX Improvement", icon: "🎨" },
  { id: "performance", label: "Performance Issue", icon: "⚡" },
];

export default function FeedbackFacilityView({ isAuthenticated, initialHistory = [] }) {
  const [history, setHistory] = useState(initialHistory);
  const [category, setCategory] = useState("general");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;

    if (!isAuthenticated) {
      setError("Please log in to submit platform feedback.");
      return;
    }

    if (title.trim().length < 3 || title.trim().length > 150) {
      setError("Title must be between 3 and 150 characters.");
      return;
    }

    if (message.trim().length < 10 || message.trim().length > 3000) {
      setError("Message must be between 10 and 3,000 characters.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          rating,
          title: title.trim(),
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit feedback.");
      }

      setSuccess(data.message || "Thank you! Your feedback has been received.");
      setTitle("");
      setMessage("");
      setRating(5);

      if (data.feedback) {
        setHistory((prev) => [data.feedback, ...prev]);
      }
    } catch (err) {
      setError(err.message || "An error occurred while submitting feedback.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function getStatusBadge(status) {
    const statusClass = `feedback-status-pill feedback-status-${status || "submitted"}`;
    switch (status) {
      case "resolved":
        return <span className={statusClass}>Resolved ✓</span>;
      case "under_review":
        return <span className={statusClass}>Under Review ⏳</span>;
      case "rejected":
        return <span className={statusClass}>Rejected ✕</span>;
      default:
        return <span className={statusClass}>Submitted ✉</span>;
    }
  }

  function getCategoryLabel(catId) {
    const item = CATEGORIES.find((c) => c.id === catId);
    return item ? `${item.icon} ${item.label}` : catId;
  }

  return (
    <div className="feedback-facility">
      {/* ── Intro Header ────────────────────────────────────────── */}
      <section className="feedback-intro">
        <span className="eyebrow">YOUR VOICE MATTERS</span>
        <h1>Platform Feedback & Suggestions</h1>
        <p>
          Help us shape LearnHub. Report bugs, propose new features, or share your thoughts to improve the learning experience for everyone.
        </p>
      </section>

      {/* ── Feedback Form Card ──────────────────────────────────── */}
      <section className="feedback-card">
        <h2 className="feedback-card-title">
          <span>✍</span> Submit Feedback
        </h2>

        {success && (
          <div className="feedback-alert feedback-alert-success">
            <span>✓ {success}</span>
            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss alert"
              style={{ background: "none", border: "none", cursor: "pointer", fontWeight: "bold" }}
            >
              ✕
            </button>
          </div>
        )}

        {error && (
          <div className="feedback-alert feedback-alert-error">
            <span>⚠️ {error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss alert"
              style={{ background: "none", border: "none", cursor: "pointer", fontWeight: "bold" }}
            >
              ✕
            </button>
          </div>
        )}

        {!isAuthenticated ? (
          <div className="feedback-auth-box">
            <span style={{ fontSize: "28px", display: "block", marginBottom: "8px" }}>🔒</span>
            <h3 style={{ fontSize: "16px", fontWeight: "750", color: "var(--ink)", margin: "0 0 4px" }}>
              Please sign in to share feedback
            </h3>
            <p style={{ fontSize: "12px", color: "var(--muted)", margin: "0 0 16px" }}>
              Signing in connects your feedback with your account so our engineering team can follow up and update your ticket status.
            </p>
            <Link href="/login" className="button button-small button-primary">
              Log In to LearnHub <span aria-hidden="true">↗</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="feedback-form">
            {/* Category Selector */}
            <div>
              <label className="feedback-label">Feedback Category</label>
              <div className="feedback-category-grid">
                {CATEGORIES.map((cat) => {
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`feedback-category-btn${isSelected ? " is-selected" : ""}`}
                    >
                      <span className="feedback-category-icon">{cat.icon}</span>
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Platform Rating */}
            <div>
              <label className="feedback-label">
                Overall Experience Rating ({rating} of 5 stars)
              </label>
              <div className="feedback-stars-row" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = (hoverRating || rating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className={`feedback-star-btn ${isFilled ? "feedback-star-filled" : "feedback-star-empty"}`}
                      aria-label={`${star} Star${star > 1 ? "s" : ""}`}
                    >
                      ★
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Feedback Title */}
            <div className="feedback-input-box">
              <div className="feedback-input-meta">
                <label className="feedback-label" htmlFor="title" style={{ margin: 0 }}>
                  Subject / Summary <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <span className="feedback-char-count">{title.length}/150</span>
              </div>
              <input
                id="title"
                type="text"
                required
                minLength={3}
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Brief summary of your feedback or issue..."
                className="feedback-text-input"
              />
            </div>

            {/* Feedback Message */}
            <div className="feedback-input-box">
              <div className="feedback-input-meta">
                <label className="feedback-label" htmlFor="message" style={{ margin: 0 }}>
                  Detailed Explanation <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <span className="feedback-char-count">{message.length}/3000</span>
              </div>
              <textarea
                id="message"
                rows={5}
                required
                minLength={10}
                maxLength={3000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Please describe what you experienced, what could be improved, or steps to reproduce the bug..."
                className="feedback-textarea-input"
              />
            </div>

            <div className="feedback-actions-row">
              <p style={{ fontSize: "12px", color: "var(--muted)", margin: 0 }}>
                Your feedback will be reviewed by LearnHub administrators.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="button button-small button-primary"
              >
                {isSubmitting ? "Submitting..." : "Send Feedback ↗"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* ── User Feedback History ───────────────────────────────── */}
      {isAuthenticated && (
        <section className="feedback-history-card">
          <div className="feedback-history-top">
            <div>
              <h2>📋 Your Submission History</h2>
              <p style={{ fontSize: "12px", color: "var(--muted)", margin: "3px 0 0" }}>
                Track status and view administrator responses to your suggestions.
              </p>
            </div>
            <span className="feedback-count-pill">
              {history.length} {history.length === 1 ? "ticket" : "tickets"}
            </span>
          </div>

          {history.length === 0 ? (
            <div className="feedback-auth-box">
              <p style={{ fontSize: "12px", color: "var(--muted)", margin: 0 }}>
                You haven&apos;t submitted any feedback yet. Your past suggestions and status updates will appear here.
              </p>
            </div>
          ) : (
            <div className="feedback-items-stack">
              {history.map((item) => (
                <article key={item.id} className="feedback-ticket-entry">
                  <div className="feedback-ticket-top">
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: "600",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          background: "var(--surface)",
                          border: "1px solid var(--line)",
                          color: "var(--ink-light)",
                        }}
                      >
                        {getCategoryLabel(item.category)}
                      </span>
                      <span style={{ color: "#f59e0b", fontWeight: "750", fontSize: "12px" }}>
                        {"★".repeat(item.rating)}{"☆".repeat(5 - item.rating)}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                        {new Intl.DateTimeFormat("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(item.createdAt))}
                      </span>
                      {getStatusBadge(item.status)}
                    </div>
                  </div>

                  <h3 className="feedback-ticket-title">{item.title}</h3>
                  <p className="feedback-ticket-msg">{item.message}</p>

                  {item.adminResponse && (
                    <div className="feedback-admin-reply">
                      <div className="feedback-admin-reply-head">
                        <span>🛡️ Administrator Response:</span>
                        {item.respondedAt && (
                          <span style={{ fontSize: "10px", fontWeight: "500", opacity: 0.85 }}>
                            {new Intl.DateTimeFormat("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }).format(new Date(item.respondedAt))}
                          </span>
                        )}
                      </div>
                      <p className="feedback-admin-reply-msg">{item.adminResponse}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
