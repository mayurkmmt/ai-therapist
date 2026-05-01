"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Phone, History, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useEffect } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, hydrate, logout } = useAuthStore();

  useEffect(() => { hydrate(); }, [hydrate]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(10, 14, 26, 0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid var(--border)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #82bdd4, #4d7f9e)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "white" }} className="font-serif">A</div>
          <span className="font-serif" style={{ fontSize: 20, color: "var(--text-primary)", fontWeight: 400 }}>Ava</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <NavLink href="/call" active={pathname === "/call"} icon={<Phone size={15} />} label="Session" />
          <NavLink href="/history" active={pathname === "/history"} icon={<History size={15} />} label="History" />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {user && <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{user.email}</span>}
          <button onClick={handleLogout} className="btn-ghost" style={{ padding: "8px 14px", display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            <LogOut size={14} />Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, active, icon, label }: { href: string; active: boolean; icon: React.ReactNode; label: string }) {
  return (
    <Link href={href} style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", borderRadius: 8, fontSize: 14, fontWeight: 400, color: active ? "var(--accent-bright)" : "var(--text-secondary)", background: active ? "rgba(99, 152, 175, 0.1)" : "transparent", border: `1px solid ${active ? "rgba(99, 152, 175, 0.25)" : "transparent"}`, textDecoration: "none", transition: "all 0.2s ease" }}>
      {icon}{label}
    </Link>
  );
}
