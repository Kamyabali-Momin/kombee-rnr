"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [sandboxUrl, setSandboxUrl] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSandboxUrl("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send reset link.");
        return;
      }
      setMessage(data.message);
      if (data.sandboxResetUrl) setSandboxUrl(data.sandboxResetUrl);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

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
            Forgot your password?
          </h1>
          <p className="text-[14px] text-[var(--text-muted)]">
            Enter your work email and we&apos;ll send you a reset link.
          </p>
        </div>

        <Card>
          {message ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-[10px] bg-[var(--positive-bg)] text-[13px] text-[var(--positive-text)] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
              {sandboxUrl && (
                <div className="p-3.5 rounded-[10px] bg-[var(--bg-surface-secondary)] border border-[var(--border-subtle)] space-y-2 text-[12px] text-[var(--text-secondary)]">
                  <div>
                    <strong>Sandbox mode:</strong> Email provider (SMTP) is not configured yet. Open the link below to reset your password directly:
                  </div>
                  <Link
                    href={sandboxUrl}
                    className="inline-flex font-semibold text-[var(--brand-primary-text)] underline break-all"
                  >
                    Open Reset Password Link →
                  </Link>
                </div>
              )}
              <Link href="/login" className="block">
                <Button variant="outline" className="w-full" icon={<ArrowLeft className="w-4 h-4" />}>
                  Back to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-[10px] bg-[var(--negative-bg)] text-[13px] text-[var(--negative-text)]">
                  {error}
                </div>
              )}
              <Input
                label="Work Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
              />
              <Button type="submit" className="w-full" loading={loading} icon={<Mail className="w-4 h-4" />}>
                Send Reset Link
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
      </div>
    </div>
  );
}
