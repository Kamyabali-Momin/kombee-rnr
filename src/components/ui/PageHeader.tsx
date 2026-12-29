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
    <div className="sticky top-14 lg:top-0 z-20 -mx-4 sm:-mx-5 -mt-4 sm:-mt-5 bg-[var(--bg-app)] lg:border-b lg:border-[var(--border-subtle)]">
      <header className="min-h-[64px] lg:min-h-[76px] px-4 sm:px-6 py-3 lg:py-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="min-w-0 space-y-0.5">
        <h1 className="font-heading text-[22px] sm:text-[26px] lg:text-[28px] leading-[1.28] font-bold tracking-[-0.02em] text-[var(--text-primary)] whitespace-normal">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[12px] leading-[16px] font-normal text-[var(--text-muted)]">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 shrink-0">
        {showUtilities && (
          <Link
            href="/employee/notifications"
            aria-label="Notifications"
            className="hidden lg:flex relative w-10 h-10 rounded-[10px] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[#F5804A] items-center justify-center transition-colors duration-[180ms] ease-out shrink-0"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#F5804A]" />
            )}
          </Link>
        )}

        {action}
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
