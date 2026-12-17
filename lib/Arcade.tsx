import { useRef, useEffect, useState } from "react";
import { Trophy, Pause, Volume2, VolumeX, X } from "lucide-react";
import { flight, type Mode } from "./flight";
import type { Score } from "./music";
export default function Arcade({
  close,
  sound,
  audible,
  toggle,
  name,
  player,
}: {
  close: () => void;
  sound: () => Score | null;
  audible: boolean;
  toggle: () => void;
  name: string;
  player: string;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null),
    game = useRef<ReturnType<typeof flight> | null>(null);
  const [mode, set] = useState<Mode>("ready");
  type Row = { rank: number; name: string; score: number; you: boolean };
  const [rows, board] = useState<Row[] | null>(null);
  const [offline, fail] = useState(false);
  const request = useRef(0),
    confirmed = useRef(0);
  async function refresh(force = true) {
    if (!player || !game.current) return;
    const best = game.current.results().best;
    if (!force && best <= confirmed.current) return;
    const serial = ++request.current;
    try {
      const res = await fetch("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: player,
          score: best > confirmed.current ? best : 0,
        }),
        keepalive: true,
      });
      if (!res.ok) throw Error();
      const data: Row[] = await res.json();
      if (serial !== request.current) return;
      const mine = data.find((r) => r.you)?.score ?? 0;
      confirmed.current = mine;
      game.current?.importBest(mine);
      board(data);
      fail(false);
    } catch {
      if (serial === request.current) fail(true);
    }
  }
  useEffect(() => {
    const dialog = modal.current!;
    dialog.showModal();
    const prior = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    game.current = flight(canvas.current!, sound, set, player);
    const leave = () => {
      void refresh(false);
    };
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
      dialog.close();
      game.current?.stop();
      document.documentElement.style.overflow = prior;
    };
  }, []);
  useEffect(() => {
    if (!player) return;
    const poll = () => {
      if (!document.hidden) void refresh(mode !== "play");
    };
    poll();
    const timer = setInterval(poll, mode === "play" ? 5000 : 10000);
    return () => clearInterval(timer);
  }, [mode, player]);
  const stats = game.current?.results();
  return (
    <dialog
      ref={modal}
      onCancel={(e) => e.preventDefault()}
      className="arena"
      role="dialog"
      aria-modal="true"
      aria-label="Sleigh Shift"
    >
      <canvas
        ref={canvas}
        aria-label="Drag to steer or use left and right arrows"
      />
      <div className="cockpit">
        <button aria-label="Exit game" onClick={close}>
          <X />
        </button>
        <span>SLEIGH SHIFT</span>
        <button
          aria-label={audible ? "Mute game" : "Enable game sound"}
          onClick={toggle}
        >
          {audible ? <Volume2 /> : <VolumeX />}
        </button>
        {mode === "play" && (
          <button aria-label="Pause game" onClick={() => game.current?.pause()}>
            <Pause />
          </button>
        )}
      </div>
      {mode !== "play" && (
        <div className="gameMenu">
          <small>
            {mode === "over"
              ? "WAVE " + stats?.wave + "　 /　 BEST " + stats?.best
              : "NORTH POLE ARCADE"}
          </small>
          <h2>
            {mode === "ready"
              ? "Sleigh Shift"
              : mode === "over"
                ? "Run complete"
                : "Paused"}
          </h2>
          <p>
            {mode === "over"
              ? name + " scored " + stats?.score + " points."
              : "Stop the rogue ornaments before they reach your sleigh. Catch gifts for triple fire."}
          </p>
          <p>Drag to steer or use ← → keys. Auto-fire is on.</p>
          <button className="fly" onClick={() => game.current?.start()}>
            {mode === "over"
              ? "Fly again"
              : mode === "ready"
                ? "Start flight"
                : "Resume"}
          </button>
          <button onClick={close}>Back to card</button>
          <div className="leaders">
            <h3>
              <Trophy size={18} /> Leaderboard
            </h3>
            {!player ? (
              <p>
                Practice mode · Open your personal card link to join the shared
                leaderboard.
              </p>
            ) : (
              <>
                {offline ? (
                  <p role="status">Couldn’t sync scores. Retrying…</p>
                ) : !rows ? (
                  <p>Loading scores…</p>
                ) : !rows.length ? (
                  <p>First flight wins the top spot.</p>
                ) : null}
                {rows?.length ? (
                  <ol>
                    {rows.map((row, i) => (
                      <li key={i} className={row.you ? "mine" : ""}>
                        <span>#{row.rank}</span>
                        <span>
                          {row.name}
                          {row.you && <b>YOU</b>}
                        </span>
                        <span>{row.score.toLocaleString("en-US")}</span>
                      </li>
                    ))}
                  </ol>
                ) : null}
                <p>Card recipients can see your first name and best score.</p>
              </>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
