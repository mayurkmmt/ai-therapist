import { create } from "zustand";
import { api, CallTokenResponse } from "@/lib/api";

export type CallState = "idle" | "connecting" | "active" | "ending" | "ended";

interface CallStoreState {
  callState: CallState;
  callData: CallTokenResponse | null;
  elapsed: number;
  muted: boolean;
  error: string;
  endedSummary: { duration: number; status: string } | null;

  setCallState: (s: CallState) => void;
  setElapsed: (n: number) => void;
  toggleMute: () => void;
  setError: (e: string) => void;
  reset: () => void;
  startCall: () => Promise<void>;
  endCall: (status?: "completed" | "timed_out") => Promise<void>;
}

// Timer lives outside store to avoid serialization issues
let timerInterval: ReturnType<typeof setInterval> | null = null;
let startTime = 0;

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

export const useCallStore = create<CallStoreState>((set, get) => ({
  callState: "idle",
  callData: null,
  elapsed: 0,
  muted: false,
  error: "",
  endedSummary: null,

  setCallState: (callState) => set({ callState }),
  setElapsed: (elapsed) => set({ elapsed }),
  toggleMute: () => set((s) => ({ muted: !s.muted })),
  setError: (error) => set({ error }),

  reset: () => {
    stopTimer();
    set({
      callState: "idle",
      callData: null,
      elapsed: 0,
      muted: false,
      error: "",
      endedSummary: null,
    });
  },

  startCall: async () => {
    set({ error: "", callState: "connecting" });
    try {
      // --- DUMMY MODE: comment out api.getCallToken() and use mock below for testing ---
      // const data = await api.getCallToken();
      const data: CallTokenResponse = {
        room_name: "therapist-demo-room",
        token: "dummy-livekit-token",
        livekit_url: "wss://demo.livekit.cloud",
        max_duration_seconds: 120,
        call_id: Math.floor(Math.random() * 1000),
      };
      // ---------------------------------------------------------------------------------

      set({ callData: data });
      await new Promise((r) => setTimeout(r, 1500)); // simulated connection

      startTime = Date.now();
      set({ callState: "active", elapsed: 0 });

      timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        set({ elapsed });

        // Auto-end check inside interval
        const { callData, callState } = get();
        if (
          callState === "active" &&
          callData?.max_duration_seconds &&
          callData.max_duration_seconds > 0 &&
          elapsed >= callData.max_duration_seconds
        ) {
          get().endCall("timed_out");
        }
      }, 1000);
    } catch (err: unknown) {
      set({
        error: err instanceof Error ? err.message : "Failed to start call",
        callState: "idle",
      });
    }
  },

  endCall: async (status = "completed") => {
    const { callData, elapsed } = get();
    if (!callData) return;
    stopTimer();
    set({ callState: "ending" });

    try {
      // --- DUMMY MODE: comment out api.endCall() and use mock below for testing ---
      // const result = await api.endCall(callData.call_id, status);
      await new Promise((r) => setTimeout(r, 600)); // simulated save
      const result = { duration_secs: elapsed, status };
      // ---------------------------------------------------------------------------------

      set({ endedSummary: { duration: result.duration_secs, status: result.status }, callState: "ended" });
    } catch {
      set({ endedSummary: { duration: elapsed, status }, callState: "ended" });
    }
  },
}));
