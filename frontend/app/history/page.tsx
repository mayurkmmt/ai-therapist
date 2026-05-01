"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Clock, Calendar, ChevronLeft, ChevronRight, PhoneCall, RefreshCw } from "lucide-react";
import { useHistoryStore } from "@/store/historyStore";
import { CallRecord } from "@/lib/api";
import Navbar from "@/components/Navbar";

function formatDuration(secs: number | null): string {
  if (secs === null) return "—";
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function formatDate(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

const LIMIT = 10;

export default function HistoryPage() {
  const router = useRouter();
  const { calls, total, page, loading, error, setPage, loadHistory } = useHistoryStore();

  useEffect(() => { loadHistory(1); }, []);

  const totalPages = Math.ceil(total / LIMIT);
  const completedCount = calls.filter((c) => c.status === "completed").length;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative", zIndex: 1 }}>
      <Navbar />
      <main style={{ flex: 1, maxWidth: 800, width: "100%", margin: "0 auto", padding: "48px 24px" }}>
        {/* Header */}
        <div className="animate-float-up" style={{ marginBottom: 36 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <h1 className="font-serif" style={{ fontSize: 36, fontWeight: 300, margin: 0, color: "var(--text-primary)", letterSpacing: "-0.01em" }}>
                Session <em style={{ color: "var(--accent-bright)", fontStyle: "italic" }}>History</em>
              </h1>
              <p style={{ fontSize: 15, color: "var(--text-secondary)", marginTop: 6, fontWeight: 300 }}>
                {total > 0 ? `${total} session${total !== 1 ? "s" : ""} recorded` : "Your sessions will appear here"}
              </p>
            </div>
            <button className="btn-ghost" onClick={() => loadHistory(page)} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <RefreshCw size={14} style={loading ? { animation: "spin-slow 1s linear infinite" } : {}} />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats bar */}
        {total > 0 && !loading && (
          <div className="animate-slide-up delay-100 glass-card" style={{ padding: "20px 28px", marginBottom: 24, display: "flex", gap: 40 }}>
            <Stat label="Total Sessions" value={String(total)} icon={<PhoneCall size={14} />} />
            <div style={{ width: 1, background: "var(--border)" }} />
            <Stat label="Completed" value={String(completedCount)} icon={<Clock size={14} />} />
            <div style={{ width: 1, background: "var(--border)" }} />
            <Stat label="This page" value={`${(page - 1) * LIMIT + 1}–${Math.min(page * LIMIT, total)}`} icon={<Calendar size={14} />} />
          </div>
        )}

        {loading ? (
          <LoadingSkeleton />
        ) : error ? (
          <ErrorState error={error} onRetry={() => loadHistory(page)} />
        ) : calls.length === 0 ? (
          <EmptyState onStart={() => router.push("/call")} />
        ) : (
          <>
            <div className="animate-slide-up delay-200" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {calls.map((call, i) => <CallRow key={call.call_id} call={call} index={i} />)}
            </div>

            {totalPages > 1 && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 32 }}>
                <button className="btn-ghost" disabled={page === 1} onClick={() => setPage(page - 1)} style={{ padding: "8px 16px", display: "flex", alignItems: "center", gap: 6 }}>
                  <ChevronLeft size={14} />Previous
                </button>
                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Page {page} of {totalPages}</span>
                <button className="btn-ghost" disabled={page === totalPages} onClick={() => setPage(page + 1)} style={{ padding: "8px 16px", display: "flex", alignItems: "center", gap: 6 }}>
                  Next<ChevronRight size={14} />
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--text-muted)", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>
        {icon}{label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 400, color: "var(--text-primary)", fontVariantNumeric: "tabular-nums" }}>{value}</div>
    </div>
  );
}

function CallRow({ call, index }: { call: CallRecord; index: number }) {
  const { date, time } = formatDate(call.started_at);
  return (
    <div
      className="glass-card"
      style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 20, animation: `slide-up 0.4s ease-out ${index * 0.05}s both`, cursor: "default", transition: "border-color 0.2s ease" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-hover)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)"; }}
    >
      <div style={{ width: 40, height: 40, borderRadius: "50%", background: "rgba(99, 152, 175, 0.1)", border: "1px solid rgba(99, 152, 175, 0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <PhoneCall size={15} style={{ color: "var(--accent)" }} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 15, color: "var(--text-primary)", fontWeight: 400 }}>{date}</div>
        <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
          <Clock size={11} />{time}
        </div>
      </div>
      <div style={{ textAlign: "right", minWidth: 80 }}>
        <div style={{ fontSize: 18, fontVariantNumeric: "tabular-nums", color: "var(--text-primary)", fontWeight: 300 }}>
          {formatDuration(call.duration_secs)}
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>duration</div>
      </div>
      <div style={{ minWidth: 110, display: "flex", justifyContent: "flex-end" }}>
        <span className={`badge badge-${call.status}`}>
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: "currentColor", display: "inline-block" }} />
          {call.status === "timed_out" ? "Time limit" : call.status === "in_progress" ? "Live" : "Completed"}
        </span>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {[...Array(5)].map((_, i) => (
        <div key={i} className="glass-card" style={{ padding: "20px 24px", height: 76, opacity: 1 - i * 0.15 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--bg-elevated)", flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ height: 14, width: "30%", background: "var(--bg-elevated)", borderRadius: 4, marginBottom: 8 }} />
              <div style={{ height: 11, width: "20%", background: "var(--bg-elevated)", borderRadius: 4 }} />
            </div>
            <div style={{ height: 20, width: 60, background: "var(--bg-elevated)", borderRadius: 4 }} />
            <div style={{ height: 24, width: 90, background: "var(--bg-elevated)", borderRadius: 20 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onStart }: { onStart: () => void }) {
  return (
    <div className="animate-fade-in glass-card" style={{ padding: "64px 40px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(99,152,175,0.08)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
        <PhoneCall size={24} style={{ color: "var(--text-muted)" }} />
      </div>
      <h3 className="font-serif" style={{ fontSize: 24, fontWeight: 300, color: "var(--text-primary)", margin: 0 }}>No sessions yet</h3>
      <p style={{ fontSize: 15, color: "var(--text-secondary)", maxWidth: 300, lineHeight: 1.6, fontWeight: 300 }}>Your past sessions with Ava will appear here after your first call.</p>
      <button className="btn-primary" onClick={onStart} style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
        <PhoneCall size={15} />Start your first session
      </button>
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="animate-fade-in glass-card" style={{ padding: "40px", textAlign: "center" }}>
      <p style={{ color: "var(--error)", fontSize: 15, marginBottom: 16 }}>{error}</p>
      <button className="btn-ghost" onClick={onRetry}>Try again</button>
    </div>
  );
}
