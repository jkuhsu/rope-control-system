"use client";
import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/client";
import { PollResult } from "@/lib/usePolling";

export function StatusBar({ label, poll }: { label: string; poll: PollResult }) {
  const router = useRouter();
  const dotCls = poll.stale ? "dot bad" : poll.highLatency ? "dot warn" : "dot";
  const latText = poll.latency === null
    ? "連線中…"
    : poll.stale ? "已離線"
    : `${poll.latency} ms`;

  return (
    <>
      <div className="statusbar">
        <span className={dotCls} />
        <span className="lat">{latText}</span>
        <span className="sb-spacer" />
        <span className="sb-label">{label}</span>
        <button className="sb-logout" onClick={() => { clearSession(); router.replace("/"); }}>
          登出
        </button>
      </div>
      {poll.stale && (
        <div className="warn-banner bad">⚠ 連線中斷，畫面可能不是最新狀態</div>
      )}
      {!poll.stale && poll.highLatency && (
        <div className="warn-banner">⚠ 延遲偏高（{poll.latency} ms），命令可能慢半拍</div>
      )}
    </>
  );
}
