"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, MessageCircle, Send } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { formatDateTime, formatPoints } from "@/lib/format";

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

export function RecognitionFeed({ initialScope = "all" }: { initialScope?: "all" | "received" | "sent" }) {
  const { toast } = useToast();
  const [scope, setScope] = useState<"all" | "received" | "sent">(initialScope);
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState<Record<string, string>>({});

  async function loadFeed(s = scope) {
    setLoading(true);
    try {
      const res = await fetch(`/api/recognitions?scope=${s}`);
      const data = await res.json();
      setItems(data.recognitions || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFeed(scope);
  }, [scope]);

  async function handleReact(id: string, emoji: string) {
    const res = await fetch(`/api/recognitions/${id}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "react", emoji }),
    });
    if (res.ok) loadFeed(scope);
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
      loadFeed(scope);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={scope === "all" ? "Social Recognition Feed" : "My Recognitions"}
        subtitle="Celebrate peers, react to milestones, and share appreciation across teams"
        action={
          <Link href="/employee/recognise">
            <Button icon={<Sparkles className="w-4 h-4" />}>Give Recognition</Button>
          </Link>
        }
      />

      {/* Scope Tabs */}
      <div className="inline-flex p-1 bg-[#F2F4F7] rounded-[8px] gap-1">
        {[
          { key: "all", label: "Company Feed" },
          { key: "received", label: "Received" },
          { key: "sent", label: "Sent by Me" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setScope(t.key as "all" | "received" | "sent")}
            className={`px-3.5 h-8 rounded-[6px] text-[13px] font-medium cursor-pointer transition-colors ${
              scope === t.key ? "bg-white text-[#101828] shadow-xs" : "text-[#475467]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Feed Cards */}
      <div className="space-y-4">
        {loading ? (
          <Card>Loading recognitions...</Card>
        ) : items.length === 0 ? (
          <Card className="text-center py-10">
            <p className="text-[14px] text-[#667085]">No recognitions in this view yet.</p>
          </Card>
        ) : (
          items.map((item) => (
            <Card key={item.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#F0EEFF] text-[#5B4FE9] font-semibold text-[13px] flex items-center justify-center shrink-0">
                    {item.recipient.avatarInitials || item.recipient.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-[14px] text-[#101828]">
                      <span className="font-semibold">{item.recipient.name}</span>{" "}
                      <span className="text-[#667085]">recognised by</span>{" "}
                      <span className="font-semibold">{item.sender?.name || "Automated Celebration"}</span>
                    </div>
                    <div className="text-[12px] text-[#667085]">
                      {item.recipient.department?.name || "Acme Tech"} • {formatDateTime(item.createdAt)}
                    </div>
                  </div>
                </div>
                {item.points > 0 ? (
                  <Badge variant="success">+{formatPoints(item.points)}</Badge>
                ) : (
                  <Badge variant="neutral">Appreciation (0 pts)</Badge>
                )}
              </div>

              {item.title && (
                <div className="mt-3 text-[15px] font-semibold text-[#101828]">{item.title}</div>
              )}
              <p className="mt-2.5 text-[14px] leading-[22px] text-[#344054]">{item.message}</p>

              {item.mediaUrl && (
                <div className="mt-3 rounded-[10px] overflow-hidden border border-[#E4E7EC] max-w-sm">
                  <img src={item.mediaUrl} alt="Recognition media" className="w-full h-40 object-cover" />
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {item.value && <Badge variant="primary">{item.value.name}</Badge>}
                <Badge variant="neutral">{item.type.replace("_", " ")}</Badge>
              </div>

              {/* Reactions & Comments */}
              <div className="mt-4 pt-3 border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {EMOJIS.map((emoji) => {
                    const count = item.reactions.filter((r) => r.emoji === emoji).length;
                    return (
                      <button
                        key={emoji}
                        onClick={() => handleReact(item.id, emoji)}
                        className="px-2.5 h-8 rounded-full border border-[#E4E7EC] hover:border-[#5B4FE9] bg-[#F9FAFB] text-[13px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{emoji}</span>
                        {count > 0 && <span className="text-[12px] font-medium text-[#344054]">{count}</span>}
                      </button>
                    );
                  })}
                </div>
                <div className="text-[12px] text-[#667085] inline-flex items-center gap-1">
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{item.comments.length} comments</span>
                </div>
              </div>

              {item.comments.length > 0 && (
                <div className="mt-3 space-y-2 bg-[#F7F8FA] p-3 rounded-[8px]">
                  {item.comments.map((c) => (
                    <div key={c.id} className="text-[13px]">
                      <span className="font-semibold text-[#101828]">{c.user.name}:</span>{" "}
                      <span className="text-[#475467]">{c.body}</span>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={(e) => handleComment(e, item.id)} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={commentText[item.id] || ""}
                  onChange={(e) => setCommentText((p) => ({ ...p, [item.id]: e.target.value }))}
                  placeholder="Write a congratulatory comment..."
                  className="flex-1 h-9 px-3 text-[13px] border border-[#D0D5DD] rounded-[8px] focus:outline-none focus:border-[#5B4FE9]"
                />
                <Button type="submit" size="sm" variant="outline" icon={<Send className="w-3.5 h-3.5" />}>
                  Reply
                </Button>
              </form>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
