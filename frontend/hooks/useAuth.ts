"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const auth = api.isAuthenticated();
    setIsAuthenticated(auth);
    setLoading(false);
  }, []);

  const logout = () => {
    api.logout();
    setIsAuthenticated(false);
    router.push("/login");
  };

  return { isAuthenticated, loading, logout };
}
