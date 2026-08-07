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
      const data = await api.getCallToken();
      set({ callData: data, callState: "active", elapsed: 0 });

      startTime = Date.now();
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
      const result = await api.endCall(callData.call_id, status);
      set({ endedSummary: { duration: result.duration_secs, status: result.status }, callState: "ended" });
    } catch {
      set({ endedSummary: { duration: elapsed, status }, callState: "ended" });
    }
  },
}));
