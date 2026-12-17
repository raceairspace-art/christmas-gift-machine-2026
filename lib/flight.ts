import type { Score } from "./music";
type Body = { x: number; z: number };
type Drone = Body & {
  hp: number;
  max: number;
  color: string;
  boss: boolean;
  flash: number;
};
type Shot = Body & { vx: number; vz: number; gift: boolean };
const cyan = "#32faff",
  pink = "#ff2588",
  gold = "#ffca48",
  green = "#70ff8a";
const clamp = (x: number, r: number) => Math.max(-r, Math.min(r, x));
export type Mode = "ready" | "play" | "paused" | "over";
export function flight(
  el: HTMLCanvasElement,
  sound: () => Score | null,
  notify: (mode: Mode) => void,
  player: string,
) {
  const bestKey = player ? "sleigh-best-" + player : "sleigh-best";
  const c = el.getContext("2d")!;
  let mode: Mode = "ready",
    w = 0,
    h = 0,
    unit = 0,
    t = 0,
    score = 0,
    best = 0,
    lives = 3,
    wave = 1,
    streak = 0,
    power = 0,
    immune = 0,
    bank = 0;
  let x = 0,
    target = 0,
    dir = 1,
    fire = 0,
    incoming = 1,
    beat = 0,
    wait = 0,
    age = 0,
    notice = "",
    until = 0,
    kills = 0;
  let swarm: Drone[] = [],
    shots: Shot[] = [],
    sparks: (Body & { dx: number; dz: number; color: string; life: number })[] =
      [];
  const keys = new Set<string>();
  try {
    best = Number(localStorage.getItem(bestKey)) || 0;
  } catch {}
  function resize() {
    const ratio = Math.min(2, devicePixelRatio, 1900 / el.clientWidth);
    w = el.clientWidth;
    h = el.clientHeight;
    el.width = w * ratio;
    el.height = h * ratio;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    unit = Math.min(w / 11.5, h / 9);
  }
  function banner(msg: string, d = 1.3) {
    notice = msg;
    until = t + d;
  }
  function spawn() {
    const boss = wave % 3 === 0;
    age = 0;
    dir = 1;
    incoming = 1.25;
    wait = 0;
    shots = [];
    const rows = boss ? 1 : wave === 1 ? 3 : 4;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < 7; i++) {
        const hp = wave >= 4 && j === 0 ? 2 : 1;
        swarm.push({
          x: (i - 3) * 1.2,
          z: (boss ? 8 : 14) - j * 2.05,
          hp,
          max: hp,
          color: [pink, cyan, gold, green][j],
          boss: false,
          flash: 0,
        });
      }
    if (boss) {
      let hp = 15 + wave;
      swarm.push({
        x: 0,
        z: 13.5,
        hp,
        max: hp,
        color: "#ee54ff",
        boss: true,
        flash: 0,
      });
    }
    banner(
      boss
        ? "BOSS  /  THE NUTCRACKER"
        : "WAVE  " + String(wave).padStart(2, "0"),
    );
  }
  function change(m: Mode) {
    mode = m;
    keys.clear();
    target = x;
    notify(m);
  }
  function start() {
    if (mode !== "paused") {
      x =
        target =
        t =
        power =
        immune =
        score =
        streak =
        fire =
        beat =
        kills =
        bank =
          0;
      wave = 1;
      lives = 3;
      swarm = [];
      sparks = [];
      spawn();
    }
    change("play");
    sound()?.bell(784);
  }
  function burst(b: Body, color: string, n = 18) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28,
        v = 1 + Math.random() * 5;
      sparks.push({
        x: b.x,
        z: b.z,
        dx: v * Math.cos(a),
        dz: v * Math.sin(a),
        life: 0.25 + Math.random() * 0.4,
        color,
      });
    }
  }
  function hit(breach = false) {
    if (!breach && immune > 0) return;
    lives--;
    immune = 1.65;
    streak = power = 0;
    burst({ x, z: 0 }, pink, 42);
    sound()?.voice(225, 0.65, 0.17, 0, 32, "triangle");
    if (lives <= 0) {
      change("over");
      save();
    }
  }
  function save() {
    try {
      localStorage.setItem(bestKey, String(best));
    } catch {}
  }
  function update(dt: number) {
    t += dt;
    age += dt;
    immune -= dt;
    power -= dt;
    fire -= dt;
    incoming -= dt;
    beat -= dt;
    const axis =
      Number(keys.has("ArrowRight") || keys.has("d")) -
      Number(keys.has("ArrowLeft") || keys.has("a"));
    if (axis) target = x + axis * dt * 8;
    const dx = clamp(clamp(target, 4.65) - x, dt * 14);
    bank += ((dx / dt) * 0.026 - bank) * Math.min(1, dt * 10);
    x += dx;
    if (beat <= 0) {
      const note = [98, 147, 196, 247, 131, 196, 262, 294][
        Math.floor(t * 5) % 8
      ];
      sound()?.voice(note, 0.24, 0.031, 0, note, "triangle");
      beat = 0.195;
    }
    sparks = sparks.filter((b) => {
      b.x += dt * b.dx;
      b.z += dt * b.dz;
      b.life -= dt;
      return b.life > 0;
    });
    if (!swarm.length) {
      if (!wait) {
        wait = t + 1.8;
        shots = [];
        score += 500 * wave;
        best = Math.max(score, best);
        save();
        banner("WAVE CLEAR  +" + 500 * wave);
        [523, 659, 784, 1046].forEach((f, i) => sound()?.bell(f, 0.12 * i));
      }
      if (t >= wait) {
        if (wave % 3 === 0) lives = Math.min(3, lives + 1);
        wave++;
        spawn();
      }
      return;
    }
    const speed = Math.min(
      3.6,
      0.65 + wave * 0.14 + 1.1 / (1 + swarm.length * 0.25),
    );
    const edge = swarm.some(
      (b) => dir * b.x + speed * dt > (b.boss ? 3.3 : 4.6),
    );
    if (edge) dir *= -1;
    for (const b of swarm) {
      b.x += dir * speed * dt;
      b.z -= dt * (0.08 + Math.min(wave, 12) * 0.012) + (edge ? 0.43 : 0);
      b.flash -= dt;
    }
    if (swarm.some((b) => b.z < 0.65)) {
      hit(true);
      swarm.forEach((b) => (b.z += 4));
      if (mode === "over") return;
    }
    if (fire <= 0 && age > 0.42) {
      for (const vx of power > 0 ? [-2.4, 0, 2.4] : [0])
        shots.push({ x, z: 0.44, vx, vz: 23, gift: false });
      fire = power > 0 ? 0.119 : 0.188;
      sound()?.voice(940, 0.109, 0.023, 0, 170);
    }
    if (incoming <= 0) {
      const boss = swarm.find((b) => b.boss);
      const b =
        boss && Math.random() < 0.64
          ? boss
          : swarm[Math.floor(Math.random() * swarm.length)];
      const speed = Math.min(10, 4.4 + wave * 0.48);
      for (const spread of b.boss ? [-1.45, 0, 1.45] : [0])
        shots.push({
          x: b.x,
          z: b.z,
          vx: spread + clamp(((x - b.x) * speed) / b.z, 2.5),
          vz: -speed,
          gift: false,
        });
      incoming = Math.max(0.32, 1.15 - wave * 0.095);
    }
    const moving = shots;
    shots = [];
    for (const s of moving) {
      s.x += s.vx * dt;
      s.z += s.vz * dt;
      if (s.z > 16 || s.z < -0.7 || Math.abs(s.x) > 6) continue;
      if (s.vz > 0) {
        const b = swarm.find(
          (b) =>
            Math.abs(s.z - b.z) < (b.boss ? 1 : 0.52) &&
            Math.abs(s.x - b.x) < (b.boss ? 1.25 : 0.5),
        );
        if (b) {
          b.flash = 0.09;
          burst(s, b.color, 4);
          if (--b.hp <= 0) {
            swarm.splice(swarm.indexOf(b), 1);
            burst(b, b.color, b.boss ? 75 : 18);
            streak++;
            score += (b.boss ? 1000 : 100) * mult();
            best = Math.max(best, score);
            sound()?.voice(170, 0.25, 0.08, 0, 38, "triangle");
            if (++kills % 6 === 0 || b.boss)
              shots.push({ x: b.x, z: b.z, vx: 0, vz: -4, gift: true });
          }
          continue;
        }
      } else if (
        Math.abs(s.z) < 0.48 &&
        Math.abs(s.x - x) < (s.gift ? 0.84 : 0.45)
      ) {
        if (s.gift) {
          power = 6;
          burst(s, gold);
          banner("TRIPLE SHOT", 0.9);
          sound()?.bell(988);
        } else hit();
        if (mode === "over") return;
        continue;
      }
      shots.push(s);
    }
  }
  function mult() {
    return Math.min(5, 1 + Math.floor(streak / 5));
  }
  // Perspective projection shared by the track, ships and all projectiles.
  const k = (z: number) => 1 / (1 + 0.044 * z);
  const X = (x: number, z: number) => w / 2 + unit * x * k(z);
  const Y = (z: number) => h * (0.84 - 0.062 * z * k(z));
  function line(
    x: number,
    y: number,
    a: number,
    b: number,
    color: string,
    size: number,
  ) {
    c.strokeStyle = color;
    c.lineWidth = size;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.stroke();
  }
  function orb(x: number, y: number, r: number, col: string | CanvasGradient) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function light(x: number, y: number, r: number, col: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col + "00");
    orb(x, y, r, g);
  }
  function poly(col: string, ...points: number[]) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  function label(
    text: string,
    x: number,
    y: number,
    size: number,
    col: string,
    align: CanvasTextAlign = "center",
  ) {
    c.textAlign = align;
    c.font = "900 " + size + "px Manrope, sans-serif";
    c.fillStyle = col;
    c.fillText(text, x, y);
  }
  function drone(b: Drone) {
    const r = unit * k(b.z) * (b.boss ? 1.2 : 0.41);
    c.save();
    c.translate(X(b.x, b.z), Y(b.z) + r * 1.19);
    c.scale(1, 0.22);
    c.globalAlpha = 0.38;
    light(0, 0, r * 1.2, b.color);
    c.restore();
    c.save();
    c.translate(X(b.x, b.z), Y(b.z));
    c.scale(r, r);
    c.rotate(0.085 * Math.sin(t * 4 + b.x));
    const col = b.flash > 0 ? "#ffffff" : b.color;
    light(0, 0, 1.6, col);
    for (let s of [-1, 1]) {
      poly("#59134b", s * 0.6, 0, s * 1.45, -0.55, s * 1.2, 0.18);
      line(s * 0.7, -0.15, s * 1.46, -0.55, col, 0.098);
      light(s * 1.3, -0.4, 0.36, col);
    }
    c.lineWidth = 0.07;
    c.strokeStyle = gold;
    c.beginPath();
    c.arc(0, -1.04, 0.18, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = gold;
    c.fillRect(-0.22, -1, 0.44, 0.26);
    const g = c.createRadialGradient(-0.36, -0.55, 0.04, 0, 0, 1);
    ["#ffffff", col, "#440d4e", col].forEach((v, i) =>
      g.addColorStop([0, 0.36, 0.85, 1][i], v),
    );
    orb(0, 0, 0.93, g);
    c.beginPath();
    c.ellipse(0, 0.03, 0.86, 0.49, 0, 0, 6.29);
    c.fillStyle = "#080421";
    c.fill();
    c.strokeStyle = gold;
    c.lineWidth = 0.038;
    c.stroke();
    for (const s of [-1, 1])
      poly(
        "#fff36d",
        s * 0.66,
        -0.21,
        s * 0.11,
        0.02,
        s * 0.22,
        0.22,
        s * 0.5,
        0.18,
      );
    if (b.boss) {
      poly(
        gold,
        -0.72,
        -0.7,
        -0.95,
        -1.29,
        -0.33,
        -0.99,
        0,
        -1.56,
        0.33,
        -0.99,
        0.95,
        -1.29,
        0.72,
        -0.7,
      );
      orb(0, -0.99, 0.14, pink);
    }
    if (b.max > 1)
      line(-0.78, 1.11, -0.78 + (1.56 * b.hp) / b.max, 1.11, green, 0.1);
    c.restore();
  }
  function ship() {
    // Project the hull, cockpit and runners from local 3D coordinates.
    const roll = bank * 1.75,
      pitch = 0.77,
      sz = unit * 0.82;
    c.save();
    c.translate(X(x, 0), Y(0));
    if (immune > 0) {
      c.strokeStyle = cyan;
      c.lineWidth = 0.032 * sz;
      c.beginPath();
      c.arc(0, 0, 1.17 * sz, 0, 6.29);
      c.stroke();
      light(0, 0, sz * 1.45, cyan);
    }
    type V = [number, number, number];
    function project([a, b, z]: V): [number, number] {
      const dx = a * Math.cos(roll) + b * Math.sin(roll),
        dy = b * Math.cos(roll) - a * Math.sin(roll);
      const factor =
        sz / (1 + 0.085 * (z * Math.cos(pitch) - dy * Math.sin(pitch)));
      return [
        dx * factor,
        -(dy * Math.cos(pitch) + z * Math.sin(pitch)) * factor,
      ];
    }
    function panel(col: string, ...points: V[]) {
      poly(col, ...points.flatMap(project));
    }
    function trim(a: V, b: V, col: string, width = 0.033) {
      line(...project(a), ...project(b), col, width * sz);
    }
    const nose: V = [0, 0, 1.67],
      ridge: V = [0, 0.41, 0.08];
    for (const s of bank > 0 ? [-1, 1] : [1, -1]) {
      const tip: V = [s * 1.14, 0, -0.63],
        root: V = [s * 0.25, 0, 0.82],
        back: V = [s * 0.35, -0.08, -0.81];
      const edge: V = [s * 0.65, 0.08, -0.34];
      panel("#a60842", root, tip, back);
      panel("#fa215d", root, tip, edge);
      panel("#7a0350", edge, tip, back);
      trim(root, tip, gold);
      trim(tip, back, "#ffce71");
      trim([s * 0.63, 0, -0.77], [s * 0.91, 0, -0.68], cyan, 0.07);
      const a: V = [s * 0.46, -0.23, 0.88],
        b: V = [s * 0.46, -0.23, -0.88];
      trim(a, b, gold, 0.052);
      trim(a, [s * 0.46, 0.04, 1.12], gold, 0.06);
      trim([s * 0.46, 0.04, 1.12], [s * 0.46, 0.13, 1.02], "#fff5ba", 0.05);
      panel(s > 0 ? "#890533" : "#fa104c", nose, ridge, back, [
        s * 0.44,
        0.1,
        -0.11,
      ]);
      panel("#fc3766", nose, [s * 0.44, 0.1, -0.11], [s * 0.35, 0.02, 0.48]);
      trim(nose, [s * 0.44, 0.1, -0.11], gold);
      panel("#78052c", ridge, [0, 0.27, -0.71], back);
      panel("#f83258", ridge, back, [s * 0.44, 0.1, -0.11]);
      panel(
        s > 0 ? "#0e648a" : cyan,
        [0, 0.26, 0.84],
        [s * 0.24, 0.32, 0.13],
        [0, 0.53, 0.03],
      );
      panel(
        "#044363",
        [0, 0.53, 0.03],
        [s * 0.24, 0.32, 0.13],
        [s * 0.23, 0.21, -0.33],
        [0, 0.29, -0.38],
      );
      trim([0, 0.26, 0.84], [s * 0.24, 0.32, 0.13], "white", 0.017);
      trim([0, 0.29, -0.38], [s * 0.23, 0.21, -0.33], gold);
      panel(
        "#1d143c",
        [0, 0.27, -0.71],
        back,
        [s * 0.32, -0.2, -0.8],
        [0, -0.2, -0.8],
      );
      const [a1, b1] = project([s * 0.35, 0, -0.74]);
      const color = power > 0 ? green : cyan;
      orb(a1, b1, sz * 0.196, gold);
      orb(a1, b1, sz * 0.165, "#08052e");
      const trail = sz * (0.64 + 0.12 * Math.sin(t * 48 + s));
      const jet = c.createLinearGradient(a1, b1, a1, b1 + trail);
      jet.addColorStop(0, "white");
      jet.addColorStop(0.32, color);
      jet.addColorStop(1, color + "00");
      c.fillStyle = jet;
      c.beginPath();
      c.moveTo(a1 - sz * 0.117, b1);
      c.lineTo(a1 + sz * 0.117, b1);
      c.lineTo(a1, b1 + trail);
      c.fill();
      light(a1, b1, sz * 0.4, color);
      orb(a1, b1, sz * 0.084, "white");
    }
    c.restore();
  }
  function draw() {
    c.clearRect(0, 0, w, h);
    const floor = (z: number) => Y(z) + unit * 0.55 * k(z);
    for (let i = -6; i <= 6; i++)
      line(
        X(i, -3),
        floor(-3),
        X(i, 19),
        floor(19),
        Math.abs(i) === 5 ? pink : "#8258ee77",
        Math.abs(i) === 5 ? 2 : 1,
      );
    for (let i = -3; i < 19; i++) {
      let z = i - ((t * 3) % 1);
      line(X(-6, z), floor(z), X(6, z), floor(z), "#ad55ff68", 1);
    }
    for (let i = 0; i < 90; i++)
      orb(
        (i * 277 + t * 8) % w,
        (i * 151 + t * ((i % 70) + 19)) % h,
        (i % 3) * 0.7,
        "#fff9",
      );
    line(X(x, 0), Y(0), X(x, 15), Y(15), "#49ffff55", 2);
    for (const b of swarm.slice().sort((a, b) => b.z - a.z)) drone(b);
    for (const b of shots) {
      const u = X(b.x, b.z),
        v = Y(b.z),
        r = unit * k(b.z);
      if (b.gift) {
        light(u, v, r * 0.74, gold);
        c.fillStyle = "#fa155a";
        c.fillRect(u - r * 0.29, v - r * 0.26, r * 0.58, r * 0.52);
        line(u, v - r * 0.3, u, v + r * 0.26, gold, r * 0.11);
        line(
          u - r * 0.31,
          v - r * 0.09,
          u + r * 0.31,
          v - r * 0.09,
          gold,
          r * 0.1,
        );
        for (let s of [-1, 1])
          orb(u + s * r * 0.096, v - r * 0.31, r * 0.093, gold);
      } else {
        const col = b.vz > 0 ? green : pink;
        light(u, v, r * 0.32, col);
        line(u, v, u, v + r * (b.vz > 0 ? 0.42 : -0.32), col, r * 0.115);
        orb(u, v, r * 0.069, "white");
      }
    }
    for (const b of sparks) {
      c.globalAlpha = Math.min(1, b.life * 3);
      orb(X(b.x, b.z), Y(b.z), 1 + 4 * b.life, b.color);
    }
    c.globalAlpha = 1;
    ship();
    const font = Math.min(21, w * 0.045, h * 0.047);
    label(
      String(score).padStart(6, "0"),
      w * 0.046,
      Math.max(58, h * 0.11),
      font,
      "white",
      "left",
    );
    label("WAVE " + wave, w * 0.5, Math.max(58, h * 0.11), font, cyan);
    label(
      "♥".repeat(lives),
      w * 0.954,
      Math.max(58, h * 0.11),
      font,
      pink,
      "right",
    );
    label(
      "×" + mult() + "   /   BEST " + best,
      w * 0.046,
      Math.max(58, h * 0.11) + 19,
      12,
      gold,
      "left",
    );
    if (power > 0)
      label(
        "TRIPLE  " + Math.ceil(power),
        w * 0.954,
        Math.max(58, h * 0.11) + 19,
        12,
        green,
        "right",
      );
    if (t < until && mode === "play")
      label(notice, w / 2, h * 0.62, Math.min(w / 16, 35), gold);
  }
  let frame = 0,
    prev = performance.now();
  function loop(now: number) {
    let dt = Math.min(0.08, (now - prev) / 1000);
    prev = now;
    if (mode === "play") {
      while (dt > 0 && mode === "play") {
        const step = Math.min(dt, 1 / 100);
        update(step);
        dt -= step;
      }
      draw();
    }
    frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (mode === "play") change("paused");
  }
  function key(e: KeyboardEvent) {
    if (e.key === "Escape" || e.key === "p") {
      if (!e.repeat) {
        if (mode === "paused") start();
        else pause();
      }
      return;
    }
    if (mode !== "play") return;
    if (["ArrowLeft", "ArrowRight", "a", "d"].includes(e.key)) {
      e.preventDefault();
      keys.add(e.key);
    }
  }
  function up(e: KeyboardEvent) {
    keys.delete(e.key);
  }
  function move(e: PointerEvent) {
    if (mode === "play" && (e.buttons || e.type === "pointerdown"))
      target = (e.clientX - el.getBoundingClientRect().left - w / 2) / unit;
  }
  function size() {
    resize();
    draw();
  }
  resize();
  spawn();
  draw();
  frame = requestAnimationFrame(loop);
  window.addEventListener("resize", size);
  window.addEventListener("blur", pause);
  document.addEventListener("visibilitychange", pause);
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", up);
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    move(e);
  };
  el.onpointermove = move;
  return {
    start,
    pause,
    importBest(value: number) {
      best = Math.max(value, best);
      save();
      if (mode !== "play") draw();
    },
    results: () => ({ score, best, wave }),
    stop() {
      save();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", size);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", up);
    },
  };
}
