"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Lock, CheckCircle2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      {done ? (
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-[var(--positive-bg)] text-[var(--positive-text)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-heading text-[18px] font-bold text-[var(--text-primary)]">
              Password updated
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              You can now sign in with your new password.
            </p>
          </div>
          <Link href="/login" className="block">
            <Button className="w-full">Go to Sign In</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {!token && (
            <div className="p-3 rounded-[10px] bg-[var(--warning-bg)] text-[13px] text-[var(--warning-text)]">
              Missing reset token. Please request a new link from Forgot Password.
            </div>
          )}
          {error && (
            <div className="p-3 rounded-[10px] bg-[var(--negative-bg)] text-[13px] text-[var(--negative-text)]">
              {error}
            </div>
          )}
          <Input
            label="New Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter new password"
            required
          />
          <Button type="submit" className="w-full" loading={loading} disabled={!token} icon={<Lock className="w-4 h-4" />}>
            Reset Password
          </Button>
          <Link
            href="/login"
            className="flex items-center justify-center gap-1.5 text-[13px] text-[var(--text-secondary)] hover:text-[var(--brand-primary-text)] pt-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </form>
      )}
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[var(--bg-app)] p-6">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center space-y-1.5">
          <img
            src="/logo-full-light.svg"
            alt="Kombee R&R"
            className="h-9 mx-auto mb-3 object-contain"
          />
          <h1 className="font-heading text-[24px] font-bold text-[var(--text-primary)]">
            Set a new password
          </h1>
          <p className="text-[14px] text-[var(--text-muted)]">
            Choose a strong password of at least 8 characters.
          </p>
        </div>
        <Suspense fallback={<Card><div className="h-40 skeleton-shimmer" /></Card>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
