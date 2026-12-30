"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, MessageCircle, Send, Cake, Trophy, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { HeaderActions } from "@/components/ui/HeaderActions";
import { Avatar } from "@/components/ui/Avatar";
import {
  RecognitionArtworkCard,
  resolveArtworkTheme,
} from "@/components/graphics/RecognitionArtwork";
import { EmptyState } from "@/components/ui/EmptyState";
import { EMPTY_STATES } from "@/lib/empty-states";
import { useToast } from "@/components/ui/Toast";
import { formatDate, formatPoints } from "@/lib/format";
import { cachedFetch, getCached } from "@/lib/client-cache";

function formatRelativeTime(dateInput: string) {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(dateInput).getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return formatDate(dateInput);
}

interface FeedItem {
  id: string;
  type: string;
  title: string | null;
  message: string;
  points: number;
  mediaUrl: string | null;
  createdAt: string;
  sender: { id: string; name: string; designation: string | null; avatarInitials: string | null } | null;
  recipient: {
    id: string;
    name: string;
    designation: string | null;
    avatarInitials: string | null;
    department: { name: string } | null;
  };
  value: { id: string; name: string; colorHex: string } | null;
  reactions: { id: string; emoji: string; userId: string }[];
  comments: { id: string; body: string; createdAt: string; user: { name: string; avatarInitials: string | null } }[];
}

const EMOJIS = ["👏", "🎉", "❤️", "🚀"];

export function RecognitionFeed({ initialScope = "all" }: { initialScope?: "all" | "mine" | "received" | "sent" }) {
  const { toast } = useToast();
  const [scope, setScope] = useState<"all" | "mine" | "received" | "sent">(initialScope);
  const [valueFilter, setValueFilter] = useState<string>("");
  const getFeedUrl = (s: "all" | "mine" | "received" | "sent", vId: string) => {
    if (s === "all" && !vId) return "/api/recognitions";
    const qs = new URLSearchParams({ scope: s });
    if (vId) qs.set("valueId", vId);
    return `/api/recognitions?${qs.toString()}`;
  };
  const initialKey = getFeedUrl(initialScope, "");
  const [items, setItems] = useState<FeedItem[]>(
    () => (getCached<{ recognitions?: FeedItem[] }>(initialKey)?.recognitions) || []
  );
  const [values, setValues] = useState<{ id: string; name: string }[]>(
    () => (getCached<{ values?: { id: string; name: string }[] }>("/api/hr/config")?.values) || []
  );
  const [loading, setLoading] = useState(() => !getCached(initialKey));
  const [commentText, setCommentText] = useState<Record<string, string>>({});

  async function loadFeed(s = scope, vId = valueFilter) {
    const url = getFeedUrl(s, vId);
    const cached = getCached<{ recognitions?: FeedItem[] }>(url);
    if (cached?.recognitions) {
      setItems(cached.recognitions);
      setLoading(false);
    } else {
      setLoading(true);
    }
    try {
      const recRes = await cachedFetch<{ recognitions?: FeedItem[] }>(url);
      setItems(recRes.recognitions || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (values.length) return;
    cachedFetch<{ values?: { id: string; name: string }[] }>("/api/hr/config")
      .then((cfgRes) => {
        if (cfgRes?.values) setValues(cfgRes.values);
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    loadFeed(scope, valueFilter);
  }, [scope, valueFilter]);

  async function handleReact(id: string, emoji: string) {
    const res = await fetch(`/api/recognitions/${id}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "react", emoji }),
    });
    if (res.ok) loadFeed(scope, valueFilter);
  }

  async function handleComment(e: React.FormEvent, id: string) {
    e.preventDefault();
    const text = commentText[id]?.trim();
    if (!text) return;
    const res = await fetch(`/api/recognitions/${id}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "comment", comment: text }),
    });
    if (res.ok) {
      setCommentText((prev) => ({ ...prev, [id]: "" }));
      toast("Comment posted");
      loadFeed(scope, valueFilter);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={scope === "all" ? "Social Recognition Feed" : "My Recognitions"}
        subtitle={
          scope === "all"
            ? "Celebrate colleagues, react to milestones, and share appreciation across teams"
            : "View recognitions you have received and sent across your organisation"
        }
        showUtilities={false}
        action={
          <div className="flex items-center gap-[10px]">
            <Button
              variant="outline"
              size="md"
              className="h-[42px] rounded-[10px]"
              icon={<RefreshCw className="w-4 h-4" />}
              onClick={() => loadFeed(scope, valueFilter)}
            >
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <HeaderActions />
          </div>
        }
      />

      {/* Compact Horizontal Filter Bar below xl (keeps first post visible at 768x992 & 1040x800) */}
      <div className="xl:hidden flex flex-wrap items-center gap-2">
        {[
          { key: "all", label: "All Kudos" },
          { key: "mine", label: "My Recognitions" },
          { key: "received", label: "Received" },
          { key: "sent", label: "Sent by Me" },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setScope(t.key as "all" | "mine" | "received" | "sent")}
            className={`px-3 h-9 rounded-full text-[12px] font-semibold border cursor-pointer transition-colors whitespace-nowrap ${scope === t.key
                ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)] border-[#F57F4D]"
                : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
              }`}
          >
            {t.label}
          </button>
        ))}
        <span className="h-5 w-px bg-[var(--divider)] mx-0.5 hidden sm:inline-block" aria-hidden="true" />
        {values.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setValueFilter(valueFilter === v.id ? "" : v.id)}
            className={`px-2.5 h-8 rounded-full text-[12px] font-medium border cursor-pointer transition-colors whitespace-nowrap ${valueFilter === v.id
                ? "[background:var(--brand-gradient)] text-white font-semibold border-transparent"
                : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
              }`}
          >
            {v.name}
          </button>
        ))}
      </div>

      {/* Balanced 3-Column Social Workspace — 3-col on xl+ so 1040px stays spacious */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Rail: Pinned Feed Scope & Company Values Filter (Desktop xl+) */}
        <aside className="hidden xl:block xl:col-span-3 space-y-4 xl:sticky xl:top-[132px] xl:self-start xl:max-h-[calc(100dvh-148px)] xl:overflow-y-auto no-scrollbar min-w-0">
          <Card padding="sm" className="space-y-3">
            <div className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Feed View
            </div>
            <div className="flex flex-col gap-1">
              {[
                { key: "all", label: "All Company Kudos" },
                { key: "mine", label: "My Recognitions" },
                { key: "received", label: "Recognitions Received" },
                { key: "sent", label: "Sent by Me" },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setScope(t.key as "all" | "mine" | "received" | "sent")}
                  className={`w-full text-left px-3 h-9 rounded-[8px] text-[13px] font-medium cursor-pointer transition-colors ${scope === t.key
                      ? "[background:var(--bg-active-nav)] text-[var(--brand-primary-text)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </Card>

          <Card padding="sm" className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Company Values
              </span>
              {valueFilter && (
                <button
                  onClick={() => setValueFilter("")}
                  className="text-[11px] text-[var(--brand-primary-text)] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {values.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setValueFilter(valueFilter === v.id ? "" : v.id)}
                  className={`px-2.5 py-1 rounded-full text-[12px] font-medium border cursor-pointer transition-colors ${valueFilter === v.id
                      ? "[background:var(--brand-gradient)] text-white font-semibold border-transparent"
                      : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-hover)]"
                    }`}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </Card>
        </aside>

        {/* Center Rail: Natural Smooth-Scrolling Recognition Feed */}
        <div className="xl:col-span-6 space-y-4 min-w-0">
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="skeleton-shimmer h-64" />
              ))}
            </div>
          ) : items.length === 0 ? (
            scope !== "all" || valueFilter ? (
              <EmptyState
                {...EMPTY_STATES.feedFiltered}
                action={
                  <Button
                    variant="outline"
                    onClick={() => {
                      setScope("all");
                      setValueFilter("");
                      loadFeed("all", "");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                {...EMPTY_STATES.feedEmpty}
                action={
                  <Link href="/employee/recognise">
                    <Button icon={<Award className="w-4 h-4" />}>Give Recognition</Button>
                  </Link>
                }
              />
            )
          ) : (
            items.map((item) => {
              const artworkTheme = resolveArtworkTheme(item.type, item.value?.name);
              return (
                <Card key={item.id} className="space-y-4">
                  {/* Post Header */}
                  <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2.5 sm:gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-full [background:var(--brand-gradient-tint)] text-[var(--brand-primary-text)] font-semibold text-[13px] flex items-center justify-center shrink-0 border border-[var(--border-subtle)]">
                        {item.sender?.avatarInitials ||
                          (item.sender ? item.sender.name.slice(0, 2).toUpperCase() : "AC")}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] sm:text-[14px] leading-snug text-[var(--text-primary)]">
                          <span className="font-semibold">
                            {item.sender?.name || "Automated Celebration"}
                          </span>{" "}
                          <span className="text-[var(--text-secondary)]">recognised</span>{" "}
                          <span className="font-semibold">{item.recipient.name}</span>
                        </div>
                        <div className="text-[12px] text-[var(--text-muted)]">
                          {item.recipient.department?.name || "Acme Tech"} • {formatRelativeTime(item.createdAt)}
                        </div>
                      </div>
                    </div>
                    {item.points > 0 ? (
                      <Badge variant="success">+{formatPoints(item.points)}</Badge>
                    ) : (
                      <Badge variant="neutral">Appreciation (0 pts)</Badge>
                    )}
                  </div>

                  {/* Custom Designed Recognition Artwork Card */}
                  <RecognitionArtworkCard
                    theme={artworkTheme}
                    recipientName={item.recipient.name}
                    awardTitle={item.title}
                    valueName={item.value?.name}
                    points={item.points}
                    dateLabel={formatDate(item.createdAt)}
                  />

                  {/* Message */}
                  <p className="text-[15px] leading-[24px] text-[var(--text-primary)]">
                    {item.message}
                  </p>

                  {/* Optional Attached Image / GIF */}
                  {item.mediaUrl && (
                    <div className="overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-app)] max-h-72">
                      <img
                        src={item.mediaUrl}
                        alt="Recognition attachment"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full max-h-72 object-cover"
                      />
                    </div>
                  )}

                  {/* Reactions & Comments Bar */}
                  <div className="pt-3 border-t border-[var(--divider)] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      {EMOJIS.map((emoji) => {
                        const count = item.reactions.filter((r) => r.emoji === emoji).length;
                        return (
                          <button
                            key={emoji}
                            onClick={() => handleReact(item.id, emoji)}
                            className="px-2.5 h-8 rounded-full border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] bg-[var(--bg-surface)] text-[13px] inline-flex items-center gap-1 cursor-pointer transition-transform active:scale-95"
                          >
                            <span>{emoji}</span>
                            {count > 0 && (
                              <span className="text-[12px] font-semibold text-[var(--text-primary)] tabular-nums">
                                {count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <div className="text-[12px] text-[var(--text-muted)] inline-flex items-center gap-1.5">
                      <MessageCircle className="w-4 h-4" />
                      <span>
                        {item.comments.length} {item.comments.length === 1 ? "comment" : "comments"}
                      </span>
                    </div>
                  </div>

                  {/* Comments List */}
                  {item.comments.length > 0 && (
                    <div className="space-y-2 bg-[var(--bg-app)] p-3 rounded-[10px]">
                      {item.comments.map((c) => (
                        <div key={c.id} className="text-[13px] flex items-center gap-2">
                          <Avatar name={c.user.name} initials={c.user.avatarInitials} size="sm" />
                          <div>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {c.user.name}:
                            </span>{" "}
                            <span className="text-[var(--text-secondary)]">{c.body}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Comment */}
                  <form onSubmit={(e) => handleComment(e, item.id)} className="flex gap-2">
                    <input
                      type="text"
                      value={commentText[item.id] || ""}
                      onChange={(e) => setCommentText((p) => ({ ...p, [item.id]: e.target.value }))}
                      placeholder="Write a congratulatory comment..."
                      className="flex-1 h-10 px-3.5 text-[13px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[10px] focus:outline-none focus:border-[var(--brand-primary)]"
                    />
                    <Button type="submit" size="sm" variant="outline" icon={<Send className="w-3.5 h-3.5" />}>
                      Reply
                    </Button>
                  </form>
                </Card>
              );
            })
          )}
        </div>

        {/* Right Rail: Pinned Celebrations & Rewards Shortcuts */}
        <aside className="xl:col-span-3 space-y-4 xl:sticky xl:top-[132px] xl:self-start xl:max-h-[calc(100dvh-148px)] xl:overflow-y-auto no-scrollbar min-w-0">
          <Card padding="sm" className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)]">
                <Cake className="w-4 h-4 text-[#F57F4D]" />
                <span>Celebrations</span>
              </div>
              <Link href="/employee/celebrations" className="text-[12px] text-[var(--brand-primary-text)] hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-2.5 text-[12px]">
              {/* Birthday Celebration Mini Banner Card */}
              <div className="relative overflow-hidden p-3 rounded-[12px] border border-[var(--border-subtle)] flex items-center gap-2.5 bg-[#FDF5F3]">
                <img
                  src="/images/recognitions/artwork-birthday.jpg"
                  alt="Birthday Celebration"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(255, 250, 248, 0.94) 0%, rgba(255, 250, 248, 0.72) 58%, rgba(255, 250, 248, 0.10) 100%)",
                  }}
                />
                <Avatar name="Ananya Sharma" size="sm" className="relative z-10" />
                <div className="relative z-10 min-w-0">
                  <div className="font-semibold text-[#041B3D] truncate">Ananya Sharma</div>
                  <div className="text-[#475569] truncate">Birthday today • +500 pts</div>
                </div>
              </div>

              {/* Work Anniversary Celebration Mini Banner Card */}
              <div className="relative overflow-hidden p-3 rounded-[12px] border border-[var(--border-subtle)] flex items-center gap-2.5 bg-[#FCF8EE]">
                <img
                  src="/images/recognitions/artwork-anniversary.jpg"
                  alt="Work Anniversary"
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none select-none"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(255, 252, 244, 0.94) 0%, rgba(255, 252, 244, 0.72) 58%, rgba(255, 252, 244, 0.10) 100%)",
                  }}
                />
                <Avatar name="Rohan Kulkarni" size="sm" className="relative z-10" />
                <div className="relative z-10 min-w-0">
                  <div className="font-semibold text-[#041B3D] truncate">Rohan Kulkarni</div>
                  <div className="text-[#475569] truncate">5-Year Work Anniversary</div>
                </div>
              </div>
            </div>
          </Card>

          <Card padding="sm" className="space-y-2.5">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)]">
              <Trophy className="w-4 h-4 text-[#FDB800]" />
              <span>Quick Links</span>
            </div>
            <div className="flex flex-col gap-1.5 text-[13px]">
              <Link href="/employee/wallet" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary-text)]">
                → View My Points Wallet
              </Link>
              <Link href="/employee/marketplace" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary-text)]">
                → Browse Gift Card Marketplace
              </Link>
              <Link href="/employee/achievements" className="text-[var(--text-secondary)] hover:text-[var(--brand-primary-text)]">
                → Badges &amp; Challenges
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
