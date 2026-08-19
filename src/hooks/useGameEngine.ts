"use client";

import { useEffect, useRef } from "react";
import { GameApp } from "@/core/pixi/GameApp";
import { useGameStore } from "@/store/gameStore";

export function useGameEngine() {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameApp | null>(null);
  const multipliers = useGameStore((s) => s.game?.multipliers ?? s.previewMultipliers);
  const currentStep = useGameStore((s) => s.game?.currentStep ?? 0);
  const crashed = useGameStore((s) => s.game?.status === "crashed");
  const playing = useGameStore((s) => s.game?.status === "playing");
  const risk = useGameStore((s) => s.game?.risk ?? s.risk);
  const latest = useRef({ multipliers, currentStep, crashed, playing, risk });
  latest.current = { multipliers, currentStep, crashed, playing, risk };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const engine = new GameApp();
    engineRef.current = engine;
    let cancelled = false;

    void engine.mount(host, latest.current.risk).then(() => {
      if (cancelled) return;
      engine.sync(latest.current);
    });

    return () => {
      cancelled = true;
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.sync({ multipliers, currentStep, crashed, playing, risk });
  }, [multipliers, currentStep, crashed, playing, risk]);

  return hostRef;
}
