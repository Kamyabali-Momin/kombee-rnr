"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";

export interface NotificationPrefsState {
  prefEmail: boolean;
  prefSms: boolean;
  prefPush: boolean;
  prefInApp: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  preferredLanguage: string;
}

interface DisplaySettings {
  density: "comfortable" | "compact";
  weekStartsOn: "monday" | "sunday";
  timeFormat: "24h" | "12h";
  reduceMotion: boolean;
  showCollapsedLabels: boolean;
  lockCollapsedSidebar: boolean;
}

const DEFAULT_DISPLAY: DisplaySettings = {
  density: "comfortable",
  weekStartsOn: "monday",
  timeFormat: "24h",
  reduceMotion: false,
  showCollapsedLabels: true,
  lockCollapsedSidebar: false,
};

const STORAGE_KEY = "kombee-display-prefs";

function applyDisplaySettings(s: DisplaySettings) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-density", s.density);
  document.documentElement.setAttribute("data-reduce-motion", s.reduceMotion ? "true" : "false");
  document.documentElement.setAttribute(
    "data-sidebar-labels",
    s.showCollapsedLabels ? "true" : "false"
  );
  document.documentElement.setAttribute(
    "data-sidebar-locked",
    s.lockCollapsedSidebar ? "true" : "false"
  );
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[24px] w-[42px] shrink-0 items-center rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4764D] ${
        checked ? "bg-[#D4764D]" : "bg-[#CBD5E1]"
      }`}
    >
      <span
        className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow-xs transition-transform duration-150 ${
          checked ? "translate-x-[21px]" : "translate-x-[3px]"
        }`}
      />
    </button>
  );
}

function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (val: T) => void;
}) {
  return (
    <div className="inline-flex items-center p-0.5 rounded-[10px] bg-[var(--bg-hover)] border border-[var(--border-subtle)] shrink-0">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1.5 rounded-[8px] text-[12.5px] font-medium transition-all duration-150 cursor-pointer whitespace-nowrap ${
              active
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function AppearancePreferences({
  prefs,
  setPrefs,
  savePrefs,
}: {
  prefs: NotificationPrefsState;
  setPrefs: React.Dispatch<React.SetStateAction<NotificationPrefsState>>;
  savePrefs: (e: React.FormEvent) => void;
}) {
  const { theme, toggleTheme } = useTheme();
  const [display, setDisplay] = useState<DisplaySettings>(DEFAULT_DISPLAY);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = { ...DEFAULT_DISPLAY, ...JSON.parse(raw) };
        setDisplay(parsed);
        applyDisplaySettings(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function updateDisplay<K extends keyof DisplaySettings>(key: K, value: DisplaySettings[K]) {
    setDisplay((prev) => {
      const next = { ...prev, [key]: value };
      applyDisplaySettings(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event("kombee-display-prefs-change"));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  return (
    <div className="w-full space-y-5">
      {/* 1. Theme Card */}
      <section className="surface-card p-5 sm:p-6">
        <h2 className="font-heading text-[15px] font-semibold text-[var(--text-primary)] mb-4">
          Theme
        </h2>
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap gap-4">
          {/* Light Theme Preview Card */}
          <button
            type="button"
            onClick={() => theme === "dark" && toggleTheme()}
            className={`group w-full sm:w-[216px] rounded-[12px] overflow-hidden text-left transition-all duration-150 cursor-pointer border-2 ${
              theme === "light"
                ? "border-[#D4764D] shadow-[0_0_0_3px_rgba(212,118,77,0.12)]"
                : "border-[var(--border-subtle)] hover:border-[var(--border-panel)]"
            }`}
          >
            <div className="h-[104px] bg-[#F4F5F7] p-2.5 flex gap-2">
              <div className="w-[34px] h-full rounded-[6px] bg-white border border-[#E5E7EB]" />
              <div className="flex-1 flex flex-col gap-2">
                <div className="h-[16px] rounded-[5px] bg-white border border-[#E5E7EB]" />
                <div className="flex-1 rounded-[6px] bg-white border border-[#E5E7EB]" />
              </div>
            </div>
            <div className="px-3.5 py-2.5 bg-[var(--bg-surface)] border-t border-[var(--divider)] flex items-center justify-between">
              <span className="text-[13.5px] font-medium text-[var(--text-primary)]">Light</span>
              {theme === "light" && (
                <span className="w-2.5 h-2.5 rounded-full bg-[#D4764D]" aria-hidden="true" />
              )}
            </div>
          </button>

          {/* Dark Theme Preview Card */}
          <button
            type="button"
            onClick={() => theme === "light" && toggleTheme()}
            className={`group w-full sm:w-[216px] rounded-[12px] overflow-hidden text-left transition-all duration-150 cursor-pointer border-2 ${
              theme === "dark"
                ? "border-[#D4764D] shadow-[0_0_0_3px_rgba(212,118,77,0.18)]"
                : "border-[var(--border-subtle)] hover:border-[var(--border-panel)]"
            }`}
          >
            <div className="h-[104px] bg-[#0E131F] p-2.5 flex gap-2">
              <div className="w-[34px] h-full rounded-[6px] bg-[#181F2E] border border-[#273145]" />
              <div className="flex-1 flex flex-col gap-2">
                <div className="h-[16px] rounded-[5px] bg-[#181F2E] border border-[#273145]" />
                <div className="flex-1 rounded-[6px] bg-[#181F2E] border border-[#273145]" />
              </div>
            </div>
            <div className="px-3.5 py-2.5 bg-[var(--bg-surface)] border-t border-[var(--divider)] flex items-center justify-between">
              <span className="text-[13.5px] font-medium text-[var(--text-primary)]">Dark</span>
              {theme === "dark" && (
                <span className="w-2.5 h-2.5 rounded-full bg-[#D4764D]" aria-hidden="true" />
              )}
            </div>
          </button>
        </div>
      </section>

      {/* 2. Display Card */}
      <section className="surface-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--divider)]">
          <h2 className="font-heading text-[15px] font-semibold text-[var(--text-primary)]">
            Display
          </h2>
        </div>

        <div className="divide-y divide-[var(--divider)]">
          <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[14px] font-medium text-[var(--text-primary)]">Density</div>
              <div className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                Compact shows more rows in lists and tables
              </div>
            </div>
            <SegmentedControl
              value={display.density}
              onChange={(v) => updateDisplay("density", v)}
              options={[
                { value: "comfortable", label: "Comfortable" },
                { value: "compact", label: "Compact" },
              ]}
            />
          </div>

          <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-[14px] font-medium text-[var(--text-primary)]">
              Week starts on
            </div>
            <SegmentedControl
              value={display.weekStartsOn}
              onChange={(v) => updateDisplay("weekStartsOn", v)}
              options={[
                { value: "monday", label: "Monday" },
                { value: "sunday", label: "Sunday" },
              ]}
            />
          </div>

          <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-[14px] font-medium text-[var(--text-primary)]">Time format</div>
            <SegmentedControl
              value={display.timeFormat}
              onChange={(v) => updateDisplay("timeFormat", v)}
              options={[
                { value: "24h", label: "24-hour" },
                { value: "12h", label: "12-hour" },
              ]}
            />
          </div>

          <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[14px] font-medium text-[var(--text-primary)]">
                Reduce motion
              </div>
              <div className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                Minimise animations and transitions
              </div>
            </div>
            <ToggleSwitch
              checked={display.reduceMotion}
              onChange={(v) => updateDisplay("reduceMotion", v)}
              label="Reduce motion"
            />
          </div>
        </div>
      </section>

      {/* 3. Navigation & Sidebar Card */}
      <section className="surface-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--divider)]">
          <h2 className="font-heading text-[15px] font-semibold text-[var(--text-primary)]">
            Navigation &amp; sidebar
          </h2>
          <p className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
            Control how the collapsible left navigation behaves on desktop.
          </p>
        </div>

        <div className="divide-y divide-[var(--divider)]">
          <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[14px] font-medium text-[var(--text-primary)]">
                Lock collapsed sidebar
              </div>
              <div className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                Keep the navigation permanently in compact icon view and hide the expand toggle
              </div>
            </div>
            <ToggleSwitch
              checked={display.lockCollapsedSidebar}
              onChange={(v) => updateDisplay("lockCollapsedSidebar", v)}
              label="Lock collapsed sidebar"
            />
          </div>
        </div>
      </section>

      {/* 4. Notifications Card */}
      <form onSubmit={savePrefs} className="space-y-5">
        <section className="surface-card overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-[var(--divider)]">
            <h2 className="font-heading text-[15px] font-semibold text-[var(--text-primary)]">
              Notifications
            </h2>
            <p className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
              Choose delivery channels and quiet hours for your alerts.
            </p>
          </div>

          <div className="divide-y divide-[var(--divider)]">
            <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-[14px] font-medium text-[var(--text-primary)]">
                  Email notifications
                </div>
                <div className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                  Receive recognition alerts and voucher codes by email
                </div>
              </div>
              <ToggleSwitch
                checked={prefs.prefEmail}
                onChange={(v) => setPrefs((p) => ({ ...p, prefEmail: v }))}
                label="Email notifications"
              />
            </div>

            <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-[14px] font-medium text-[var(--text-primary)]">
                  SMS voucher delivery alerts
                </div>
                <div className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                  Get instant SMS confirmation when vouchers are delivered
                </div>
              </div>
              <ToggleSwitch
                checked={prefs.prefSms}
                onChange={(v) => setPrefs((p) => ({ ...p, prefSms: v }))}
                label="SMS voucher delivery alerts"
              />
            </div>

            <div className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-[14px] font-medium text-[var(--text-primary)]">
                  In-app inbox alerts
                </div>
                <div className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
                  Show unread notifications inside the Kombee R&amp;R header bell
                </div>
              </div>
              <ToggleSwitch
                checked={prefs.prefInApp}
                onChange={(v) => setPrefs((p) => ({ ...p, prefInApp: v }))}
                label="In-app inbox alerts"
              />
            </div>

            <div className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-1.5">
                  Quiet hours start
                </label>
                <input
                  type="time"
                  value={prefs.quietHoursStart}
                  onChange={(e) => setPrefs((p) => ({ ...p, quietHoursStart: e.target.value }))}
                  className="w-full h-10 px-3 text-[13.5px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px] text-[var(--text-primary)] focus:outline-none focus:border-[#D4764D]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-1.5">
                  Quiet hours end
                </label>
                <input
                  type="time"
                  value={prefs.quietHoursEnd}
                  onChange={(e) => setPrefs((p) => ({ ...p, quietHoursEnd: e.target.value }))}
                  className="w-full h-10 px-3 text-[13.5px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px] text-[var(--text-primary)] focus:outline-none focus:border-[#D4764D]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 5. Preferred Language Card (Separate) */}
        <section className="surface-card overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-[var(--divider)]">
            <h2 className="font-heading text-[15px] font-semibold text-[var(--text-primary)]">
              Preferred language
            </h2>
            <p className="text-[12.5px] text-[var(--text-muted)] mt-0.5">
              Choose the display language for your Kombee R&amp;R portal.
            </p>
          </div>

          <div className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="w-full sm:max-w-xs">
              <Select
                label="Display language"
                value={prefs.preferredLanguage}
                onChange={(e) => setPrefs((p) => ({ ...p, preferredLanguage: e.target.value }))}
              >
                <option value="en">English (India)</option>
                <option value="hi">हिन्दी (Hindi — Coming Soon)</option>
              </Select>
            </div>
            <Button type="submit">Save Preferences</Button>
          </div>
        </section>
      </form>
    </div>
  );
}
