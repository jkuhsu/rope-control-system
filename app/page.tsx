"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ALL_ROLES, RoleId, isLeader } from "@/lib/config";
import { login, saveSession, loadSession } from "@/lib/client";

export default function EntryPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<RoleId | null>(null);

  useEffect(() => {
    const s = loadSession();
    if (s) router.replace(isLeader(s.role) ? `/leader/${s.role}` : `/rope/${s.role}`);
  }, [router]);

  return (
    <div className="entry-page">
      <motion.div
        className="entry-header"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1>柳　絮　紛　飛</h1>
        <p>升空指揮系統</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.15 }}
      >
        <FloorPlan onPick={setSelected} />
      </motion.div>

      <AnimatePresence>
        {selected && (
          <PinModal
            role={selected}
            onClose={() => setSelected(null)}
            onSuccess={(token) => {
              saveSession({ role: selected, token, label: ALL_ROLES[selected].label });
              router.push(isLeader(selected) ? `/leader/${selected}` : `/rope/${selected}`);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Floor plan ───────────────────────────────────────────────────────────────
// Layout (after 90° CCW from original sketch):
//   TOP    = 學務處
//   BOTTOM = 操場  (commanders here)
//   LEFT   = 早餐部  (A upper, C lower)
//   RIGHT  = 實驗大樓 (B upper, D lower)

function FloorPlan({ onPick }: { onPick: (r: RoleId) => void }) {
  return (
    <div className="fp-wrap">
      <div className="fp-svg-box">

        {/* ── SVG building ── */}
        <svg viewBox="0 0 100 160" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Outer wall */}
          <rect x="2" y="6" width="96" height="148" rx="8"
            stroke="rgba(255,255,255,0.22)" strokeWidth="1" fill="rgba(255,255,255,0.015)" />

          {/* Edge labels */}
          <text x="50" y="3.5" textAnchor="middle"
            fill="rgba(255,255,255,0.3)" fontSize="4" letterSpacing="1.5">學務處</text>
          <text x="50" y="159" textAnchor="middle"
            fill="rgba(255,255,255,0.3)" fontSize="4" letterSpacing="1.5">操場</text>

          {/* Rope tick marks — left wall */}
          {/* A area (upper): ropes 1, 2 */}
          <line x1="2" y1="42" x2="8" y2="42" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8"/>
          <line x1="2" y1="52" x2="8" y2="52" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8"/>
          <text x="10" y="44"  fill="rgba(255,255,255,0.28)" fontSize="3.5">1</text>
          <text x="10" y="54"  fill="rgba(255,255,255,0.28)" fontSize="3.5">2</text>
          {/* C area (lower): ropes 5, 6 */}
          <line x1="2" y1="104" x2="8" y2="104" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8"/>
          <line x1="2" y1="114" x2="8" y2="114" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8"/>
          <text x="10" y="106" fill="rgba(255,255,255,0.28)" fontSize="3.5">5</text>
          <text x="10" y="116" fill="rgba(255,255,255,0.28)" fontSize="3.5">6</text>

          {/* Rope tick marks — right wall */}
          {/* B area (upper): ropes 3, 4 */}
          <line x1="92" y1="42" x2="98" y2="42" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8"/>
          <line x1="92" y1="52" x2="98" y2="52" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8"/>
          <text x="87" y="44"  fill="rgba(255,255,255,0.28)" fontSize="3.5">3</text>
          <text x="87" y="54"  fill="rgba(255,255,255,0.28)" fontSize="3.5">4</text>
          {/* D area (lower): ropes 7, 8 */}
          <line x1="92" y1="104" x2="98" y2="104" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8"/>
          <line x1="92" y1="114" x2="98" y2="114" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8"/>
          <text x="87" y="106" fill="rgba(255,255,255,0.28)" fontSize="3.5">7</text>
          <text x="87" y="116" fill="rgba(255,255,255,0.28)" fontSize="3.5">8</text>

          {/* 放映機 — projector device, upper center */}
          <rect x="37" y="52" width="26" height="18" rx="2"
            stroke="rgba(138,180,255,0.3)" strokeWidth="0.8" fill="rgba(138,180,255,0.05)"/>
          {/* projector stand */}
          <line x1="50" y1="70" x2="50" y2="76" stroke="rgba(138,180,255,0.2)" strokeWidth="0.8"/>
          <line x1="44" y1="76" x2="56" y2="76" stroke="rgba(138,180,255,0.2)" strokeWidth="0.8"/>
          <text x="50" y="63" textAnchor="middle"
            fill="rgba(138,180,255,0.45)" fontSize="4.5">放映機</text>

          {/* 菇 — mushroom device, lower center */}
          <circle cx="50" cy="112" r="14"
            stroke="rgba(196,168,255,0.3)" strokeWidth="0.8" fill="rgba(196,168,255,0.04)"/>
          <text x="50" y="115" textAnchor="middle"
            fill="rgba(196,168,255,0.45)" fontSize="6" fontWeight="600">菇</text>

          {/* Rope lines (decorative dashes) */}
          <line x1="2"  y1="42" x2="37" y2="57" stroke="rgba(255,255,255,0.07)" strokeWidth="0.6" strokeDasharray="2,2"/>
          <line x1="2"  y1="52" x2="37" y2="64" stroke="rgba(255,255,255,0.07)" strokeWidth="0.6" strokeDasharray="2,2"/>
          <line x1="98" y1="42" x2="63" y2="57" stroke="rgba(255,255,255,0.07)" strokeWidth="0.6" strokeDasharray="2,2"/>
          <line x1="98" y1="52" x2="63" y2="64" stroke="rgba(255,255,255,0.07)" strokeWidth="0.6" strokeDasharray="2,2"/>
          <line x1="2"  y1="104" x2="36" y2="104" stroke="rgba(255,255,255,0.07)" strokeWidth="0.6" strokeDasharray="2,2"/>
          <line x1="2"  y1="114" x2="36" y2="108" stroke="rgba(255,255,255,0.07)" strokeWidth="0.6" strokeDasharray="2,2"/>
          <line x1="98" y1="104" x2="64" y2="104" stroke="rgba(255,255,255,0.07)" strokeWidth="0.6" strokeDasharray="2,2"/>
          <line x1="98" y1="114" x2="64" y2="108" stroke="rgba(255,255,255,0.07)" strokeWidth="0.6" strokeDasharray="2,2"/>
        </svg>

        {/* ── Rope coordinator buttons (overlaid) ── */}
        {/* LEFT: A (upper) */}
        <RoleBtn role="A" label="A" sub="繩 1·2"
          className="fp-role fp-left-top" onPick={onPick} />
        {/* LEFT: C (lower) */}
        <RoleBtn role="C" label="C" sub="繩 5·6"
          className="fp-role fp-left-bottom" onPick={onPick} />
        {/* RIGHT: B (upper) */}
        <RoleBtn role="B" label="B" sub="繩 4·3"
          className="fp-role fp-right-top" onPick={onPick} />
        {/* RIGHT: D (lower) */}
        <RoleBtn role="D" label="D" sub="繩 8·7"
          className="fp-role fp-right-bottom" onPick={onPick} />

        {/* ── Commander buttons (bottom, outside building) ── */}
        <RoleBtn role="eat-leader" label="早餐側" sub="指揮"
          className="fp-role fp-leader fp-cmd-left" onPick={onPick} />
        <RoleBtn role="lab-leader" label="實驗側" sub="指揮"
          className="fp-role fp-leader fp-cmd-right" onPick={onPick} />
      </div>
    </div>
  );
}

function RoleBtn({
  role, label, sub, className, onPick,
}: {
  role: RoleId; label: string; sub: string;
  className: string; onPick: (r: RoleId) => void;
}) {
  return (
    <button className={className} onClick={() => onPick(role)}>
      <span className="fp-circle">{label}</span>
      <span className="fp-sub">{sub}</span>
    </button>
  );
}

// ─── PIN modal ────────────────────────────────────────────────────────────────
function PinModal({
  role, onClose, onSuccess,
}: {
  role: RoleId;
  onClose: () => void;
  onSuccess: (token: string) => void;
}) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => { ref.current?.focus(); }, []);

  async function submit() {
    if (pin.length !== 5 || busy) return;
    setBusy(true); setErr("");
    try {
      const { token } = await login(role, pin);
      onSuccess(token);
    } catch (e: any) {
      setErr(e.message || "登入失敗");
      setPin(""); setBusy(false);
    }
  }

  return (
    <motion.div className="modal-backdrop"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div className="modal"
        initial={{ scale: 0.92, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
        onClick={e => e.stopPropagation()}
      >
        <h2>輸入密碼</h2>
        <div className="role-hint">{ALL_ROLES[role].label}</div>
        <input
          ref={ref}
          className="pin-input"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={5}
          value={pin}
          placeholder="· · · · ·"
          onChange={e => setPin(e.target.value.replace(/\D/g, "").slice(0, 5))}
          onKeyDown={e => e.key === "Enter" && submit()}
        />
        <div className="err">{err}</div>
        <div className="actions">
          <button className="btn" onClick={onClose} disabled={busy}>取消</button>
          <button className="btn primary" onClick={submit} disabled={pin.length !== 5 || busy}>
            {busy ? "…" : "進入"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
