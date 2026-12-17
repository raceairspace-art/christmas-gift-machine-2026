import { useEffect, useRef, useState } from "react";
import { engine } from "./engine";
const phases = [
  [0, "Ignition", "Initializing Christmas protocols…"],
  [1.55, "Gravity test", "Checking holiday cheer levels…"],
  [5, "Chain reaction", "Deploying unnecessary complexity…"],
  [7, "Grand Prix", "Sleigh speed limit exceeded."],
  [11, "Laser relay", "Activating laser systems…"],
  [14, "Orbital launch", "Engineering approval pending…"],
  [18, "Gift elevator", "Ignoring engineering approval…"],
  [21, "Special delivery", "Calculating festive trajectory…"],
  [24, "Rocket sleigh", "Brace for reindeer turbulence."],
  [27, "Portal online", "Interdimensional portal online…"],
  [30.4, "Destination locked", "Gift delivery successful."],
] as const;
type Props = {
  crew: boolean;
  done: () => void;
  status: string;
  cue: (t: number, last: number) => void;
};
export default function Machine({ done, status, cue, crew }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null),
    progress = useRef<HTMLProgressElement>(null);
  const [step, show] = useState(-1);
  useEffect(() => {
    const el = canvas.current!,
      sheet = new Image();
    const people = crew ? new Image() : undefined;
    if (people) people.src = "/crew.webp";
    const ignition = performance.now() + 2350;
    let frame = 0,
      disposed = false,
      start = 0,
      last = -1,
      phase = -1;
    function resize() {
      const ratio = Math.min(devicePixelRatio, 1.75, 1800 / innerWidth);
      if (start === -1) start = 0;
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
    }
    resize();
    window.addEventListener("resize", resize);
    sheet.onload = () => {
      if (disposed) return;
      if (!el.getContext("2d")) return done();
      const draw = engine(el, sheet, people);
      function tick(now: number) {
        if (now < ignition) {
          if (start !== -1) {
            draw(0);
            start = -1;
            show(0);
          }
          frame = requestAnimationFrame(tick);
          return;
        }
        if (start <= 0) start = now;
        const t = (now - start) / 1000;
        if (t >= 32) return done();
        while (phase < phases.length - 1 && t >= phases[phase + 1][0])
          show(++phase);
        cue(t, last);
        last = t;
        draw(t);
        progress.current!.value = t;
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    };
    sheet.onerror = () => {
      if (!disposed) done();
    };
    sheet.src = "/toys.webp";
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);
  const custom = status.split("\n").filter(Boolean);
  return (
    <main className="machine">
      <canvas
        ref={canvas}
        aria-label="A Christmas chain reaction carries your gift to an interdimensional portal"
      />
      <div className="dial">
        <small>✦　 NORTH POLE　 /　 2026　 ✦</small>
        <h2>{phases[step]?.[1] || "Warming up"}</h2>
      </div>
      <div className="readout">
        <div role="status">
          {custom[step - 1] || phases[step]?.[2] || "Starting the workshop…"}
        </div>
        <progress ref={progress} max="32" aria-label="Delivery progress" />
        <button onClick={done}>Skip to gift →</button>
      </div>
    </main>
  );
}
