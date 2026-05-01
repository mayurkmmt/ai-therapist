"use client";

interface AvaOrbProps {
  isActive?: boolean;
  isSpeaking?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function AvaOrb({ isActive = false, isSpeaking = false, size = "lg" }: AvaOrbProps) {
  const sizes = {
    sm: { outer: 80, inner: 56, rings: [96, 112] },
    md: { outer: 120, inner: 88, rings: [144, 168] },
    lg: { outer: 180, inner: 132, rings: [216, 252] },
  };
  const s = sizes[size];

  return (
    <div className="relative flex items-center justify-center" style={{ width: s.rings[1], height: s.rings[1] }}>
      {/* Outer pulse rings when active */}
      {isActive && (
        <>
          <div
            className="absolute rounded-full animate-pulse-ring"
            style={{
              width: s.rings[0],
              height: s.rings[0],
              border: "1px solid rgba(99, 152, 175, 0.4)",
            }}
          />
          <div
            className="absolute rounded-full animate-pulse-ring delay-300"
            style={{
              width: s.rings[1],
              height: s.rings[1],
              border: "1px solid rgba(99, 152, 175, 0.2)",
            }}
          />
        </>
      )}

      {/* Main orb */}
      <div
        className={`absolute rounded-full ${isActive ? "animate-breathe" : ""}`}
        style={{
          width: s.outer,
          height: s.outer,
          background: isActive
            ? "radial-gradient(circle at 35% 35%, #82bdd4, #4d7f9e, #2a5068)"
            : "radial-gradient(circle at 35% 35%, rgba(99,152,175,0.4), rgba(77,127,158,0.2), rgba(42,80,104,0.1))",
          boxShadow: isActive
            ? "0 0 40px rgba(99, 152, 175, 0.5), 0 0 80px rgba(99, 152, 175, 0.2)"
            : "0 0 20px rgba(99, 152, 175, 0.1)",
          transition: "all 0.8s ease",
        }}
      />

      {/* Inner glow */}
      <div
        className="absolute rounded-full"
        style={{
          width: s.inner,
          height: s.inner,
          background: isActive
            ? "radial-gradient(circle at 40% 30%, rgba(255,255,255,0.2), transparent 60%)"
            : "radial-gradient(circle at 40% 30%, rgba(255,255,255,0.05), transparent 60%)",
          transition: "all 0.8s ease",
        }}
      />

      {/* Speaking waveform bars */}
      {isSpeaking && (
        <div className="absolute flex items-center gap-0.5" style={{ bottom: size === "lg" ? 20 : 14 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="animate-bar rounded-full"
              style={{
                width: size === "lg" ? 3 : 2,
                height: size === "lg" ? 28 : 18,
                background: "rgba(130, 189, 212, 0.8)",
                animationDelay: `${i * 0.12}s`,
                transformOrigin: "center",
              }}
            />
          ))}
        </div>
      )}

      {/* Ava initial */}
      {!isSpeaking && (
        <span
          className="font-serif relative z-10 select-none"
          style={{
            fontSize: size === "lg" ? 48 : size === "md" ? 32 : 22,
            color: isActive ? "rgba(255,255,255,0.9)" : "rgba(99, 152, 175, 0.5)",
            fontWeight: 300,
            transition: "color 0.8s ease",
          }}
        >
          A
        </span>
      )}
    </div>
  );
}
