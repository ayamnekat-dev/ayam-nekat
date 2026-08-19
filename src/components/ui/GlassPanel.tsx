import type { ReactNode } from "react";

export function GlassPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-game-panel p-3 backdrop-blur-md ${className}`}
    >
      {children}
    </div>
  );
}
