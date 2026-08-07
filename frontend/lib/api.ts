const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_API_URL) {
  console.warn("[Config Warning] NEXT_PUBLIC_API_URL is not set. Falling back to default.");
}

// Sync token to cookie so middleware can read it
function syncCookie(token: string | null) {
  if (typeof document === "undefined") return;
  if (token) {
    document.cookie = `ava_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
  } else {
    document.cookie = "ava_token=; path=/; max-age=0";
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("ava_token");
}

function setToken(token: string) {
  localStorage.setItem("ava_token", token);
  syncCookie(token);
}

function clearToken() {
  localStorage.removeItem("ava_token");
  localStorage.removeItem("ava_user");
  syncCookie(null);
}

function setUser(user: { user_id: number; email: string }) {
  localStorage.setItem("ava_user", JSON.stringify(user));
}

function getUser(): { user_id: number; email: string } | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("ava_user");
  return raw ? JSON.parse(raw) : null;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (options.body) {
    headers["Content-Type"] = "application/json";
  }
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    clearToken();
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.href = "/login?error=session_expired";
    }
    throw new Error("Session expired. Please log in again.");
  }

  const data = await res.json();
  if (!res.ok) {
    const errorMsg =
      typeof data.detail === "string"
        ? data.detail
        : Array.isArray(data.detail)
        ? data.detail.map((d: { msg?: string }) => d.msg || "Validation error").join(", ")
        : "Request failed";
    throw new Error(errorMsg);
  }
  return data as T;
}

export type LoginResponse = {
  access_token: string;
  token_type: string;
  user_id: number;
  email: string;
};

export type CallTokenResponse = {
  room_name: string;
  token: string;
  livekit_url: string;
  max_duration_seconds: number;
  call_id: number;
  metadata?: string;
};

export type EndCallResponse = {
  call_id: number;
  duration_secs: number;
  status: string;
};

export type CallRecord = {
  call_id: number;
  started_at: string;
  ended_at: string | null;
  duration_secs: number | null;
  status: "completed" | "timed_out" | "in_progress";
};

export type HistoryResponse = {
  calls: CallRecord[];
  total: number;
  page: number;
  limit: number;
};

export const api = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const data = await request<LoginResponse>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(data.access_token);
    setUser({ user_id: data.user_id, email: data.email });
    return data;
  },

  logout: () => clearToken(),

  getCallToken: (): Promise<CallTokenResponse> =>
    request("/api/v1/calls/token", { method: "POST" }),

  endCall: (
    call_id: number,
    status: "completed" | "timed_out",
  ): Promise<EndCallResponse> =>
    request("/api/v1/calls/end", {
      method: "POST",
      body: JSON.stringify({ call_id, status }),
    }),

  getHistory: (page = 1, limit = 20): Promise<HistoryResponse> =>
    request(`/api/v1/history?page=${page}&limit=${limit}`),

  getUser,
  getToken,
  isAuthenticated: () => !!getToken(),
};
