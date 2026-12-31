"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";
import { Bell } from "@phosphor-icons/react";
import { useSessionUser } from "@/components/layout/SessionContext";
import { ROLE_LABELS } from "@/lib/rbac";
import { formatPoints } from "@/lib/format";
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
    <div className="sticky top-14 lg:top-0 z-20 -mx-[20px] lg:-ml-[21px] lg:-mr-[20px] -mt-[20px] mb-[20px] lg:mb-0 bg-[var(--bg-app)]">
      <header className="page-header-bar min-h-[72px] lg:min-h-[88px] px-[20px] lg:px-6 py-3 lg:py-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="min-w-0 flex-1 space-y-0.5">
        <h1 className="font-heading text-[18px] sm:text-[21px] lg:text-[24px] leading-[1.25] font-bold tracking-[-0.02em] text-[var(--text-primary)] whitespace-normal">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[12px] leading-[16px] font-normal text-[var(--text-muted)]">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-[10px] shrink-0">
        {showUtilities && (
          <Link
            href="/employee/notifications"
            aria-label="Notifications"
            className="hidden lg:inline-flex relative w-[44px] h-[42px] rounded-[10px] header-action-neutral text-[var(--text-secondary)] hover:text-[#F5804A] items-center justify-center shrink-0"
          >
            <Bell size={22} weight="regular" />
            {unreadCount > 0 && (
              <span className="absolute top-[9px] right-[10px] w-[7px] h-[7px] rounded-full bg-[#F5804A]" />
            )}
          </Link>
        )}

        {showUtilities && (
          <div className="inline-flex h-[44px] md:h-[42px] items-center gap-2.5 p-[4px] pl-2.5 rounded-[11px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(11,27,63,0.05)] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src="/star-coin-3d.svg"
                alt=""
                aria-hidden="true"
                className="w-7 h-7 object-contain shrink-0 drop-shadow-[0_1px_2px_rgba(245,128,74,0.25)]"
              />
              <div className="flex flex-col justify-center items-start leading-none">
                <span className="hidden min-[1100px]:block font-heading text-[10px] leading-[12px] font-medium uppercase tracking-[0.04em] text-[var(--text-muted)] whitespace-nowrap">
                  Balance
                </span>
                <span className="font-heading text-[14px] leading-[17px] font-bold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                  {formatPoints(user?.walletAvailablePts ?? 0)}
                </span>
              </div>
            </div>
            <Link
              href="/employee/marketplace"
              className="h-full px-4 rounded-[8px] header-action-redeem text-white font-heading text-[13.5px] font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0"
            >
              Redeem
            </Link>
          </div>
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
      <div aria-hidden="true" className="hidden lg:block h-[24px] w-full bg-[var(--bg-app)]">
        <div className="h-full w-full bg-[var(--bg-content)] rounded-tl-[24px] border-t border-l border-[var(--border-panel)]" />
      </div>
    </div>
  );
}
