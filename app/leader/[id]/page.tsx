"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  LeaderId, RopeId, RopeState,
  STATE_ORDER, STATE_BY_ID, isMirrored, LEADERS, isLeader,
} from "@/lib/config";
import { loadSession, sendCommand, Session } from "@/lib/client";
import { usePolling } from "@/lib/usePolling";
import { StatusBar } from "@/app/components/StatusBar";

const SLIDER_STATES = STATE_ORDER.filter(m => m.state !== "tie");

export default function LeaderPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [pending, setPending] = useState<Partial<Record<RopeId, RopeState>>>({});

  useEffect(() => {
    const s = loadSession();
    if (!s || !isLeader(s.role) || s.role !== id) { router.replace("/"); return; }
    setSession(s);
  }, [id, router]);

  const poll = usePolling(session?.token ?? null, id as LeaderId);
  const def = LEADERS[id as LeaderId];

  const display = useMemo(() => {
    const base: Partial<Record<RopeId, RopeState>> = {};
    for (const rope of def?.ropes ?? []) {
      base[rope] = pending[rope] ?? poll.states?.[rope]?.state ?? "stop";
    }
    return base;
  }, [poll.states, pending, def]);

  useEffect(() => {
    if (!poll.states) return;
    setPending(prev => {
      const next = { ...prev };
      for (const [k, v] of Object.entries(next) as [string, RopeState][]) {
        if (poll.states![Number(k) as RopeId]?.state === v) delete next[Number(k) as RopeId];
      }
      return next;
    });
  }, [poll.states]);

  async function handleCommand(rope: RopeId, state: RopeState) {
    if (!session) return;
    setPending(prev => ({ ...prev, [rope]: state }));
    try { await sendCommand(session.token, rope, state); }
    catch { /* poll self-corrects */ }
  }

  if (!session || !def) return null;

  const mirrored = isMirrored(def.side);

  return (
    <div className="leader-page">
      <StatusBar label={def.label} poll={poll} />
      <div className="leader-title">
        {def.side === "eat" ? "早餐側" : "實驗側"}　總指揮
      </div>
      <div className="leader-rows">
        {def.displayOrder.map(rope => (
          <RopeRow
            key={rope}
            ropeId={rope}
            mirrored={mirrored}
            currentState={display[rope] ?? "stop"}
            onCommand={state => handleCommand(rope, state)}
          />
        ))}
      </div>
    </div>
  );
}

function getTrackFill(state: RopeState, mirrored: boolean) {
  if (state === "tie" || state === "stop") return null;
  const idx = SLIDER_STATES.findIndex(m => m.state === state);
  const logicalPos = idx / (SLIDER_STATES.length - 1);
  const screenPos = mirrored ? 1 - logicalPos : logicalPos;
  const center = 0.5;
  const meta = STATE_BY_ID[state];
  const left = Math.min(center, screenPos);
  const right = Math.max(center, screenPos);
  return { left: `${left * 100}%`, width: `${(right - left) * 100}%`, color: meta.color };
}

function RopeRow({
  ropeId, mirrored, currentState, onCommand,
}: {
  ropeId: RopeId;
  mirrored: boolean;
  currentState: RopeState;
  onCommand: (state: RopeState) => void;
}) {
  const isTie = currentState === "tie";
  const isActive = (s: RopeState) => !isTie && currentState === s;
  const orderedStates = mirrored ? [...SLIDER_STATES].reverse() : SLIDER_STATES;
  const fill = getTrackFill(currentState, mirrored);

  const tieBtn = (
    <motion.button
      className={`rr-tie${isTie ? " rr-tie-active" : ""}`}
      onClick={() => onCommand("tie")}
      whileTap={{ scale: 0.88 }}
    >
      綁結
    </motion.button>
  );

  const ropeNum = (
    <div className={`rr-num${!isTie && currentState !== "stop" ? " active" : ""}`}>
      {ropeId}
    </div>
  );

  return (
    <div className="rope-row">
      {mirrored ? tieBtn : ropeNum}

      <div className="rr-track-wrap">
        <div className="rr-line" />
        {fill && (
          <div
            className="rr-fill"
            style={{ left: fill.left, width: fill.width, background: fill.color }}
          />
        )}
        <div className="rr-notches">
          {orderedStates.map(meta => {
            const active = isActive(meta.state);
            return (
              <motion.button
                key={meta.state}
                className={`rr-notch${active ? " rr-active" : ""}`}
                style={active ? { "--nd": meta.color } as React.CSSProperties : {}}
                onClick={() => onCommand(meta.state)}
                whileTap={{ scale: 0.88 }}
              >
                <span className="rr-label">{meta.label}</span>
                <div className="rr-dot" />
              </motion.button>
            );
          })}
        </div>
      </div>

      {mirrored ? ropeNum : tieBtn}
    </div>
  );
}
