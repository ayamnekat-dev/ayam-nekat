import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "start" | "action" | "ghost" | "chip";
};

export function Button({ variant = "action", className = "", ...props }: Props) {
  const styles = {
    start:
      "bg-game-btnStart text-slate-900 shadow-[0_6px_0_#ca8a04] hover:brightness-105",
    action:
      "bg-game-btnAction text-white shadow-[0_6px_0_#5b21b6] hover:brightness-110",
    ghost: "bg-white/10 text-white hover:bg-white/15",
    chip: "bg-[#2a2158] text-white hover:bg-[#352a6a]",
  }[variant];

  return (
    <button
      {...props}
      className={`rounded-2xl px-4 py-3 text-sm font-extrabold tracking-wide disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
    />
  );
}
