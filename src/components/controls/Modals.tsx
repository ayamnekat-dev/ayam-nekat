"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { formatKoin } from "@/lib/format";
import { RISK_LABELS } from "@/lib/gameConfig";
import { verifyServerSeed } from "@/lib/clientFair";
import { useWallet } from "@/hooks/useWallet";
import { useGameStore } from "@/store/gameStore";

export function HistoryModal() {
  const open = useGameStore((s) => s.historyOpen);
  const setOpen = useGameStore((s) => s.setHistoryOpen);
  const history = useGameStore((s) => s.history);

  return (
    <Modal open={open} title="Riwayat" onClose={() => setOpen(false)}>
      {history.length === 0 ? (
        <p className="text-sm text-white/60">Belum ada ronde.</p>
      ) : (
        <ul className="max-h-72 space-y-2 overflow-auto text-sm">
          {history.map((item) => (
            <li key={item.id} className="rounded-xl bg-black/30 px-3 py-2">
              <div className="flex justify-between">
                <span className="font-bold">
                  {item.result === "crash" ? "Tertabrak" : "Cashout"}
                </span>
                <span>{RISK_LABELS[item.risk]}</span>
              </div>
              <p className="text-white/70">
                Modal {formatKoin(item.bet)} · Lajur {item.step}
                {item.multiplier ? ` · ${item.multiplier}x` : ""} · +{formatKoin(item.payout)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

export function SeedModal() {
  const open = useGameStore((s) => s.seedOpen);
  const setOpen = useGameStore((s) => s.setSeedOpen);
  const clientSeed = useGameStore((s) => s.clientSeed);
  const nonce = useGameStore((s) => s.nonce);
  const game = useGameStore((s) => s.game);
  const { changeSeed } = useWallet();
  const [value, setValue] = useState(clientSeed);
  const [verified, setVerified] = useState<boolean | null>(null);

  useEffect(() => setValue(clientSeed), [clientSeed]);

  useEffect(() => {
    const seed = game?.revealedServerSeed;
    const hash = game?.serverSeedHash;
    if (!seed || !hash) {
      setVerified(null);
      return;
    }
    verifyServerSeed(seed, hash).then(setVerified);
  }, [game?.revealedServerSeed, game?.serverSeedHash]);

  return (
    <Modal open={open} title="Provably Fair" onClose={() => setOpen(false)}>
      <label className="text-xs uppercase text-white/50">Client seed</label>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="mt-1 mb-3 w-full rounded-xl bg-black/40 px-3 py-2 text-sm outline-none ring-1 ring-white/10"
      />
      <p className="mb-3 text-xs text-white/50">Nonce: {nonce}</p>
      {game?.serverSeedHash && (
        <p className="mb-2 break-all text-xs text-white/60">
          Server hash: {game.serverSeedHash}
        </p>
      )}
      {game?.revealedServerSeed && (
        <p className="mb-2 break-all text-xs text-white/60">
          Server seed: {game.revealedServerSeed}{" "}
          {verified === null ? "" : verified ? "(valid)" : "(tidak cocok)"}
        </p>
      )}
      <Button className="w-full" onClick={() => changeSeed(value).then(() => setOpen(false))}>
        Simpan Seed
      </Button>
    </Modal>
  );
}

export function HelpModal() {
  const open = useGameStore((s) => s.helpOpen);
  const setOpen = useGameStore((s) => s.setHelpOpen);
  return (
    <Modal open={open} title="Cara bermain" onClose={() => setOpen(false)}>
      <ol className="list-decimal space-y-2 pl-4 text-sm text-white/80">
        <li>Pilih modal dan tingkat keberanian.</li>
        <li>Tekan Start Game — saldo dipotong di server.</li>
        <li>Tekan Maju untuk pindah lajur. Multiplier naik setiap langkah aman.</li>
        <li>Cashout sebelum tertabrak untuk mengunci kemenangan.</li>
        <li>Hasil crash dihitung di server (provably fair), PixiJS hanya animasi.</li>
      </ol>
    </Modal>
  );
}
