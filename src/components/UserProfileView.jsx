"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function UserProfileView({ initialProfile }) {
  const searchParams = useSearchParams();
  const isEditRequested = searchParams?.get("edit") === "true";
  const [editingOverride, setEditingOverride] = useState(null);
  const isEditing =
    editingOverride !== null ? editingOverride : isEditRequested;

  const [profile, setProfile] = useState(initialProfile);

  const [formData, setFormData] = useState({
    name: profile.name || "",
    headline: profile.headline || "",
    bio: profile.bio || "",
    location: profile.location || "",
    website: profile.website || "",
    github: profile.github || "",
    linkedin: profile.linkedin || "",
    avatarUrl: profile.avatarUrl || "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const formattedJoinDate = profile.createdAt
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(profile.createdAt))
    : "N/A";

  const initials = profile.name
    ? profile.name
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0])
        .join("")
        .toUpperCase()
    : "U";

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to update profile.");
      }

      setProfile((prev) => ({
        ...prev,
        ...data.profile,
      }));
      setSuccess("Profile updated successfully!");
      setEditingOverride(false);
      window.dispatchEvent(new Event("learnhub:auth-changed"));
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  }

  function formatPrice(amount) {
    if (typeof amount !== "number" || amount === 0) return "Free";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  return (
    <div className="profile-dashboard">
      {/* ── Profile Header Card ────────────────────────────────────── */}
      <section className="profile-hero-card">
        <div className="profile-hero-main">
          <div className="profile-user-group">
            <div className="profile-avatar-wrap">
              {profile.avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.name}'s avatar`}
                  className="profile-avatar-img"
                />
              ) : (
                <div className="profile-avatar-initials">
                  {initials}
                </div>
              )}
              <span
                className={`profile-role-badge badge-role-${profile.role}`}
              >
                {profile.role}
              </span>
            </div>

            <div className="profile-user-details">
              <h1 className="profile-user-name">
                {profile.name}
              </h1>
              {profile.headline ? (
                <p className="profile-user-headline">
                  {profile.headline}
                </p>
              ) : null}
              <div className="profile-user-meta">
                <span style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "4px", wordBreak: "break-all", fontFamily: "var(--font-geist-mono, monospace)" }}>
                  ✉ {profile.email} <span className="profile-readonly-tag">Read-only</span>
                </span>
                <span>•</span>
                <span>Member since {formattedJoinDate}</span>
                {profile.location && (
                  <>
                    <span>•</span>
                    <span>📍 {profile.location}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="profile-hero-action">
            <button
              type="button"
              className={`button button-small ${isEditing ? "button-outline" : "button-primary"}`}
              onClick={() => {
                setEditingOverride(!isEditing);
                setError("");
                setSuccess("");
              }}
            >
              {isEditing ? "Cancel Editing" : "Edit Profile ✎"}
            </button>
          </div>
        </div>

        {profile.bio && !isEditing && (
          <div className="profile-bio-box">
            <p style={{ margin: 0 }}>{profile.bio}</p>
          </div>
        )}

        {/* Social / Portfolio Links */}
        {!isEditing && (profile.website || profile.github || profile.linkedin) && (
          <div className="profile-social-box">
            {profile.website && (
              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                🔗 Website ↗
              </a>
            )}
            {profile.github && (
              <a
                href={
                  profile.github.startsWith("http")
                    ? profile.github
                    : `https://github.com/${profile.github}`
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                💻 GitHub (@{profile.github.replace(/^https?:\/\/(?:www\.)?github\.com\/?/i, "")}) ↗
              </a>
            )}
            {profile.linkedin && (
              <a
                href={
                  profile.linkedin.startsWith("http")
                    ? profile.linkedin
                    : `https://linkedin.com/in/${profile.linkedin}`
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                💼 LinkedIn (@{profile.linkedin.replace(/^https?:\/\/(?:www\.)?linkedin\.com\/in\/?/i, "")}) ↗
              </a>
            )}
          </div>
        )}
      </section>

      {/* ── Status Feedback Banners ───────────────────────────────── */}
      {success && (
        <div className="feedback-alert feedback-alert-success">
          <span>✓ {success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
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
            style={{ background: "none", border: "none", cursor: "pointer", fontWeight: "bold" }}
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Edit Profile Form ─────────────────────────────────────── */}
      {isEditing && (
        <section className="profile-edit-card">
          <div className="profile-section-header" style={{ marginBottom: "16px" }}>
            <div>
              <h2>Edit Profile Information</h2>
              <p>Update your public biography, location, and social profiles.</p>
            </div>
            <span className="profile-readonly-tag">Email and Role are protected</span>
          </div>

          <form onSubmit={handleSave}>
            <div className="profile-form-grid">
              {/* Full Name */}
              <div className="feedback-input-box">
                <label className="feedback-label" htmlFor="name">Full Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  maxLength={100}
                  value={formData.name}
                  onChange={handleInputChange}
                  className="feedback-text-input"
                  placeholder="Your full name"
                />
              </div>

              {/* Headline */}
              <div className="feedback-input-box">
                <label className="feedback-label" htmlFor="headline">Professional Headline</label>
                <input
                  id="headline"
                  name="headline"
                  type="text"
                  maxLength={150}
                  value={formData.headline}
                  onChange={handleInputChange}
                  className="feedback-text-input"
                  placeholder="e.g. Full Stack Developer | Learning Cloud & DevOps"
                />
              </div>

              {/* Bio */}
              <div className="feedback-input-box profile-form-full">
                <label className="feedback-label" htmlFor="bio">Biography / About You</label>
                <textarea
                  id="bio"
                  name="bio"
                  rows={4}
                  maxLength={1000}
                  value={formData.bio}
                  onChange={handleInputChange}
                  className="feedback-textarea-input"
                  placeholder="Share a short summary of your background, learning goals, or teaching expertise..."
                />
              </div>

              {/* Location */}
              <div className="feedback-input-box">
                <label className="feedback-label" htmlFor="location">Location</label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  maxLength={100}
                  value={formData.location}
                  onChange={handleInputChange}
                  className="feedback-text-input"
                  placeholder="City, Country"
                />
              </div>

              {/* Website */}
              <div className="feedback-input-box">
                <label className="feedback-label" htmlFor="website">Personal Website / Portfolio URL</label>
                <input
                  id="website"
                  name="website"
                  type="url"
                  maxLength={500}
                  value={formData.website}
                  onChange={handleInputChange}
                  className="feedback-text-input"
                  placeholder="https://yourportfolio.example"
                />
              </div>

              {/* GitHub */}
              <div className="feedback-input-box">
                <label className="feedback-label" htmlFor="github">GitHub Profile / Username</label>
                <input
                  id="github"
                  name="github"
                  type="text"
                  maxLength={100}
                  value={formData.github}
                  onChange={handleInputChange}
                  className="feedback-text-input"
                  placeholder="octocat"
                />
              </div>

              {/* LinkedIn */}
              <div className="feedback-input-box">
                <label className="feedback-label" htmlFor="linkedin">LinkedIn Profile / Handle</label>
                <input
                  id="linkedin"
                  name="linkedin"
                  type="text"
                  maxLength={100}
                  value={formData.linkedin}
                  onChange={handleInputChange}
                  className="feedback-text-input"
                  placeholder="in/janedoe"
                />
              </div>

              {/* Avatar URL */}
              <div className="feedback-input-box profile-form-full">
                <label className="feedback-label" htmlFor="avatarUrl">Avatar Image URL (Optional HTTPS)</label>
                <input
                  id="avatarUrl"
                  name="avatarUrl"
                  type="url"
                  maxLength={2048}
                  value={formData.avatarUrl}
                  onChange={handleInputChange}
                  className="feedback-text-input"
                  placeholder="https://images.unsplash.com/... or secure avatar link"
                />
              </div>
            </div>

            <div className="profile-form-actions">
              <button
                type="button"
                className="button button-small button-outline"
                onClick={() => setEditingOverride(false)}
                disabled={isSaving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="button button-small button-primary"
                disabled={isSaving}
              >
                {isSaving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ── ROLE-SPECIFIC DASHBOARD SECTIONS ────────────────────────── */}

      {/* 1. STUDENT VIEW */}
      {profile.role === "student" && profile.studentData && (
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          {/* Student Stats Grid */}
          <div className="profile-stats-grid">
            <article className="profile-stat-box">
              <span className="profile-stat-label">Enrolled Courses</span>
              <div className="profile-stat-num" style={{ color: "var(--purple)" }}>
                {profile.studentData.totalEnrolled}
              </div>
              <p className="profile-stat-desc">Total learning pathways</p>
            </article>

            <article className="profile-stat-box">
              <span className="profile-stat-label">Completed Courses</span>
              <div className="profile-stat-num" style={{ color: "#059669" }}>
                {profile.studentData.completedCourses}
              </div>
              <p className="profile-stat-desc">100% finished</p>
            </article>

            <article className="profile-stat-box">
              <span className="profile-stat-label">In Progress</span>
              <div className="profile-stat-num" style={{ color: "#2563eb" }}>
                {profile.studentData.activeCourses}
              </div>
              <p className="profile-stat-desc">Active coursework</p>
            </article>

            <article className="profile-stat-box">
              <span className="profile-stat-label">Average Progress</span>
              <div className="profile-stat-num" style={{ color: "var(--purple-dark)" }}>
                {profile.studentData.averageProgress}%
              </div>
              <p className="profile-stat-desc">Overall completion rate</p>
            </article>
          </div>

          {/* Recently Accessed Courses */}
          <section className="profile-section-card">
            <div className="profile-section-header">
              <div>
                <h2>Your Courses</h2>
                <p>Recently active enrolled courses.</p>
              </div>
              <Link href="/dashboard" className="text-link" style={{ fontSize: "12px", fontWeight: "600" }}>
                View Full Dashboard <span aria-hidden="true">↗</span>
              </Link>
            </div>

            {profile.studentData.recentCourses && profile.studentData.recentCourses.length > 0 ? (
              <div className="profile-courses-grid">
                {profile.studentData.recentCourses.map((enrollment) => {
                  const course = enrollment.course;
                  if (!course) return null;
                  return (
                    <div key={enrollment.id} className="profile-course-item">
                      <div
                        className="profile-course-thumb"
                        style={{ backgroundImage: `url("${course.image}")` }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <span className="eyebrow" style={{ fontSize: "9px" }}>
                          {course.category}
                        </span>
                        <h3 style={{ fontSize: "14px", fontWeight: "700", color: "var(--ink)", margin: "4px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          <Link href={`/courses/${course.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                            {course.title}
                          </Link>
                        </h3>
                        <div className="profile-course-meta">
                          <span>Progress: {enrollment.progressPercentage}%</span>
                          <span
                            className="feedback-status-pill"
                            style={{
                              background: enrollment.status === "completed" ? "rgba(5, 150, 105, 0.12)" : "rgba(37, 99, 235, 0.12)",
                              color: enrollment.status === "completed" ? "#047857" : "#1d4ed8",
                              border: enrollment.status === "completed" ? "1px solid rgba(5, 150, 105, 0.3)" : "1px solid rgba(37, 99, 235, 0.3)",
                              padding: "2px 8px",
                            }}
                          >
                            {enrollment.status}
                          </span>
                        </div>
                        <div className="profile-course-progress-track">
                          <div
                            className="profile-course-progress-bar"
                            style={{ width: `${Math.min(100, Math.max(0, enrollment.progressPercentage))}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="feedback-auth-box">
                <p style={{ margin: "0 0 12px" }}>No enrolled courses yet. Discover our curriculum to start learning!</p>
                <Link href="/courses" className="button button-small button-primary">
                  Explore Catalogue <span aria-hidden="true">↗</span>
                </Link>
              </div>
            )}
          </section>

          {/* Earned Certificates */}
          <section className="profile-section-card">
            <div className="profile-section-header">
              <div>
                <h2>🎓 Earned Certificates</h2>
                <p>Verified credentials awarded upon 100% course completion.</p>
              </div>
              <Link href="/certificates/verify" className="text-link" style={{ fontSize: "12px", fontWeight: "600" }}>
                Verify Credential Tool <span aria-hidden="true">↗</span>
              </Link>
            </div>

            {profile.studentData.certificates && profile.studentData.certificates.length > 0 ? (
              <div className="profile-certs-grid">
                {profile.studentData.certificates.map((cert) => (
                  <div key={cert.id} className="profile-cert-card">
                    <div>
                      <span className="profile-cert-id">ID: {cert.certificateId}</span>
                      <h3 style={{ fontSize: "15px", fontWeight: "750", color: "var(--ink)", margin: "4px 0" }}>
                        {cert.courseTitle}
                      </h3>
                      <p style={{ fontSize: "12px", color: "var(--muted)", margin: 0 }}>
                        Instructor: {cert.instructorName}
                      </p>
                    </div>
                    <div className="profile-cert-footer">
                      <span style={{ color: "var(--muted)" }}>
                        Issued {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(cert.issuedAt))}
                      </span>
                      <Link
                        href={`/certificates/${cert.certificateId}`}
                        style={{ fontWeight: "700", color: "#b45309", textDecoration: "none" }}
                      >
                        View Certificate ↗
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="feedback-auth-box">
                <p style={{ margin: 0 }}>Complete all published lessons in any course to earn your verified graduation certificate.</p>
              </div>
            )}
          </section>

          {/* Submitted Course Reviews */}
          <section className="profile-section-card">
            <div className="profile-section-header">
              <div>
                <h2>★ Your Course Reviews</h2>
                <p>Reviews and ratings you have shared for platform courses.</p>
              </div>
            </div>

            {profile.studentData.reviews && profile.studentData.reviews.length > 0 ? (
              <div className="profile-reviews-list">
                {profile.studentData.reviews.map((rev) => (
                  <div key={rev.id} className="profile-review-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                      <Link href={`/courses/${rev.courseSlug}`} style={{ fontSize: "14px", fontWeight: "750", color: "var(--ink)", textDecoration: "none" }}>
                        {rev.courseTitle}
                      </Link>
                      <span style={{ color: "#f59e0b", fontWeight: "750", fontSize: "12px" }}>
                        {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)} ({rev.rating}/5)
                      </span>
                    </div>
                    <p style={{ fontSize: "13px", color: "var(--ink-light)", fontStyle: "italic", margin: "2px 0" }}>
                      &quot;{rev.comment}&quot;
                    </p>
                    <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                      Submitted on {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(rev.createdAt))}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: "12px", color: "var(--muted)", margin: 0 }}>You have not submitted any course reviews yet.</p>
            )}
          </section>
        </div>
      )}

      {/* 2. INSTRUCTOR VIEW */}
      {profile.role === "instructor" && profile.instructorData && (
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <div className="profile-stats-grid">
            <article className="profile-stat-box">
              <span className="profile-stat-label">Total Courses</span>
              <div className="profile-stat-num" style={{ color: "var(--purple)" }}>
                {profile.instructorData.totalCourses}
              </div>
              <p className="profile-stat-desc">Created curriculum</p>
            </article>

            <article className="profile-stat-box">
              <span className="profile-stat-label">Published</span>
              <div className="profile-stat-num" style={{ color: "#059669" }}>
                {profile.instructorData.publishedCount}
              </div>
              <p className="profile-stat-desc">Live in marketplace</p>
            </article>

            <article className="profile-stat-box">
              <span className="profile-stat-label">Total Students</span>
              <div className="profile-stat-num" style={{ color: "#2563eb" }}>
                {profile.instructorData.stats?.totalEnrollments || 0}
              </div>
              <p className="profile-stat-desc">Learners enrolled</p>
            </article>

            <article className="profile-stat-box">
              <span className="profile-stat-label">Average Rating</span>
              <div className="profile-stat-num" style={{ color: "#d97706" }}>
                ★ {profile.instructorData.averageRating}
              </div>
              <p className="profile-stat-desc">From {profile.instructorData.totalRatings} ratings</p>
            </article>
          </div>

          <section className="profile-section-card">
            <div className="profile-section-header">
              <div>
                <h2>Your Authored Courses</h2>
                <p>Manage lessons, pricing, and curriculum publication.</p>
              </div>
              <Link href="/instructor/courses" className="button button-small button-primary">
                Teaching Workspace <span aria-hidden="true">↗</span>
              </Link>
            </div>

            {profile.instructorData.courses && profile.instructorData.courses.length > 0 ? (
              <div className="profile-courses-grid">
                {profile.instructorData.courses.map((course) => (
                  <div key={course.id} className="profile-course-item">
                    <div
                      className="profile-course-thumb"
                      style={{ backgroundImage: `url("${course.image}")` }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <span className="eyebrow" style={{ fontSize: "9px" }}>
                        {course.category} · {course.level}
                      </span>
                      <h3 style={{ fontSize: "14px", fontWeight: "700", color: "var(--ink)", margin: "4px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        <Link href={`/courses/${course.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                          {course.title}
                        </Link>
                      </h3>
                      <div className="profile-course-meta">
                        <span>{course.lessonCount} lessons · {formatPrice(course.price)}</span>
                        <span
                          className="feedback-status-pill"
                          style={{
                            background: course.published ? "rgba(5, 150, 105, 0.12)" : "rgba(217, 119, 6, 0.12)",
                            color: course.published ? "#047857" : "#b45309",
                            border: course.published ? "1px solid rgba(5, 150, 105, 0.3)" : "1px solid rgba(217, 119, 6, 0.3)",
                            padding: "2px 8px",
                          }}
                        >
                          {course.published ? "Published" : "Draft"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="feedback-auth-box">
                <p style={{ margin: "0 0 12px" }}>No courses authored yet.</p>
                <Link href="/instructor/courses" className="button button-small button-primary">
                  Create Course <span aria-hidden="true">↗</span>
                </Link>
              </div>
            )}
          </section>
        </div>
      )}

      {/* 3. ADMIN VIEW */}
      {profile.role === "admin" && profile.adminData && (
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <div className="profile-stats-grid">
            <article className="profile-stat-box">
              <span className="profile-stat-label">Platform Users</span>
              <div className="profile-stat-num" style={{ color: "var(--purple)" }}>
                {profile.adminData.totalUsers}
              </div>
              <p className="profile-stat-desc">Registered accounts</p>
            </article>

            <article className="profile-stat-box">
              <span className="profile-stat-label">Catalogue Courses</span>
              <div className="profile-stat-num" style={{ color: "var(--ink)" }}>
                {profile.adminData.totalCourses}
              </div>
              <p className="profile-stat-desc">Live & draft courses</p>
            </article>

            <article className="profile-stat-box">
              <span className="profile-stat-label">Platform Feedback</span>
              <div className="profile-stat-num" style={{ color: "#2563eb" }}>
                {profile.adminData.totalFeedback}
              </div>
              <p className="profile-stat-desc">User suggestions & reports</p>
            </article>

            <article className="profile-stat-box">
              <span className="profile-stat-label">Account Security</span>
              <div className="profile-stat-num" style={{ color: "var(--purple-dark)" }}>
                Protected
              </div>
              <p className="profile-stat-desc">Admin privileges active</p>
            </article>
          </div>

          <section className="profile-section-card">
            <div className="profile-section-header">
              <div>
                <h2>Admin Management Console</h2>
                <p>Quick navigation to platform administration suites.</p>
              </div>
            </div>

            <div className="profile-admin-grid">
              <Link href="/admin" className="profile-admin-link">
                <span style={{ fontSize: "20px" }}>▦</span>
                <strong>Overview</strong>
                <p>Platform statistics & metrics</p>
              </Link>

              <Link href="/admin/courses" className="profile-admin-link">
                <span style={{ fontSize: "20px" }}>◫</span>
                <strong>Courses</strong>
                <p>Manage curriculum & publishing</p>
              </Link>

              <Link href="/admin/users" className="profile-admin-link">
                <span style={{ fontSize: "20px" }}>👥</span>
                <strong>Users</strong>
                <p>Account roles & permissions</p>
              </Link>

              <Link href="/admin/feedback" className="profile-admin-link">
                <span style={{ fontSize: "20px" }}>💬</span>
                <strong>Feedback</strong>
                <p>User feedback & bug reports</p>
              </Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
