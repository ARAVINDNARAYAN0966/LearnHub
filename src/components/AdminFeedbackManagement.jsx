"use client";

import React, { useCallback, useEffect, useState } from "react";

const CATEGORIES = [
  { id: "all", label: "All Categories", icon: "🌐" },
  { id: "general", label: "General Feedback", icon: "💬" },
  { id: "bug", label: "Bug Report", icon: "🐛" },
  { id: "feature", label: "Feature Request", icon: "💡" },
  { id: "ui_ux", label: "UI / UX Improvement", icon: "🎨" },
  { id: "performance", label: "Performance", icon: "⚡" },
];

const STATUSES = [
  { id: "all", label: "All Statuses" },
  { id: "submitted", label: "Submitted" },
  { id: "under_review", label: "Under Review" },
  { id: "resolved", label: "Resolved" },
  { id: "rejected", label: "Rejected" },
];

export default function AdminFeedbackManagement() {
  const [feedbackList, setFeedbackList] = useState([]);
  const [stats, setStats] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [alert, setAlert] = useState(null);

  // Per-item response editing state
  const [editingResponses, setEditingResponses] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  const fetchFeedbackData = useCallback(async () => {
    const params = new URLSearchParams();
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search.trim()) params.set("search", search.trim());

    const url = `/api/admin/feedback?${params.toString()}`;
    const res = await fetch(url, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to load platform feedback.");
    }
    return data;
  }, [categoryFilter, statusFilter, search]);

  const loadData = useCallback(() => {
    setIsLoading(true);
    setError("");
    fetchFeedbackData()
      .then((data) => {
        setFeedbackList(data.feedback || []);
        if (data.stats) setStats(data.stats);
      })
      .catch((err) => setError(err.message || "Failed to load feedback."))
      .finally(() => setIsLoading(false));
  }, [fetchFeedbackData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function handleStatusChange(feedbackId, newStatus) {
    if (updatingId) return;
    setUpdatingId(feedbackId);
    setAlert(null);

    try {
      const res = await fetch(`/api/admin/feedback/${feedbackId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAlert({ type: "error", message: data.error || "Failed to update status." });
        return;
      }

      setFeedbackList((prev) =>
        prev.map((item) =>
          item.id === feedbackId ? { ...item, status: newStatus } : item
        )
      );
      setAlert({ type: "success", message: `Status updated to "${newStatus}".` });
    } catch {
      setAlert({ type: "error", message: "Network error updating status." });
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleSaveResponse(feedbackId) {
    if (updatingId) return;
    const responseText = editingResponses[feedbackId] ?? "";
    setUpdatingId(feedbackId);
    setAlert(null);

    try {
      const res = await fetch(`/api/admin/feedback/${feedbackId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminResponse: responseText }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAlert({ type: "error", message: data.error || "Failed to save response." });
        return;
      }

      setFeedbackList((prev) =>
        prev.map((item) =>
          item.id === feedbackId
            ? {
                ...item,
                adminResponse: responseText,
                respondedAt: new Date().toISOString(),
              }
            : item
        )
      );
      setAlert({ type: "success", message: "Response saved and recorded." });
    } catch {
      setAlert({ type: "error", message: "Network error saving admin response." });
    } finally {
      setUpdatingId(null);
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
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* ── Summary Statistics Cards ────────────────────────────── */}
      {stats && (
        <div className="admin-feedback-stats-grid">
          <div className="profile-stat-box">
            <span className="profile-stat-label">Total Submissions</span>
            <div className="profile-stat-num">{stats.totalCount}</div>
            <p className="profile-stat-desc">Platform-wide feedback</p>
          </div>

          <div className="profile-stat-box">
            <span className="profile-stat-label">Average Rating</span>
            <div className="profile-stat-num" style={{ color: "#d97706", display: "flex", alignItems: "center", gap: "4px" }}>
              <span>{stats.averageRating}</span>
              <span style={{ fontSize: "20px" }}>★</span>
            </div>
            <p className="profile-stat-desc">Out of 5.0 stars</p>
          </div>

          <div className="profile-stat-box">
            <span className="profile-stat-label">Pending Review</span>
            <div className="profile-stat-num" style={{ color: "var(--purple)" }}>
              {(stats.byStatus?.submitted || 0) + (stats.byStatus?.under_review || 0)}
            </div>
            <p className="profile-stat-desc">
              {stats.byStatus?.submitted || 0} new, {stats.byStatus?.under_review || 0} in review
            </p>
          </div>

          <div className="profile-stat-box">
            <span className="profile-stat-label">Resolved</span>
            <div className="profile-stat-num" style={{ color: "#059669" }}>
              {stats.byStatus?.resolved || 0}
            </div>
            <p className="profile-stat-desc">Closed & resolved tickets</p>
          </div>
        </div>
      )}

      {/* ── Toolbar & Filters ─────────────────────────────────────── */}
      <div className="admin-feedback-toolbar">
        <div className="admin-feedback-filters-row">
          {/* Search bar */}
          <div className="admin-feedback-search">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, message, user name, or email..."
            />
            <span style={{ position: "absolute", left: "12px", top: "10px", color: "var(--muted)", pointerEvents: "none", fontSize: "14px" }}>
              ⌕
            </span>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-feedback-select"
            aria-label="Filter by status"
          >
            {STATUSES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="admin-feedback-select"
            aria-label="Filter by category"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.label}
              </option>
            ))}
          </select>

          {(search || categoryFilter !== "all" || statusFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategoryFilter("all");
                setStatusFilter("all");
              }}
              className="button button-small button-secondary"
              style={{ minHeight: "36px", padding: "0 14px", fontSize: "11px" }}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ── Global Alert Banner ─────────────────────────────────── */}
      {alert && (
        <div
          className={`feedback-alert ${alert.type === "success" ? "feedback-alert-success" : "feedback-alert-error"}`}
          style={{ marginBottom: 0 }}
        >
          <span>{alert.type === "success" ? "✓" : "⚠️"} {alert.message}</span>
          <button
            type="button"
            onClick={() => setAlert(null)}
            style={{ background: "none", border: "none", cursor: "pointer", fontWeight: "bold" }}
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Feedback Items List ─────────────────────────────────── */}
      {isLoading ? (
        <div className="feedback-auth-box">
          <p style={{ margin: 0, color: "var(--muted)" }}>Loading feedback tickets...</p>
        </div>
      ) : error ? (
        <div className="feedback-alert feedback-alert-error">
          <span>{error}</span>
        </div>
      ) : feedbackList.length === 0 ? (
        <div className="feedback-auth-box">
          <p style={{ margin: 0, color: "var(--muted)" }}>No feedback tickets match the selected criteria.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {feedbackList.map((item) => {
            const currentResponse =
              editingResponses[item.id] !== undefined
                ? editingResponses[item.id]
                : item.adminResponse || "";

            return (
              <article key={item.id} className="admin-feedback-card">
                {/* Header: User, Category, Rating, Date */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", borderBottom: "1px solid var(--line)", paddingBottom: "14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        background: "var(--surface-subtle)",
                        border: "1px solid var(--line)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "13px",
                        fontWeight: "750",
                        color: "var(--purple-dark)",
                        flexShrink: 0,
                      }}
                    >
                      {item.user?.name ? item.user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <strong style={{ fontSize: "13px", fontWeight: "750", color: "var(--ink)" }}>
                          {item.user?.name || "Anonymous User"}
                        </strong>
                        <span className={`profile-role-badge badge-role-${item.user?.role || "student"}`} style={{ position: "static", fontSize: "9px", padding: "1px 6px" }}>
                          {item.user?.role || "user"}
                        </span>
                      </div>
                      <div style={{ fontSize: "11px", color: "var(--muted)", wordBreak: "break-all" }}>
                        {item.user?.email || "No email available"}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: "600",
                        padding: "2px 8px",
                        borderRadius: "4px",
                        background: "var(--surface-subtle)",
                        border: "1px solid var(--line)",
                        color: "var(--ink-light)",
                      }}
                    >
                      {getCategoryLabel(item.category)}
                    </span>
                    <span style={{ color: "#f59e0b", fontWeight: "750", fontSize: "12px" }}>
                      {"★".repeat(item.rating)}{"☆".repeat(5 - item.rating)}
                    </span>
                    <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                      {new Intl.DateTimeFormat("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(item.createdAt))}
                    </span>
                  </div>
                </div>

                {/* Content: Title & Message */}
                <div>
                  <h3 style={{ fontSize: "15px", fontWeight: "750", color: "var(--ink)", margin: "0 0 6px", wordBreak: "break-word" }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: "13px", color: "var(--ink-light)", lineHeight: 1.6, margin: 0, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                    {item.message}
                  </p>
                </div>

                {/* Status & Action Controls */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", borderTop: "1px solid var(--line)", paddingTop: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "600", color: "var(--muted)" }}>Status:</span>
                    {getStatusBadge(item.status)}
                    <select
                      value={item.status}
                      disabled={updatingId === item.id}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                      aria-label="Change status"
                      className="admin-feedback-select"
                      style={{ fontSize: "11px", padding: "4px 8px" }}
                    >
                      <option value="submitted">Mark Submitted</option>
                      <option value="under_review">Mark Under Review</option>
                      <option value="resolved">Mark Resolved</option>
                      <option value="rejected">Mark Rejected</option>
                    </select>
                  </div>
                </div>

                {/* Admin Response Section */}
                <div style={{ background: "var(--surface-subtle)", border: "1px solid var(--line)", borderRadius: "8px", padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <label style={{ fontSize: "12px", fontWeight: "750", color: "var(--ink)", display: "flex", alignItems: "center", gap: "6px", margin: 0 }} htmlFor={`response-${item.id}`}>
                      <span>🛡️</span> Official Admin Response
                    </label>
                    {item.respondedAt && (
                      <span style={{ fontSize: "10px", color: "var(--muted)" }}>
                        Responded {new Intl.DateTimeFormat("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }).format(new Date(item.respondedAt))}
                      </span>
                    )}
                  </div>

                  <textarea
                    id={`response-${item.id}`}
                    rows={3}
                    maxLength={2000}
                    value={currentResponse}
                    placeholder="Compose official resolution or note visible to the student/instructor..."
                    onChange={(e) =>
                      setEditingResponses((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    className="feedback-textarea-input"
                    style={{ fontSize: "12px", padding: "10px 12px" }}
                  />

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="feedback-char-count">
                      {currentResponse.length}/2000 chars
                    </span>
                    <button
                      type="button"
                      disabled={updatingId === item.id}
                      onClick={() => handleSaveResponse(item.id)}
                      className="button button-small button-primary"
                      style={{ minHeight: "34px", padding: "0 14px", fontSize: "11px" }}
                    >
                      {updatingId === item.id ? "Saving..." : "Save Response"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
