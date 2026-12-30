"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Smartphone,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  Award,
  Gift,
  Wallet,
  Lock,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { useTheme } from "@/components/theme/ThemeProvider";

const DEMO_ACCOUNTS = [
  { role: "PLATFORM_SUPER_ADMIN", label: "Platform Super Admin", name: "Vikramaditya Rao", email: "superadmin@kombee.io", desc: "Organisations, plans, trials & margins" },
  { role: "HR_ADMIN", label: "HR Admin", name: "Ananya Sharma", email: "hr@acmetech.in", desc: "Onboarding, budgets, awards, policies & reports" },
  { role: "MANAGER", label: "Manager (L2)", name: "Rohan Kulkarni", email: "manager@acmetech.in", desc: "Team budget ₹100,000, nominations & approvals" },
  { role: "EMPLOYEE", label: "Employee", name: "Kamyabali Momin", email: "employee@acmetech.in", desc: "10,000 pts wallet, peer kudos & marketplace" },
  { role: "FINANCE", label: "Finance", name: "Siddharth Mehta", email: "finance@acmetech.in", desc: "Ledger, GST invoices, recon & FY payroll export" },
  { role: "AUDITOR", label: "Auditor", name: "Kavita Deshmukh", email: "auditor@acmetech.in", desc: "Read-only audit logs, approvals & ledger" },
];

const FEATURES = [
  {
    icon: Award,
    title: "Peer Recognition & Values",
    desc: "Send kudos in under 60 seconds with company values, reactions, and celebrations.",
  },
  {
    icon: Gift,
    title: "Instant Digital Gift Cards",
    desc: "Redeem wallet points across curated Indian & global brands with locked rates.",
  },
  {
    icon: Wallet,
    title: "Live Budgets & Approvals",
    desc: "Track allocated, committed, and debited budgets in real time across teams.",
  },
  {
    icon: Lock,
    title: "Multi-Tenant Security",
    desc: "Isolated workspaces with 6 role-based portals and tamper-evident audit trails.",
  },
];

const DEMO_ENABLED = process.env.NEXT_PUBLIC_ENABLE_DEMO_ROLE_SWITCH === "true";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { theme } = useTheme();
  const [tab, setTab] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState(DEMO_ENABLED ? "employee@acmetech.in" : "");
  const [password, setPassword] = useState(DEMO_ENABLED ? "Password@123" : "");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState(DEMO_ENABLED ? "+91 98450 20003" : "");
  const [otp, setOtp] = useState(DEMO_ENABLED ? "123456" : "");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [demoOpen, setDemoOpen] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload =
        tab === "password"
          ? { mode: "password", email, password }
          : { mode: "otp", phone, otp };
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      toast(`Welcome back, ${data.user.name}`);
      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSso(provider: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "sso", ssoProvider: provider, email: "employee@acmetech.in" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      toast(`Signed in via ${provider} (Sandbox)`);
      router.push(data.redirectTo);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoRole(demoEmail: string) {
    setLoading(true);
    setDemoOpen(false);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "password", email: demoEmail, password: "Password@123" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      toast(`Signed in as ${data.user.name}`);
      router.push(data.redirectTo);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-app)] text-[var(--text-primary)] flex flex-col lg:flex-row relative">
      {/* Left Hero Feature Banner (hidden on mobile/small tablet) */}
      <div
        className="hidden lg:flex lg:w-[50%] xl:w-[52%] relative overflow-hidden p-8 xl:p-14 flex-col justify-between text-white"
        style={{
          backgroundImage: "url('/login-bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/[0.06] pointer-events-none" />

        <div className="relative z-10 w-full max-w-[620px] mx-auto">
          <img
            src="/logo-full-dark.svg"
            alt="Kombee Rewards & Recognition"
            className="h-11 xl:h-13 w-auto object-contain drop-shadow-sm"
          />
        </div>

        <div className="relative z-10 w-full max-w-[620px] mx-auto space-y-6 xl:space-y-8 my-6">
          <div className="space-y-2.5">
            <h2 className="font-heading text-[32px] xl:text-[44px] leading-[1.12] font-bold tracking-[-0.025em] drop-shadow-sm">
              Celebrate every win.
              <br />
              Reward what matters.
            </h2>
            <p className="text-[14px] xl:text-[16px] leading-[1.6] text-white/95 max-w-md drop-shadow-xs">
              India-first, global-ready Employee Rewards &amp; Recognition platform built for modern teams.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5 xl:gap-4">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="p-4 xl:p-5 rounded-[18px] backdrop-blur-xl border border-white shadow-[0_12px_30px_rgba(4,27,61,0.12)] transition-all duration-200 hover:-translate-y-0.5"
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.92)" }}
                >
                  <div className="w-11 h-11 xl:w-12 xl:h-12 rounded-[12px] [background:var(--brand-gradient)] flex items-center justify-center mb-3 shadow-sm">
                    <Icon className="w-5 h-5 xl:w-6 xl:h-6 text-white" strokeWidth={2} />
                  </div>
                  <div className="font-heading text-[14px] xl:text-[15px] font-bold text-[#041B3D]">
                    {f.title}
                  </div>
                  <p className="mt-1 text-[12px] xl:text-[13px] leading-[1.5] text-[#334155]">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 w-full max-w-[620px] mx-auto flex items-center gap-2 text-[12px] xl:text-[13px] font-medium text-white/95 drop-shadow-xs">
          <ShieldCheck className="w-4 h-4 text-white" />
          <span>Tenant-isolated • DPDP-ready • 6 Role-Based Workspaces</span>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative">
        <div className="w-full max-w-[420px] page-enter">
          <div className="mb-7 lg:hidden">
            <img
              src={theme === "dark" ? "/logo-full-dark.svg" : "/logo-full-light.svg"}
              alt="Kombee Rewards & Recognition"
              className="h-10 w-auto object-contain"
            />
          </div>

          <h1 className="font-heading text-[26px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
            Sign in to your workspace
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--text-muted)]">
            Recognise colleagues, track team budgets, and redeem rewards.
          </p>

          <Card className="mt-6">
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--bg-surface-secondary)] rounded-[10px] mb-5">
              <button
                type="button"
                onClick={() => { setTab("password"); setError(""); }}
                className={`h-9 rounded-[8px] text-[13px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  tab === "password" ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs" : "text-[var(--text-muted)]"
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Work Email</span>
              </button>
              <button
                type="button"
                onClick={() => { setTab("otp"); setError(""); }}
                className={`h-9 rounded-[8px] text-[13px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  tab === "otp" ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs" : "text-[var(--text-muted)]"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile OTP</span>
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-[10px] bg-[var(--negative-bg)] text-[13px] text-[var(--negative-text)]">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              {tab === "password" ? (
                <>
                  <Input
                    label="Work Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <div className="relative">
                    <Input
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-[34px] w-8 h-8 rounded-[8px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex justify-end -mt-2">
                    <Link
                      href="/forgot-password"
                      className="text-[12px] font-medium text-[var(--brand-primary-text)] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <Input
                    label="Mobile Number"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    helperText="Sandbox OTP: 123456"
                    required
                  />
                  {!otpSent ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setOtpSent(true);
                        toast("Sandbox OTP 123456 sent", "info");
                      }}
                    >
                      Send OTP
                    </Button>
                  ) : (
                    <Input label="6-Digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)} required />
                  )}
                </>
              )}
              <Button type="submit" className="w-full" size="lg" loading={loading}>
                Sign in
              </Button>
            </form>

            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--divider)]" />
              </div>
              <div className="relative flex justify-center text-[12px]">
                <span className="bg-[var(--bg-surface)] px-2 text-[var(--text-muted)]">Or continue with SSO</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSso("Google Workspace")}
                className="h-11 px-3 rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] hover:border-[#F57F4D]/40 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#EA4335" d="M12 5.04c1.66 0 3.16.57 4.34 1.69l3.25-3.25C17.63 1.66 15.06.64 12 .64 7.36.64 3.37 3.3 1.43 7.17l3.79 2.94C6.12 7.38 8.81 5.04 12 5.04z" />
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.88c2.17-2 3.71-4.94 3.71-8.7z" />
                  <path fill="#FBBC05" d="M5.22 14.89c-.23-.69-.36-1.43-.36-2.19s.13-1.5.36-2.19L1.43 7.57A11.35 11.35 0 0 0 .25 12.7c0 1.85.44 3.6 1.18 5.13l3.79-2.94z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.71-2.88c-1.07.72-2.45 1.16-4.22 1.16-3.19 0-5.88-2.34-6.78-5.07l-3.79 2.94C3.37 21.11 7.36 24 12 24z" />
                </svg>
                <span className="text-[14px] font-medium text-[var(--text-primary)]">Google</span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSso("Microsoft Entra")}
                className="h-11 px-3 rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] hover:border-[#F57F4D]/40 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="1.5" y="1.5" width="9.7" height="9.7" fill="#F25022" />
                  <rect x="12.8" y="1.5" width="9.7" height="9.7" fill="#7FBA00" />
                  <rect x="1.5" y="12.8" width="9.7" height="9.7" fill="#00A4EF" />
                  <rect x="12.8" y="12.8" width="9.7" height="9.7" fill="#FFB900" />
                </svg>
                <span className="text-[14px] font-medium text-[var(--text-primary)]">Microsoft</span>
              </button>
            </div>
          </Card>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-[12px] text-[var(--text-muted)]">
            <ShieldCheck className="w-4 h-4 text-[var(--positive-text)]" />
            <span>Tenant-isolated • DPDP-ready • Multi-Role RBAC</span>
          </p>
        </div>
      </div>

      {/* Floating Demo Accounts Switcher (Bottom-Right) — hidden unless demo flag is ON */}
      {DEMO_ENABLED && (
      <div className="fixed bottom-5 right-5 z-40">
        {demoOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setDemoOpen(false)} />
            <div className="absolute bottom-14 right-0 w-80 max-w-[90vw] bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] rounded-[16px] shadow-2xl p-2 z-50 animate-pop-in">
              <div className="px-3 py-2 border-b border-[var(--divider)] mb-1 flex items-center justify-between">
                <span className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Demo Accounts
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">Password@123</span>
              </div>
              <div className="space-y-0.5 max-h-[60vh] overflow-y-auto">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.role}
                    type="button"
                    disabled={loading}
                    onClick={() => handleDemoRole(acc.email)}
                    className="w-full text-left px-3 py-2 rounded-[10px] hover:bg-[var(--bg-hover)] flex items-center justify-between gap-2 transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[var(--text-primary)] group-hover:text-[#F57F4D] truncate">
                        {acc.label}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate">
                        {acc.name} • {acc.desc}
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[#F57F4D] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
        <button
          type="button"
          onClick={() => setDemoOpen((v) => !v)}
          className="h-11 px-4 rounded-full [background:var(--brand-gradient)] hover:[background:var(--brand-gradient-hover)] text-white shadow-lg flex items-center gap-2 text-[13px] font-semibold cursor-pointer transition-all hover:scale-[1.03] active:scale-[0.98]"
        >
          <Users className="w-4 h-4" />
          <span>Demo Accounts</span>
        </button>
      </div>
      )}
    </div>
  );
}
