"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { SessionUser } from "@/lib/auth";

export function GiveRecognitionFlow({ user }: { user: SessionUser }) {
  const router = useRouter();
  const { toast } = useToast();
  const [colleagues, setColleagues] = useState<{ id: string; name: string; designation: string | null; department?: { name: string } | null }[]>([]);
  const [values, setValues] = useState<{ id: string; name: string; description: string; colorHex: string }[]>([]);
  const [recipientId, setRecipientId] = useState("");
  const [valueId, setValueId] = useState("");
  const [message, setMessage] = useState("");
  const [points, setPoints] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/employees?scope=active").then((r) => r.json()),
      fetch("/api/hr/config").then((r) => r.json()),
    ]).then(([emp, cfg]) => {
      // Strictly exclude self from picker (BRD §8)
      const others = (emp.employees || []).filter((e: { id: string }) => e.id !== user.id);
      setColleagues(others);
      setValues(cfg.values || []);
      if (cfg.values?.length) setValueId(cfg.values[0].id);
    });
  }, [user.id]);

  const remainingCap = Math.max(
    0,
    (user.tenant?.monthlyGiverCapPts || 1000) - user.giverCapUsedPts
  );
  const selectedColleague = colleagues.find((c) => c.id === recipientId);
  const selectedValue = values.find((v) => v.id === valueId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/recognitions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId, valueId, message, points }),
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

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3">
          {error && (
            <div className="mb-4 p-3 rounded-[8px] bg-[#FEF3F2] border border-[#FECDCA] text-[13px] text-[#B42318] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[14px] font-medium text-[#344054] mb-1.5">
                1. Who are you recognising? <span className="text-[#B42318]">*</span>
              </label>
              <select
                value={recipientId}
                onChange={(e) => setRecipientId(e.target.value)}
                required
                className="w-full h-11 px-3.5 text-[14px] border border-[#D0D5DD] rounded-[8px] bg-white focus:outline-none focus:border-[#5B4FE9]"
              >
                <option value="">Select a colleague (self-recognition blocked)...</option>
                {colleagues.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.designation || "Employee"} ({c.department?.name || "Team"})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[14px] font-medium text-[#344054] mb-2">
                2. Tag a Company Value
              </label>
              <div className="flex flex-wrap gap-2">
                {values.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setValueId(v.id)}
                    className={`px-3 py-1.5 rounded-full text-[13px] font-medium border cursor-pointer transition-colors ${
                      valueId === v.id
                        ? "bg-[#5B4FE9] text-white border-[#5B4FE9]"
                        : "bg-white text-[#344054] border-[#D0D5DD] hover:bg-[#F9FAFB]"
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[14px] font-medium text-[#344054] mb-1.5">
                3. Write your appreciation message <span className="text-[#B42318]">*</span>
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Be specific about what they did and the impact it created..."
                className="w-full p-3.5 text-[14px] border border-[#D0D5DD] rounded-[8px] focus:outline-none focus:border-[#5B4FE9]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[14px] font-medium text-[#344054]">
                  4. Attach Points (Optional)
                </label>
                <span className="text-[12px] text-[#667085]">
                  Remaining monthly allowance: <strong>{remainingCap} pts</strong>
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[0, 100, 250, 500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={amt > remainingCap}
                    onClick={() => setPoints(amt)}
                    className={`h-10 rounded-[8px] text-[13px] font-medium border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      points === amt
                        ? "bg-[#F0EEFF] text-[#5B4FE9] border-[#5B4FE9]"
                        : "bg-white text-[#344054] border-[#D0D5DD]"
                    }`}
                  >
                    {amt === 0 ? "0 pts (Kudos)" : `+${amt} pts`}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" loading={submitting} icon={<Sparkles className="w-4 h-4" />}>
              Publish Recognition
            </Button>
          </form>
        </Card>

        {/* Live Preview */}
        <Card className="lg:col-span-2 bg-[#F9FAFB]">
          <div className="text-[12px] font-semibold uppercase tracking-wider text-[#667085] mb-3">
            Live Feed Preview
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-[12px] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-[13px]">
                <strong>{selectedColleague?.name || "Colleague Name"}</strong>{" "}
                <span className="text-[#667085]">by</span> <strong>{user.name}</strong>
              </div>
              <Badge variant={points > 0 ? "success" : "neutral"}>
                {points > 0 ? `+${points} pts` : "Appreciation"}
              </Badge>
            </div>
            <p className="text-[13px] text-[#475467] min-h-[48px]">
              {message || "Your appreciation message will appear here..."}
            </p>
            {selectedValue && <Badge variant="primary">{selectedValue.name}</Badge>}
          </div>
          <div className="mt-4 flex items-start gap-2 text-[12px] text-[#667085]">
            <CheckCircle2 className="w-4 h-4 text-[#067647] shrink-0 mt-0.5" />
            <span>Publishes immediately to the company feed &amp; notifies your colleague.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
