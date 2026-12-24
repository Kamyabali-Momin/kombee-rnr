"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Smartphone, Mail, ArrowRight, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { useTheme } from "@/components/theme/ThemeProvider";
import { LoginHeroIllustration } from "@/components/graphics/BrandVisuals";

const DEMO_ACCOUNTS = [
  { role: "PLATFORM_SUPER_ADMIN", label: "Platform Super Admin", name: "Vikramaditya Rao", email: "superadmin@kombee.io", desc: "Organisations, plans, trials & margins" },
  { role: "HR_ADMIN", label: "HR Admin", name: "Ananya Sharma", email: "hr@acmetech.in", desc: "Onboarding, budgets, awards, policies & reports" },
  { role: "MANAGER", label: "Manager (L2)", name: "Rohan Kulkarni", email: "manager@acmetech.in", desc: "Team budget ₹100,000, nominations & approvals" },
  { role: "EMPLOYEE", label: "Employee", name: "Priya Nair", email: "employee@acmetech.in", desc: "10,000 pts wallet, peer kudos & marketplace" },
  { role: "FINANCE", label: "Finance", name: "Siddharth Mehta", email: "finance@acmetech.in", desc: "Ledger, GST invoices, recon & FY payroll export" },
  { role: "AUDITOR", label: "Auditor", name: "Kavita Deshmukh", email: "auditor@acmetech.in", desc: "Read-only audit logs, approvals & ledger" },
];

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("employee@acmetech.in");
  const [password, setPassword] = useState("Password@123");
  const [phone, setPhone] = useState("+91 98450 20003");
  const [otp, setOtp] = useState("123456");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
    <div className="min-h-[100dvh] bg-[var(--bg-app)] text-[var(--text-primary)] flex flex-col lg:flex-row">
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="absolute top-6 right-6 w-9 h-9 rounded-[9px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className="w-full max-w-[420px]">
          <div className="flex items-center gap-2.5 mb-8">
            <div className="w-8 h-8 rounded-[9px] [background:var(--brand-gradient)] text-white font-bold text-[15px] flex items-center justify-center shadow-xs">
              K
            </div>
            <span className="text-[16px] font-semibold tracking-[-0.01em]">Kombee R&amp;R</span>
          </div>

          <h1 className="text-[20px] font-semibold text-[var(--text-primary)]">Sign in to your workspace</h1>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            Recognise colleagues, track team budgets, and redeem rewards.
          </p>

          <Card className="mt-5">
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--bg-surface-secondary)] rounded-[10px] mb-5">
              <button
                type="button"
                onClick={() => { setTab("password"); setError(""); }}
                className={`h-8 rounded-[8px] text-[13px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  tab === "password" ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs" : "text-[var(--text-muted)]"
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Work Email</span>
              </button>
              <button
                type="button"
                onClick={() => { setTab("otp"); setError(""); }}
                className={`h-8 rounded-[8px] text-[13px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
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
                  <Input
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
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
              <Button variant="outline" type="button" onClick={() => handleSso("Google Workspace")}>
                Google
              </Button>
              <Button variant="outline" type="button" onClick={() => handleSso("Microsoft Entra")}>
                Microsoft
              </Button>
            </div>
          </Card>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-[var(--text-muted)]">
            <ShieldCheck className="w-4 h-4 text-[var(--positive-text)]" />
            <span>Multi-tenant isolated • DPDP Act 2023 aligned</span>
          </p>
        </div>
      </div>

      {/* Right Demo Role Selector with Deep Navy & Brand Gradient Ambient */}
      <div
        className="lg:w-[460px] bg-[#041B3D] border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] p-6 sm:p-8 flex flex-col justify-center text-white"
        style={{
          backgroundImage:
            "radial-gradient(circle at 86% 12%, rgba(62, 214, 255, 0.24) 0%, transparent 44%), radial-gradient(circle at 12% 86%, rgba(245, 127, 77, 0.20) 0%, transparent 42%), radial-gradient(circle at 90% 90%, rgba(253, 184, 0, 0.16) 0%, transparent 38%)",
        }}
      >
        <LoginHeroIllustration />
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#3ED6FF] mb-1">
          Interactive Demo Access
        </div>
        <h2 className="text-[18px] font-semibold text-white">Explore all 6 roles</h2>
        <p className="mt-0.5 text-[12px] text-white/75 mb-4">
          Password: <code className="px-1.5 py-0.5 rounded bg-white/15 text-[#FDB800] text-[11px]">Password@123</code>
        </p>

        <div className="space-y-2.5">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.role}
              type="button"
              disabled={loading}
              onClick={() => handleDemoRole(acc.email)}
              className="w-full text-left px-4 py-3 rounded-[12px] bg-white hover:bg-[#F0F8FC] text-[#041B3D] shadow-sm transition-all flex items-center justify-between gap-3 cursor-pointer group"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-[#041B3D]">{acc.label}</span>
                  <span className="text-[12px] text-[#475569]">• {acc.name}</span>
                </div>
                <div className="text-[12px] text-[#64748B] truncate mt-0.5">{acc.desc}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#F57F4D] group-hover:translate-x-0.5 transition-transform shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
