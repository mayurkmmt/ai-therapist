import { create } from "zustand";
import { api } from "@/lib/api";

type User = { user_id: number; email: string };

interface AuthState {
  user: User | null;
  hydrated: boolean;
  hydrate: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  hydrated: false,

  hydrate: () => {
    const token = api.getToken();
    const user = api.getUser();
    if (!token || !user) {
      api.logout();
      set({ user: null, hydrated: true });
    } else {
      set({ user, hydrated: true });
    }
  },

  login: async (email, password) => {
    const data = await api.login(email, password);
    set({ user: { user_id: data.user_id, email: data.email } });
  },

  logout: () => {
    api.logout();
    set({ user: null });
  },
}));
