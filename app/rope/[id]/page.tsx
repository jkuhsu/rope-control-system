"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  RopeCommanderId, RopeId, StateMeta,
  STATE_BY_ID, ROPE_COMMANDERS, isRopeCommander,
} from "@/lib/config";
import { loadSession, Session } from "@/lib/client";
import { usePolling } from "@/lib/usePolling";
import { StatusBar } from "@/app/components/StatusBar";

const ARROW: Record<StateMeta["arrow"], string> = {
  up:   "↑",
  down: "↓",
  none: "—",
  knot: "⊗",
};

export default function RopePage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const s = loadSession();
    if (!s || !isRopeCommander(s.role) || s.role !== id) { router.replace("/"); return; }
    setSession(s);
  }, [id, router]);

  const poll = usePolling(session?.token ?? null, id as RopeCommanderId);
  const def = ROPE_COMMANDERS[id as RopeCommanderId];

  if (!session || !def) return null;

  const [leftRope, rightRope] = def.ropes;
  const leftMeta  = STATE_BY_ID[poll.states?.[leftRope]?.state  ?? "stop"];
  const rightMeta = STATE_BY_ID[poll.states?.[rightRope]?.state ?? "stop"];

  return (
    <div className="rope-page">
      <StatusBar label={def.label} poll={poll} />
      <div className="rope-panels">
        <Panel ropeId={leftRope}  meta={leftMeta}  side="左" />
        <Panel ropeId={rightRope} meta={rightMeta} side="右" />
      </div>
    </div>
  );
}

function Panel({ ropeId, meta, side }: { ropeId: RopeId; meta: StateMeta; side: "左" | "右" }) {
  return (
    <motion.div
      className="rope-panel"
      animate={{ backgroundColor: meta.color }}
      transition={{ duration: 0.28, ease: "easeInOut" }}
      style={{ color: meta.text }}
    >
      <div className="panel-rope-num">繩 {ropeId}</div>

      <AnimatePresence mode="wait">
        <motion.div
          key={meta.state}
          className="panel-cmd"
          initial={{ scale: 0.65, opacity: 0 }}
          animate={{ scale: 1,    opacity: 1 }}
          exit={{    scale: 0.8,  opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 22 }}
        >
          {meta.label}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={`arrow-${meta.state}`}
          className="panel-arrow"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 0.75, y: 0 }}
          exit={{    opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
        >
          {ARROW[meta.arrow]}
        </motion.div>
      </AnimatePresence>

      <div className="panel-side-label">{side}側</div>
    </motion.div>
  );
}
