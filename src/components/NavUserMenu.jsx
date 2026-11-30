"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function getInitials(name) {
  if (!name || typeof name !== "string") return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function NavUserMenu({
  currentUser,
  onNavigate,
  isMobileDrawer = false,
  className = "",
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const showImage = Boolean(
    currentUser?.avatarUrl && failedAvatarUrl !== currentUser.avatarUrl,
  );

  // Click outside listener
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    const items = menuRef.current?.querySelectorAll('[role="menuitem"]');
    if (!items || items.length === 0) return;

    const activeEl = document.activeElement;
    const currentIndex = Array.from(items).indexOf(activeEl);

    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
      items[nextIndex]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
      items[prevIndex]?.focus();
    } else if (e.key === "Tab") {
      setIsOpen(false);
    }
  };

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      window.dispatchEvent(new Event("learnhub:auth-changed"));
      setIsOpen(false);
      if (onNavigate) onNavigate();
      router.refresh();
      router.replace("/login");
    } catch {
      setIsLoggingOut(false);
    }
  }

  if (!currentUser) return null;

  const initials = getInitials(currentUser.name);
  const role = currentUser.role || "student";
  const roleLabel =
    role === "admin"
      ? "Admin"
      : role === "instructor"
      ? "Instructor"
      : "Student";

  // Dedicated Mobile Drawer Card Layout (inside hamburger menu)
  if (isMobileDrawer) {
    return (
      <div className="nav-mobile-user-section">
        <div className="nav-mobile-user-card">
          <div className="nav-mobile-user-avatar">
            {showImage ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name || "User avatar"}
                className="nav-avatar-img"
                onError={() => setFailedAvatarUrl(currentUser.avatarUrl)}
              />
            ) : (
              <span className="nav-avatar-fallback">{initials}</span>
            )}
            <span
              className={`nav-avatar-role-dot role-dot-${role}`}
              title={`Role: ${roleLabel}`}
            />
          </div>
          <div className="nav-mobile-user-info">
            <strong className="nav-mobile-user-name">
              {currentUser.name || "Learner"}
            </strong>
            <span className="nav-mobile-user-email">{currentUser.email}</span>
            <span className={`nav-role-pill badge-role-${role}`}>
              {roleLabel}
            </span>
          </div>
        </div>

        <div className="nav-mobile-user-links">
          <Link
            href="/profile"
            className="nav-mobile-user-link"
            onClick={() => onNavigate && onNavigate()}
          >
            <svg
              className="nav-user-dropdown-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span>My Profile</span>
          </Link>

          <Link
            href="/profile?edit=true"
            className="nav-mobile-user-link"
            onClick={() => onNavigate && onNavigate()}
          >
            <svg
              className="nav-user-dropdown-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            <span>Edit Profile</span>
          </Link>

          <button
            type="button"
            className="nav-mobile-user-link nav-mobile-user-logout"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            <svg
              className="nav-user-dropdown-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>{isLoggingOut ? "Signing out..." : "Log out"}</span>
          </button>
        </div>
      </div>
    );
  }

  const buttonId = className?.includes("nav-mobile-avatar")
    ? "nav-mobile-user-menu-button"
    : "nav-desktop-user-menu-button";

  // Interactive Circular Avatar Button with Dropdown (Desktop / Top Header)
  return (
    <div
      ref={containerRef}
      className={`nav-user-menu ${className}`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={buttonRef}
        type="button"
        id={buttonId}
        className="nav-avatar-btn"
        aria-label={`${currentUser.name || "User"} account menu`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        title={`${currentUser.name || "User"} (${roleLabel})`}
      >
        {showImage ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.name || "Profile"}
            className="nav-avatar-img"
            onError={() => setFailedAvatarUrl(currentUser.avatarUrl)}
          />
        ) : (
          <span className="nav-avatar-fallback">{initials}</span>
        )}
        <span
          className={`nav-avatar-role-dot role-dot-${role}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          className="nav-user-dropdown"
          role="menu"
          aria-labelledby={buttonId}
          tabIndex={-1}
        >
          {/* Header Card */}
          <div className="nav-user-dropdown-header">
            <div className="nav-user-dropdown-avatar">
              {showImage ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={currentUser.avatarUrl}
                  alt=""
                  onError={() => setFailedAvatarUrl(currentUser.avatarUrl)}
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="nav-user-dropdown-info">
              <p className="nav-user-dropdown-name">{currentUser.name || "User"}</p>
              <p className="nav-user-dropdown-email">{currentUser.email}</p>
              <span className={`nav-role-pill badge-role-${role}`}>
                {roleLabel}
              </span>
            </div>
          </div>

          {/* Menu Items */}
          <div className="nav-user-dropdown-menu">
            <Link
              href="/profile"
              role="menuitem"
              tabIndex={0}
              className="nav-user-dropdown-item"
              onClick={() => {
                setIsOpen(false);
                if (onNavigate) onNavigate();
              }}
            >
              <svg
                className="nav-user-dropdown-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>My Profile</span>
            </Link>

            <Link
              href="/profile?edit=true"
              role="menuitem"
              tabIndex={0}
              className="nav-user-dropdown-item"
              onClick={() => {
                setIsOpen(false);
                if (onNavigate) onNavigate();
              }}
            >
              <svg
                className="nav-user-dropdown-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              <span>Edit Profile</span>
            </Link>

            <div className="nav-user-dropdown-divider" />

            <button
              type="button"
              role="menuitem"
              tabIndex={0}
              className="nav-user-dropdown-item nav-user-dropdown-logout"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <svg
                className="nav-user-dropdown-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>{isLoggingOut ? "Signing out..." : "Log out"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
