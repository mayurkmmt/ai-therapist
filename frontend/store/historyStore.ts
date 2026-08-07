import { create } from "zustand";
import { api, CallRecord } from "@/lib/api";

// --- DUMMY DATA for design testing ---
const DUMMY_CALLS: CallRecord[] = [
  { call_id: 1, started_at: "2026-04-30T09:15:00Z", ended_at: "2026-04-30T09:16:58Z", duration_secs: 118, status: "completed" },
  { call_id: 2, started_at: "2026-04-29T14:32:00Z", ended_at: "2026-04-29T14:34:00Z", duration_secs: 120, status: "timed_out" },
  { call_id: 3, started_at: "2026-04-28T11:05:00Z", ended_at: "2026-04-28T11:06:47Z", duration_secs: 107, status: "completed" },
  { call_id: 4, started_at: "2026-04-27T16:20:00Z", ended_at: "2026-04-27T16:21:55Z", duration_secs: 115, status: "completed" },
  { call_id: 5, started_at: "2026-04-26T08:45:00Z", ended_at: "2026-04-26T08:47:00Z", duration_secs: 120, status: "timed_out" },
  { call_id: 6, started_at: "2026-04-25T20:10:00Z", ended_at: "2026-04-25T20:11:30Z", duration_secs: 90, status: "completed" },
  { call_id: 7, started_at: "2026-04-24T13:00:00Z", ended_at: "2026-04-24T13:01:12Z", duration_secs: 72, status: "completed" },
  { call_id: 8, started_at: "2026-04-23T10:30:00Z", ended_at: null, duration_secs: null, status: "in_progress" },
];

interface HistoryState {
  calls: CallRecord[];
  total: number;
  page: number;
  loading: boolean;
  error: string;
  setPage: (p: number) => void;
  loadHistory: (page?: number) => Promise<void>;
}

const LIMIT = 10;
const USE_DUMMY = false; // set to false for live backend API

export const useHistoryStore = create<HistoryState>((set, get) => ({
  calls: [],
  total: 0,
  page: 1,
  loading: false,
  error: "",

  setPage: (page) => {
    set({ page });
    get().loadHistory(page);
  },

  loadHistory: async (page) => {
    const currentPage = page ?? get().page;
    set({ loading: true, error: "" });
    try {
      if (USE_DUMMY) {
        await new Promise((r) => setTimeout(r, 400)); // simulate network
        const start = (currentPage - 1) * LIMIT;
        set({
          calls: DUMMY_CALLS.slice(start, start + LIMIT),
          total: DUMMY_CALLS.length,
          loading: false,
        });
      } else {
        const data = await api.getHistory(currentPage, LIMIT);
        set({ calls: data.calls, total: data.total, loading: false });
      }
    } catch (err: unknown) {
      set({
        error: err instanceof Error ? err.message : "Failed to load history",
        loading: false,
      });
    }
  },
}));
