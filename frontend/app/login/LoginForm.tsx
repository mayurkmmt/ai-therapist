"use client";
import { useState, useEffect, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, AlertCircle } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import AvaOrb from "@/components/AvaOrb";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, hydrate, user, hydrated } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { hydrate(); }, [hydrate]);

  useEffect(() => {
    if (hydrated && user) {
      const redirect = searchParams.get("redirect") || "/call";
      router.replace(redirect);
    }
  }, [hydrated, user, router, searchParams]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError("");
    try {
      await login(email.trim(), password);
      const redirect = searchParams.get("redirect") || "/call";
      router.push(redirect);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (!hydrated) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", position: "relative", zIndex: 1 }}>
        <div style={{ width: "100%", maxWidth: 440, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
          <AvaOrb size="md" />
          <div className="glass-card" style={{ padding: "36px 40px", width: "100%", textAlign: "center" }}>
            <div style={{ width: 24, height: 24, border: "2px solid rgba(99,152,175,0.3)", borderTopColor: "var(--accent-bright)", borderRadius: "50%", margin: "16px auto", animation: "spin-slow 0.8s linear infinite" }} />
            <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0 }}>Initializing session...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", position: "relative", zIndex: 1 }}>
      <div style={{ position: "fixed", top: "20%", left: "-10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,152,175,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "10%", right: "-5%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(138,173,155,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div className="animate-float-up" style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 28 }}>
            <AvaOrb size="md" />
          </div>
          <h1 className="font-serif" style={{ fontSize: 40, fontWeight: 300, color: "var(--text-primary)", letterSpacing: "-0.01em", margin: 0, lineHeight: 1.1 }}>
            Welcome to <em style={{ color: "var(--accent-bright)", fontStyle: "italic" }}>Ava</em>
          </h1>
          <p style={{ fontSize: 15, color: "var(--text-secondary)", marginTop: 10, fontWeight: 300 }}>
            Your compassionate AI wellness companion
          </p>
        </div>

        <div className="glass-card animate-slide-up delay-100" style={{ padding: "36px 40px" }}>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 24, textAlign: "center" }}>
            Sign in — or enter a new email to create your account
          </p>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}>
                <Mail size={15} />
              </div>
              <input type="email" className="input-field" style={{ paddingLeft: 42 }} placeholder="your@email.com"
                value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            </div>

            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}>
                <Lock size={15} />
              </div>
              <input type={showPass ? "text" : "password"} className="input-field" style={{ paddingLeft: 42, paddingRight: 42 }}
                placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 0, display: "flex" }}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {error && (
              <div className="animate-slide-up" style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 14px", borderRadius: 8, background: "rgba(224, 112, 112, 0.1)", border: "1px solid rgba(224, 112, 112, 0.2)", color: "#e07070", fontSize: 13 }}>
                <AlertCircle size={14} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={loading || !email || !password} style={{ width: "100%", marginTop: 4 }}>
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", display: "inline-block", animation: "spin-slow 0.8s linear infinite" }} />
                  Connecting...
                </span>
              ) : "Begin your session"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", fontSize: 12, color: "var(--text-muted)", marginTop: 20, lineHeight: 1.6 }}>
          Ava is an AI wellness tool, not a medical provider.<br />
          If you&apos;re in crisis, call <a href="tel:988" style={{ color: "var(--accent-bright)", textDecoration: "none" }}>988</a> (Suicide &amp; Crisis Lifeline).
        </p>
      </div>
    </div>
  );
}
