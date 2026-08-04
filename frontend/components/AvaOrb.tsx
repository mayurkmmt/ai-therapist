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
    <div
      className="relative flex items-center justify-center"
      style={{ width: s.rings[1], height: s.rings[1] }}
    >
      {/* Ambient light-blue background glow */}
      <div
        className="absolute rounded-full"
        style={{
          width: s.rings[1],
          height: s.rings[1],
          background: isActive
            ? "radial-gradient(circle, rgba(165, 216, 239, 0.35) 0%, rgba(140, 200, 230, 0.15) 45%, transparent 70%)"
            : "radial-gradient(circle, rgba(165, 216, 239, 0.15) 0%, rgba(140, 200, 230, 0.06) 45%, transparent 70%)",
          filter: "blur(20px)",
          transition: "all 0.8s ease",
        }}
      />

      {/* Outer pulse rings when active */}
      {isActive && (
        <>
          <div
            className="absolute rounded-full animate-pulse-ring"
            style={{
              width: s.rings[0],
              height: s.rings[0],
              border: "1px solid rgba(165, 216, 239, 0.4)",
            }}
          />
          <div
            className="absolute rounded-full animate-pulse-ring delay-300"
            style={{
              width: s.rings[1],
              height: s.rings[1],
              border: "1px solid rgba(165, 216, 239, 0.2)",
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
            ? "0 0 30px rgba(165, 216, 239, 0.7), 0 0 60px rgba(165, 216, 239, 0.45), 0 0 120px rgba(165, 216, 239, 0.25)"
            : "0 0 20px rgba(165, 216, 239, 0.3), 0 0 45px rgba(165, 216, 239, 0.15)",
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
        <div
          className="absolute flex items-center gap-0.5"
          style={{ bottom: size === "lg" ? 20 : 14 }}
        >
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
            fontSize: size === "lg" ? 52 : size === "md" ? 36 : 24,
            color: isActive ? "#ffffff" : "rgba(230, 245, 252, 0.85)",
            fontWeight: 700,
            letterSpacing: "-0.02em",
            transform: "scale(1)",
            textShadow: isActive
              ? "0 0 20px rgba(255, 255, 255, 0.6), 0 0 40px rgba(165, 216, 239, 0.6), 0 2px 4px rgba(0, 0, 0, 0.25)"
              : "0 0 12px rgba(165, 216, 239, 0.4), 0 1px 3px rgba(0, 0, 0, 0.2)",
            transition: "all 0.8s ease",
          }}
        >
          A
        </span>
      )}
    </div>
  );
}
