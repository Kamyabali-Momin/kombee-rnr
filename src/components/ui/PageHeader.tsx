"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronDown, LogOut, Settings, User } from "lucide-react";
import { useSessionUser } from "@/components/layout/SessionContext";
import { ROLE_LABELS } from "@/lib/rbac";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function PageHeader({
  title,
  subtitle,
  action,
  showUtilities = true,
  unreadCount = 0,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  showUtilities?: boolean;
  unreadCount?: number;
}) {
  const user = useSessionUser();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string>("/default-avatar.jpg");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    try {
      const saved = localStorage.getItem(`kombee_profile_photo_${user.id}`);
      setAvatarUrl(saved || "/default-avatar.jpg");
    } catch {
      // ignore storage errors
    }
    const onUpdate = (e: Event) => {
      const detail = (e as CustomEvent<{ userId: string; url: string }>).detail;
      if (detail?.userId === user.id && detail.url) {
        setAvatarUrl(detail.url);
      }
    };
    window.addEventListener("kombee-avatar-updated", onUpdate);
    return () => window.removeEventListener("kombee-avatar-updated", onUpdate);
  }, [user?.id]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setLogoutConfirmOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="sticky top-14 lg:top-0 z-20 -mt-3 pt-3 pb-3 -mx-2 px-2 bg-[var(--bg-app)]">
      <header
        className={`min-h-[64px] sm:min-h-[72px] px-3.5 sm:px-6 py-2.5 sm:py-3.5 rounded-[14px] sm:rounded-[16px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 transition-shadow duration-200 ease-out ${
          scrolled
            ? "shadow-[0_6px_20px_rgba(4,27,61,0.08)]"
            : "shadow-[0_1px_3px_rgba(4,27,61,0.04)]"
        }`}
      >
      <div className="min-w-0 space-y-0.5 sm:space-y-1">
        <h1 className="font-heading text-[18px] sm:text-[20px] lg:text-[22px] leading-[1.25] font-bold tracking-[-0.02em] text-[var(--text-primary)] truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[12px] leading-[16px] font-normal text-[var(--text-muted)] line-clamp-1">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 shrink-0">
        {action}

        {showUtilities && (
          <Link
            href="/employee/notifications"
            aria-label="Notifications"
            className="hidden lg:flex relative w-[42px] h-[42px] rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[#F57F4D] items-center justify-center transition-colors shrink-0"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#F57F4D]" />
            )}
          </Link>
        )}

        {/* User Profile Dropdown anchored top-right (desktop only — mobile uses fixed top bar) */}
        {user && (
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              className="h-[42px] px-1.5 pr-2 rounded-[10px] bg-transparent border-0 hover:bg-[var(--bg-hover)]/60 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
            >
              <img
                src={avatarUrl}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover border border-[#F57F4D]/30 shrink-0 bg-[var(--bg-surface-secondary)]"
              />
              <div className="min-w-0 hidden sm:block">
                <div className="text-[12px] leading-[15px] font-semibold text-[var(--text-primary)] truncate max-w-[140px]">
                  {user.name}
                </div>
                <div className="text-[11px] leading-[14px] text-[var(--text-muted)] truncate max-w-[140px]">
                  {user.designation || ROLE_LABELS[user.activeRole]}
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            </button>

            {profileOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                <div className="absolute right-0 mt-2 w-60 bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] rounded-[12px] shadow-xl py-2 z-50">
                  <div className="px-3.5 py-2 border-b border-[var(--divider)] mb-1">
                    <div className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                      {user.name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {user.email}
                    </div>
                    <div className="mt-1 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F57F4D]/12 text-[#F57F4D]">
                      {user.tenant?.name || "Kombee Platform"} • {ROLE_LABELS[user.activeRole]}
                    </div>
                  </div>
                  <div className="px-1.5 space-y-0.5">
                    <Link
                      href={user.tenantId ? "/employee/profile" : "/platform"}
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-2.5 py-2 rounded-[8px] text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] flex items-center gap-2.5"
                    >
                      <User className="w-4 h-4" />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      href="/employee/preferences"
                      onClick={() => setProfileOpen(false)}
                      className="w-full text-left px-2.5 py-2 rounded-[8px] text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] flex items-center gap-2.5"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Preferences &amp; Theme</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setLogoutConfirmOpen(true);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-[8px] text-[13px] font-medium text-[var(--negative-text)] hover:bg-[var(--negative-bg)] flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        loading={loggingOut}
        title="Sign out of Kombee R&R?"
        description="You will be signed out of your current workspace session and returned to the login screen."
        confirmLabel="Sign out"
        variant="danger"
      />
      </header>
    </div>
  );
}
