"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, PhoneOff, Phone, Clock, AlertTriangle } from "lucide-react";
import { LiveKitRoom, RoomAudioRenderer, useVoiceAssistant, useLocalParticipant, useTranscriptions } from "@livekit/components-react";
import "@livekit/components-styles";
import { useCallStore } from "@/store/callStore";
import { CallTokenResponse } from "@/lib/api";
import Navbar from "@/components/Navbar";
import AvaOrb from "@/components/AvaOrb";

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function CallPage() {
  const router = useRouter();
  const {
    callState, callData, elapsed, muted, error, endedSummary,
    startCall, endCall, toggleMute, reset, setError,
  } = useCallStore();

  // Cleanup on unmount
  useEffect(() => () => { reset(); }, [reset]);

  const remaining =
    callData?.max_duration_seconds && callData.max_duration_seconds > 0
      ? Math.max(0, callData.max_duration_seconds - elapsed)
      : null;

  const isWarning = remaining !== null && remaining <= 30 && remaining > 0;

  const handleStartSession = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      await startCall();
    } catch (err: unknown) {
      const isMicError =
        err instanceof Error &&
        (err.name === "NotAllowedError" ||
          err.message.toLowerCase().includes("permission") ||
          err.message.toLowerCase().includes("notallowed"));
      setError(
        isMicError
          ? "Microphone access is required to start a session. Please click the camera/mic icon in your browser address bar to allow microphone access and try again."
          : err instanceof Error
          ? err.message
          : "Failed to access microphone"
      );
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative", zIndex: 1 }}>
      <Navbar />
      <main style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px" }}>
        {callState === "ended" && endedSummary ? (
          <EndedState
            duration={endedSummary.duration}
            status={endedSummary.status}
            onNewSession={reset}
            onHistory={() => router.push("/history")}
          />
        ) : callState === "active" && callData ? (
          <LiveKitRoom
            token={callData.token}
            serverUrl={callData.livekit_url}
            connect={true}
            audio={true}
            video={false}
            onError={(err) => {
              const isMicError =
                err.name === "NotAllowedError" ||
                err.message.toLowerCase().includes("permission") ||
                err.message.toLowerCase().includes("notallowed");
              setError(
                isMicError
                  ? "Microphone permission was denied by your browser."
                  : err.message
              );
            }}
            onDisconnected={() => endCall("completed")}
            style={{ width: "100%", display: "flex", justifyContent: "center" }}
          >
            <RoomAudioRenderer />
            <ActiveCallInterface
              elapsed={elapsed}
              remaining={remaining}
              isWarning={isWarning}
              callData={callData}
              muted={muted}
              error={error}
              toggleMute={toggleMute}
              endCall={endCall}
              setError={setError}
            />
          </LiveKitRoom>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 48, width: "100%", maxWidth: 480 }}>
            <div className="animate-float-up">
              <AvaOrb
                isActive={callState === "connecting"}
                isSpeaking={false}
                size="lg"
              />
            </div>

            <div className="animate-slide-up delay-100" style={{ textAlign: "center" }}>
              <h2 className="font-serif" style={{ fontSize: 32, fontWeight: 300, color: "var(--text-primary)", margin: 0, letterSpacing: "-0.01em" }}>
                {callState === "idle" && "Ready when you are"}
                {callState === "connecting" && "Connecting to Ava…"}
                {callState === "ending" && "Ending session…"}
              </h2>
              <p style={{ fontSize: 15, color: "var(--text-secondary)", marginTop: 8, fontWeight: 300 }}>
                {callState === "idle" && "Start a voice session with Ava, your wellness companion"}
                {callState === "connecting" && "Please wait while we prepare your private session"}
                {callState === "ending" && "Saving your session..."}
              </p>
            </div>

            {error && (
              <div className="animate-slide-up" style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderRadius: 8, background: "rgba(224, 112, 112, 0.1)", border: "1px solid rgba(224, 112, 112, 0.2)", color: "#e07070", fontSize: 13, width: "100%" }}>
                <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}

            <div className="animate-slide-up delay-200" style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {callState === "idle" && (
                <button className="btn-primary" onClick={handleStartSession} style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 36px", fontSize: 16 }}>
                  <Phone size={18} />Start Session
                </button>
              )}
              {callState === "connecting" && (
                <button className="btn-primary" disabled style={{ padding: "16px 36px", display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", display: "inline-block", animation: "spin-slow 0.8s linear infinite" }} />
                  Connecting…
                </button>
              )}
              {callState === "ending" && <button className="btn-ghost" disabled>Saving session…</button>}
            </div>

            {callState === "idle" && (
              <p className="animate-fade-in delay-300" style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center", maxWidth: 340, lineHeight: 1.7 }}>
                Ava is an AI wellness companion. For mental health emergencies, call{" "}
                <a href="tel:988" style={{ color: "var(--accent-bright)", textDecoration: "none" }}>988</a>.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function ActiveCallInterface({
  elapsed, remaining, isWarning, callData, muted, error, toggleMute, endCall, setError
}: {
  elapsed: number;
  remaining: number | null;
  isWarning: boolean;
  callData: CallTokenResponse;
  muted: boolean;
  error: string;
  toggleMute: () => void;
  endCall: (status?: "completed" | "timed_out") => Promise<void>;
  setError: (e: string) => void;
}) {
  const { state: assistantState } = useVoiceAssistant();
  const { localParticipant, lastMicrophoneError } = useLocalParticipant();
  const transcriptions = useTranscriptions();
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (localParticipant) {
      localParticipant.setMicrophoneEnabled(!muted).catch((err: Error) => {
        const isMicError =
          err.name === "NotAllowedError" ||
          err.message.toLowerCase().includes("permission") ||
          err.message.toLowerCase().includes("notallowed");
        if (isMicError) {
          setError(
            "Microphone permission was denied by your browser. Please allow microphone access in your browser address bar."
          );
        }
      });
    }
  }, [muted, localParticipant, setError]);

  // Auto-scroll transcript to the latest message
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcriptions]);

  const isSpeaking = assistantState === "speaking";
  const hasMicAccess = !lastMicrophoneError && !error.toLowerCase().includes("microphone");

  let statusText = "Speak naturally — Ava is listening";
  if (assistantState === "thinking") statusText = "Ava is reflecting…";
  else if (assistantState === "speaking") statusText = "Ava is speaking…";

  // Map transcriptions to typed messages with user/agent distinction
  const transcriptMessages = transcriptions.map((t) => ({
    id: t.streamInfo.id,
    message: t.text,
    isUser: t.participantInfo.identity === localParticipant?.identity,
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 32, width: "100%", maxWidth: 560 }}>
      <div className="animate-float-up">
        <AvaOrb
          isActive={true}
          isSpeaking={isSpeaking}
          size="lg"
        />
      </div>

      <div className="animate-slide-up delay-100" style={{ textAlign: "center" }}>
        <h2 className="font-serif" style={{ fontSize: 32, fontWeight: 300, color: "var(--text-primary)", margin: 0, letterSpacing: "-0.01em" }}>
          Session in progress
        </h2>
        <p style={{ fontSize: 15, color: "var(--text-secondary)", marginTop: 8, fontWeight: 300 }}>
          {statusText}
        </p>
      </div>

      {/* Conversation Transcript */}
      <div
        className="animate-fade-in"
        style={{
          width: "100%",
          maxHeight: 280,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: "16px",
          borderRadius: 16,
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(165, 216, 239, 0.1)",
          backdropFilter: "blur(10px)",
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(165,216,239,0.2) transparent",
        }}
      >
        {transcriptMessages.length === 0 ? (
          <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-muted)", margin: 0, padding: "12px 0", fontStyle: "italic" }}>
            Conversation will appear here…
          </p>
        ) : (
          transcriptMessages.map((msg) => {
            const isUser = msg.isUser;
            return (
              <div
                key={msg.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: isUser ? "flex-end" : "flex-start",
                  gap: 4,
                }}
              >
                <span style={{
                  fontSize: 10,
                  color: "var(--text-muted)",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  paddingInline: 4,
                }}>
                  {isUser ? "You" : "Ava"}
                </span>
                <div
                  style={{
                    maxWidth: "85%",
                    padding: "10px 14px",
                    borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                    background: isUser
                      ? "rgba(77, 127, 158, 0.25)"
                      : "rgba(165, 216, 239, 0.1)",
                    border: isUser
                      ? "1px solid rgba(77, 127, 158, 0.3)"
                      : "1px solid rgba(165, 216, 239, 0.15)",
                    fontSize: 14,
                    lineHeight: 1.6,
                    color: isUser ? "var(--text-primary)" : "rgba(220, 240, 252, 0.9)",
                    fontWeight: 300,
                  }}
                >
                  {msg.message}
                </div>
              </div>
            );
          })
        )}
        <div ref={transcriptEndRef} />
      </div>

      <div className="animate-fade-in glass-card" style={{ display: "flex", alignItems: "center", gap: 24, padding: "16px 32px", flexDirection: "column", width: "100%" }}>
        <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Elapsed</div>
            <div style={{ fontSize: 28, fontVariantNumeric: "tabular-nums", color: "var(--text-primary)", fontWeight: 300 }}>
              {formatDuration(elapsed)}
            </div>
          </div>

          {remaining !== null && (
            <>
              <div style={{ width: 1, height: 40, background: "var(--border)" }} />
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 11, color: isWarning ? "var(--warning)" : "var(--text-muted)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4, display: "flex", alignItems: "center", gap: 4 }}>
                  {isWarning && <AlertTriangle size={10} />}Remaining
                </div>
                <div style={{ fontSize: 28, fontVariantNumeric: "tabular-nums", color: isWarning ? "var(--warning)" : "var(--text-primary)", fontWeight: 300 }}>
                  {formatDuration(remaining)}
                </div>
              </div>
            </>
          )}

          {(callData?.max_duration_seconds === 0 || callData?.max_duration_seconds === -1) && (
            <>
              <div style={{ width: 1, height: 40, background: "var(--border)" }} />
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Limit</div>
                <div style={{ fontSize: 16, color: "var(--sage)", fontWeight: 400 }}>Unlimited</div>
              </div>
            </>
          )}
        </div>

        {remaining !== null && callData?.max_duration_seconds ? (
          <div style={{ width: "100%", height: 2, background: "var(--border)", borderRadius: 1 }}>
            <div style={{
              height: "100%", borderRadius: 1,
              background: isWarning ? "linear-gradient(90deg, var(--warning), #e09050)" : "linear-gradient(90deg, var(--accent), var(--accent-bright))",
              width: `${Math.min(100, (elapsed / callData.max_duration_seconds) * 100)}%`,
              transition: "width 1s linear",
            }} />
          </div>
        ) : null}
      </div>

      {error && (
        <div className="animate-slide-up" style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderRadius: 8, background: "rgba(224, 112, 112, 0.1)", border: "1px solid rgba(224, 112, 112, 0.2)", color: "#e07070", fontSize: 13, width: "100%" }}>
          <AlertTriangle size={14} style={{ flexShrink: 0 }} />
          {error}
        </div>
      )}

      <div className="animate-slide-up delay-200" style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {hasMicAccess && (
          <button onClick={toggleMute} className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 24px", color: muted ? "var(--warning)" : "var(--text-secondary)", borderColor: muted ? "rgba(212,169,106,0.4)" : "var(--border)", background: muted ? "rgba(212,169,106,0.08)" : "transparent" }}>
            {muted ? <MicOff size={16} /> : <Mic size={16} />}
            {muted ? "Unmute" : "Mute"}
          </button>
        )}
        <button className="btn-danger" onClick={() => endCall("completed")} style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 28px" }}>
          <PhoneOff size={16} />End Session
        </button>
      </div>
    </div>
  );
}

function EndedState({ duration, status, onNewSession, onHistory }: { duration: number; status: string; onNewSession: () => void; onHistory: () => void }) {
  const mins = Math.floor(duration / 60);
  const secs = duration % 60;
  return (
    <div className="animate-float-up" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 32, maxWidth: 440, width: "100%" }}>
      <AvaOrb size="md" />
      <div style={{ textAlign: "center" }}>
        <h2 className="font-serif" style={{ fontSize: 34, fontWeight: 300, margin: 0, color: "var(--text-primary)" }}>Session complete</h2>
        <p style={{ fontSize: 15, color: "var(--text-secondary)", marginTop: 8, fontWeight: 300 }}>Thank you for sharing with Ava today.</p>
      </div>
      <div className="glass-card" style={{ padding: "28px 40px", textAlign: "center", width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 8 }}>
          <Clock size={16} style={{ color: "var(--text-muted)" }} />
          <span style={{ fontSize: 13, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Duration</span>
        </div>
        <div style={{ fontSize: 40, fontVariantNumeric: "tabular-nums", color: "var(--text-primary)", fontWeight: 300, marginBottom: 16 }}>
          {mins}m {secs}s
        </div>
        <span className={`badge badge-${status}`} style={{ textTransform: "capitalize" }}>
          {status === "timed_out" ? "Time limit reached" : "Completed"}
        </span>
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        <button className="btn-ghost" onClick={onHistory}>View History</button>
        <button className="btn-primary" onClick={onNewSession}>New Session</button>
      </div>
    </div>
  );
}
