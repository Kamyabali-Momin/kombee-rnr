"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, AlertCircle, Search, ImagePlus, X, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { EMPTY_STATES } from "@/lib/empty-states";
import {
  ArtworkTheme,
  RecognitionArtworkCard,
} from "@/components/graphics/RecognitionArtwork";
import { useToast } from "@/components/ui/Toast";
import { SessionUser } from "@/lib/auth";

const TEMPLATE_OPTIONS: { key: ArtworkTheme; label: string }[] = [
  { key: "THANK_YOU", label: "Thank You" },
  { key: "TEAMWORK", label: "Great Teamwork" },
  { key: "INNOVATION", label: "Innovation" },
  { key: "BEST_PERFORMER", label: "Best Performer" },
];

export function GiveRecognitionFlow({ user }: { user: SessionUser }) {
  const router = useRouter();
  const { toast } = useToast();
  const [colleagues, setColleagues] = useState<{ id: string; name: string; designation: string | null; avatarInitials?: string | null; department?: { name: string } | null }[]>([]);
  const [values, setValues] = useState<{ id: string; name: string; description: string; colorHex: string }[]>([]);
  const [valuesLoading, setValuesLoading] = useState(true);
  const [recipientId, setRecipientId] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [colleagueSearch, setColleagueSearch] = useState("");
  const [valueId, setValueId] = useState("");
  const [templateTheme, setTemplateTheme] = useState<ArtworkTheme>("THANK_YOU");
  const [message, setMessage] = useState("");
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [points, setPoints] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    recipientId?: string;
    valueId?: string;
    message?: string;
  }>({});

  useEffect(() => {
    if (!pickerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPickerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pickerOpen]);

  useEffect(() => {
    Promise.all([
      fetch("/api/employees?scope=active").then((r) => r.json()),
      fetch("/api/hr/config").then((r) => r.json()),
    ]).then(([emp, cfg]) => {
      // Strictly exclude self from picker (BRD §8)
      const others = (emp.employees || []).filter((e: { id: string }) => e.id !== user.id);
      setColleagues(others);
      setValues(cfg.values || []);
    }).finally(() => setValuesLoading(false));
  }, [user.id]);

  const remainingCap = Math.max(
    0,
    (user.tenant?.monthlyGiverCapPts || 1000) - user.giverCapUsedPts
  );
  const selectedColleague = colleagues.find((c) => c.id === recipientId);
  const selectedValue = values.find((v) => v.id === valueId);
  const filteredColleagues = colleagues.filter((c) => {
    const q = colleagueSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.designation || "").toLowerCase().includes(q) ||
      (c.department?.name || "").toLowerCase().includes(q)
    );
  });

  function handleMediaUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      setError("Unsupported file type. Please upload a PNG, JPG, WebP, or GIF image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be under 2 MB.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setMediaUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const nextErrors: { recipientId?: string; valueId?: string; message?: string } = {};
    if (!recipientId) {
      nextErrors.recipientId = "Please select a colleague to recognise.";
    }
    if (!valueId) {
      nextErrors.valueId = "Please choose a company value.";
    }
    if (!message.trim()) {
      nextErrors.message = "Please write a short appreciation message.";
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/recognitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId, valueId, message, points, mediaUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send recognition.");
        return;
      }
      toast(
        points > 0
          ? `Recognition published! ${points} pts sent to ${selectedColleague?.name}.`
          : `Appreciation published for ${selectedColleague?.name}!`
      );
      router.push("/employee/feed");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Give Recognition"
        subtitle="Appreciate a colleague in under 60 seconds — send 0-pt kudos or attach points from your allowance"
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <Card className="xl:col-span-7 flex flex-col justify-between min-w-0">
          {error && (
            <div className="mb-4 p-3 rounded-[10px] bg-[var(--negative-bg)] text-[13px] text-[var(--negative-text)] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Searchable Employee Picker */}
            <div className="relative">
              <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-1.5">
                1. Who are you recognising? <span className="text-[var(--negative-text)]">*</span>
              </label>
              <button
                type="button"
                onClick={() => setPickerOpen(!pickerOpen)}
                className="w-full min-h-[44px] h-11 px-3 sm:px-3.5 rounded-[10px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#F57F4D] flex items-center justify-between gap-2 text-left cursor-pointer transition-colors overflow-hidden"
              >
                {selectedColleague ? (
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <Avatar name={selectedColleague.name} initials={selectedColleague.avatarInitials} size="sm" />
                    <div className="min-w-0 truncate">
                      <span className="text-[13px] sm:text-[14px] font-medium text-[var(--text-primary)]">
                        {selectedColleague.name}
                      </span>
                      <span className="text-[12px] text-[var(--text-muted)] ml-1.5 hidden sm:inline">
                        {selectedColleague.designation || "Employee"} • {selectedColleague.department?.name || "Team"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <span className="text-[13px] sm:text-[14px] text-[var(--text-muted)] min-w-0 flex-1">
                    Search &amp; select a colleague...
                  </span>
                )}
                <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
              </button>

              {pickerOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setPickerOpen(false)} />
                  <div className="absolute left-0 right-0 mt-1.5 bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] rounded-[12px] shadow-xl z-40 p-2 space-y-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        autoFocus
                        value={colleagueSearch}
                        onChange={(e) => setColleagueSearch(e.target.value)}
                        placeholder="Search by name, role, or department..."
                        className="w-full h-9 pl-9 pr-3 text-[13px] rounded-[8px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] focus:outline-none focus:border-[#F57F4D]"
                      />
                    </div>
                    <div className="max-h-56 overflow-y-auto divide-y divide-[var(--divider)]">
                      {filteredColleagues.length === 0 ? (
                        <EmptyState
                          {...EMPTY_STATES.colleagueSearch}
                          size="compact"
                          bordered={false}
                        />
                      ) : (
                        filteredColleagues.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setRecipientId(c.id);
                          setFieldErrors((prev) => ({ ...prev, recipientId: undefined }));
                          setPickerOpen(false);
                        }}
                            className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-[8px] text-left hover:bg-[var(--bg-hover)] cursor-pointer ${
                              c.id === recipientId ? "[background:var(--bg-active-nav)]" : ""
                            }`}
                          >
                            <Avatar name={c.name} initials={c.avatarInitials} size="sm" />
                            <div className="min-w-0 flex-1">
                              <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                                {c.name}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)] truncate">
                                {c.designation || "Employee"} • {c.department?.name || "Team"}
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
              {fieldErrors.recipientId && (
                <p className="mt-1.5 text-[12px] font-medium text-[var(--negative-text)]">
                  {fieldErrors.recipientId}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-2">
                2. Choose Artwork Card Template
              </label>
              <div className="flex flex-wrap gap-2">
                {TEMPLATE_OPTIONS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTemplateTheme(t.key)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-[10px] text-[12px] font-medium border cursor-pointer transition-colors whitespace-nowrap ${
                      templateTheme === t.key
                        ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)] border-[#F57F4D]"
                        : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-2">
                3. Tag a Company Value <span className="text-[var(--negative-text)]">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {valuesLoading ? (
                  [1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-8 w-28 rounded-full skeleton-shimmer" />
                  ))
                ) : (
                  values.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setValueId(v.id);
                        setFieldErrors((prev) => ({ ...prev, valueId: undefined }));
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium border cursor-pointer transition-colors ${
                        valueId === v.id
                          ? "[background:var(--brand-gradient)] text-white font-semibold border-transparent"
                          : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                      }`}
                    >
                      {v.name}
                    </button>
                  ))
                )}
              </div>
              {fieldErrors.valueId && (
                <p className="mt-1.5 text-[12px] font-medium text-[var(--negative-text)]">
                  {fieldErrors.valueId}
                </p>
              )}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[var(--text-secondary)] mb-2">
                4. Write your appreciation message <span className="text-[var(--negative-text)]">*</span>
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (e.target.value.trim()) {
                    setFieldErrors((prev) => ({ ...prev, message: undefined }));
                  }
                }}
                placeholder="Be specific about what they did and the impact it created..."
                className="w-full p-3.5 text-[14px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px] focus:outline-none focus:border-[var(--brand-primary)]"
              />
              {fieldErrors.message && (
                <p className="mt-1.5 text-[12px] font-medium text-[var(--negative-text)]">
                  {fieldErrors.message}
                </p>
              )}
            </div>

            {/* Optional Image or GIF Attachment */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[13px] font-medium text-[var(--text-secondary)]">
                  Attach Image or GIF (Optional)
                </label>
                <span className="text-[11px] text-[var(--text-muted)]">PNG, JPG, WebP, GIF • Max 2 MB</span>
              </div>
              {mediaUrl ? (
                <div className="relative rounded-[12px] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-app)]">
                  <img src={mediaUrl} alt="Attached preview" className="w-full max-h-40 object-cover" />
                  <button
                    type="button"
                    onClick={() => setMediaUrl(null)}
                    aria-label="Remove attachment"
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#041B3D]/80 text-white flex items-center justify-center hover:bg-[#041B3D] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 h-11 px-4 rounded-[10px] border border-dashed border-[var(--border-subtle)] hover:border-[#F57F4D] bg-[var(--bg-surface)] text-[13px] text-[var(--text-secondary)] cursor-pointer transition-colors">
                  <ImagePlus className="w-4 h-4 text-[#F57F4D]" />
                  <span>Upload celebration photo or GIF</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleMediaUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div>
              <div className="flex flex-col min-[420px]:flex-row min-[420px]:items-center justify-between gap-1 mb-2">
                <label className="text-[13px] font-medium text-[var(--text-secondary)]">
                  5. Attach Points (Optional)
                </label>
                <span className="text-[12px] text-[var(--text-muted)]">
                  Remaining monthly allowance: <strong>{remainingCap} pts</strong>
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[0, 100, 250, 500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={amt > remainingCap}
                    onClick={() => setPoints(amt)}
                    className={`h-[42px] rounded-[10px] text-[13px] font-medium border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      points === amt
                        ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)] border-[#F57F4D]"
                        : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]"
                    }`}
                  >
                    {amt === 0 ? "0 pts (Kudos)" : `+${amt} pts`}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" loading={submitting} icon={<Award className="w-4 h-4" />}>
              Publish Recognition
            </Button>
          </form>
        </Card>

        {/* Live Custom Artwork Preview — Sticky & Compact (No Empty Whitespace) */}
        <Card className="xl:col-span-5 xl:sticky xl:top-[132px] flex flex-col gap-5 min-w-0">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Live Recognition Card Preview
              </span>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full [background:var(--brand-gradient-tint)] text-[var(--brand-primary-text)] whitespace-nowrap shrink-0">
                Public Feed
              </span>
            </div>

            {/* Simulated Social Post Header */}
            <div className="flex items-center gap-3 pt-1">
              <Avatar name={user.name} initials={user.avatarInitials} size="md" />
              <div className="min-w-0">
                <div className="text-[13px] text-[var(--text-primary)] truncate">
                  <span className="font-semibold">{user.name}</span>{" "}
                  <span className="text-[var(--text-secondary)]">recognised</span>{" "}
                  <span className="font-semibold">{selectedColleague?.name || "Colleague"}</span>
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {selectedColleague?.department?.name || "Company Feed"} • Just now
                </div>
              </div>
            </div>

            <RecognitionArtworkCard
              theme={templateTheme}
              recipientName={selectedColleague?.name || "Colleague Name"}
              valueName={selectedValue?.name || "Company Value"}
              points={points}
              dateLabel="Just now"
            />

            <p className="text-[14px] leading-[22px] text-[var(--text-primary)] min-h-[72px] p-3.5 rounded-[12px] bg-[var(--bg-app)] border border-[var(--border-subtle)]">
              {message || "Your appreciation message will appear here as you type..."}
            </p>

            {/* Simulated Feed Reactions & Comment Row */}
            <div className="flex items-center justify-between gap-2 pt-1 text-[12px] text-[var(--text-muted)]">
              <div className="flex items-center gap-1.5">
                {["👏", "🎉", "❤️", "🚀"].map((emoji) => (
                  <span
                    key={emoji}
                    className="w-7 h-7 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[13px] select-none"
                  >
                    {emoji}
                  </span>
                ))}
              </div>
              <span>0 comments</span>
            </div>

            {mediaUrl && (
              <div className="overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-app)]">
                <img src={mediaUrl} alt="Preview attachment" className="w-full max-h-40 object-cover" />
              </div>
            )}
          </div>

          <div className="space-y-3 pt-3 border-t border-[var(--divider)]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-[10px] bg-[var(--bg-app)] min-w-0">
                <div className="text-[11px] text-[var(--text-muted)]">Template</div>
                <div className="text-[12px] font-semibold text-[var(--text-primary)] mt-0.5 break-words">
                  {TEMPLATE_OPTIONS.find((t) => t.key === templateTheme)?.label}
                </div>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[var(--bg-app)] min-w-0">
                <div className="text-[11px] text-[var(--text-muted)]">Value</div>
                <div className="text-[12px] font-semibold text-[var(--text-primary)] mt-0.5 break-words">
                  {selectedValue?.name || "—"}
                </div>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[var(--bg-app)] min-w-0">
                <div className="text-[11px] text-[var(--text-muted)]">Reward</div>
                <div className="text-[12px] font-semibold text-[var(--brand-primary-text)] mt-0.5 tabular-nums">
                  {points > 0 ? `+${points} pts` : "0 pts"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
              <CheckCircle2 className="w-4 h-4 text-[var(--positive-text)] shrink-0" />
              <span>Publishes immediately to the company social feed &amp; notifies your colleague.</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
