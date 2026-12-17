const tau = Math.PI * 2;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const gold = "#ffce71",
  ice = "#50faff",
  pink = "#ff3788";
type Paint = string | CanvasGradient;
export function engine(
  canvas: HTMLCanvasElement,
  sheet: HTMLImageElement,
  crew?: HTMLImageElement,
) {
  const c = canvas.getContext("2d")!;
  const disk = (x: number, y: number, r: number, color: Paint) => {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = color;
    c.fill();
  };
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    disk(x, y, r, g);
  }
  function lamp(x: number, y: number, r: number, color: string) {
    glow(x, y, r * 5, color);
    disk(x, y, r, color);
    disk(x, y, r * 0.56, "#fffde0");
  }
  function line(path: Path2D, color: Paint, width: number) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path);
  }
  function beam(
    x: number,
    y: number,
    a: number,
    b: number,
    col: Paint,
    width: number,
  ) {
    let d = new Path2D();
    d.moveTo(x, y);
    d.lineTo(a, b);
    line(d, col, width);
  }
  function metal(x: number, y: number, w: number, h: number, red = false) {
    const g = c.createLinearGradient(x, y, x + w, y + h);
    (red
      ? ["#490009", "#ff6649", "#bd0617", "#700010", "#ef3526"]
      : ["#50200c", "#efa34c", "#fff2ae", "#ab5421", "#5c250c", "#ffd887"]
    ).forEach((s, i, l) => g.addColorStop(i / (l.length - 1), s));
    return g;
  }
  function block(x: number, y: number, w: number, h: number, red = false) {
    c.fillStyle = metal(x, y, w, 0, red);
    c.fillRect(x, y, w, h);
    c.strokeStyle = "#442410";
    c.lineWidth = 2;
    c.strokeRect(x, y, w, h);
    c.fillStyle = "#ffefad";
    c.fillRect(x + 1, y + 1, w - 2, 2);
  }
  function gear(x: number, y: number, r: number, a: number) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    let g = metal(-r, -r, 2 * r, 2 * r);
    const wheel = new Path2D();
    for (let i = 0; i < 96; i++) {
      let angle = (i * tau) / 96,
        R = i % 4 < 2 ? r : r * 0.88;
      wheel.lineTo(R * Math.cos(angle), R * Math.sin(angle));
    }
    wheel.closePath();
    c.fillStyle = g;
    c.fill(wheel);
    line(wheel, "#6e360e", 2);
    disk(0, 0, r * 0.77, "#2b150f");
    disk(0, 0, r * 0.73, g);
    disk(0, 0, r * 0.68, "#061620");
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6);
      beam(0, 0, r * 0.71, 0, g, r * 0.13);
      disk(r * 0.59, 0, r * 0.038, "#fff7b8");
    }
    disk(0, 0, r * 0.34, g);
    disk(0, 0, r * 0.22, "#411b0c");
    disk(0, 0, r * 0.14, g);
    c.restore();
  }
  function toy(i: number, x: number, y: number, size: number, rotation = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    c.drawImage(
      sheet,
      (i % 2) * 627,
      Math.floor(i / 2) * 627,
      627,
      627,
      -size / 2,
      -size / 2,
      size,
      size,
    );
    c.restore();
  }
  // Portrait numbering follows the original photo order.
  function driver(photo: number, x: number, y: number, size: number) {
    if (!crew?.naturalWidth) return;
    const i = photo - 1;
    c.drawImage(
      crew,
      (i % 3) * 512,
      Math.floor(i / 3) * 512,
      512,
      512,
      x - size / 2,
      y - size,
      size,
      size,
    );
  }
  function consoleAt(x: number, y: number, photo: number, lever: number) {
    c.save();
    c.translate(x, y);
    block(-38, 0, 14, 580);
    block(-53, -36, 20, 48, true);
    beam(26, 0, 37 + lever * 12, -29, gold, 6);
    lamp(37 + lever * 12, -29, 6, lever > 0.5 ? ice : "#ff5722");
    driver(photo, 0, -1, 99);
    block(-52, -10, 107, 32, true);
    beam(-50, -9, 52, -9, gold, 4);
    for (let i = 0; i < 4; i++)
      lamp(6 + i * 12, 6, 3, i < lever * 4 ? ice : gold);
    gear(-28, 6, 20, lever * 1.5);
    c.restore();
  }
  function track(start: number, end: number, height: (x: number) => number) {
    let path = new Path2D();
    for (let x = start; x <= end; x += 2) path.lineTo(x, height(x));
    for (let x = start + 45; x < end; x += 125) {
      let y = height(x);
      block(x - 10, y, 20, 630);
      block(x - 18, y + 35, 36, 19, true);
      beam(x, y + 95, x + 62, y, "#aa6228", 9);
    }
    for (let [width, col] of [
      [38, "#201013"],
      [32, "#c77931"],
      [28, "#ffdb85"],
      [23, "#693013"],
      [17, "#05202c"],
    ] as const)
      line(path, col, width);
    for (let x = start + 12; x < end; x += 32) lamp(x, height(x), 3, gold);
  }
  function flame(x: number, y: number, t: number) {
    for (let i = 0; i < 28; i++) {
      let u = (i / 28 + t * 2) % 1;
      glow(
        x - u * 150,
        y + Math.sin(i * 45) * u * 23,
        6 + 20 * (1 - u),
        i % 2 ? ice : "#ff8826",
      );
    }
    lamp(x, y, 12, "#fffabd");
  }
  return function draw(t: number) {
    const w = canvas.width,
      h = canvas.height;
    const p = (s: number, d: number) => clamp((t - s) / d);
    const roll = 650 * Math.pow(p(1.55, 3.45), 1.45);
    const hill = (x: number) =>
      -80 +
      180 * smooth(clamp(x / 650)) +
      40 * Math.sin(tau * clamp(x / 650)) ** 2;
    const road = (x: number) =>
      100 -
      150 * Math.sin(Math.PI * clamp((x - 1150) / 960)) ** 2 +
      47 * Math.sin(tau * clamp((x - 1150) / 960)) ** 2;
    const car = 1130 + 980 * p(7, 4) ** 1.42;
    const flight = (u: number) =>
      50 -
      170 * Math.sin(u * Math.PI) +
      80 * Math.sin(u * 2 * tau) * Math.sin(Math.PI * u);
    const rocket = 2880 + 970 * p(14, 4) ** 1.35;
    const lift = 80 - 225 * smooth(p(18, 3));
    const box = 4000 + 600 * smooth(p(21, 3));
    const sleigh = 4600 + 940 * p(24, 3) ** 1.6;
    const sy =
      -112 + 160 * smooth(p(24, 3)) - 100 * Math.sin(Math.PI * p(24, 3));
    const rawY =
      t < 5
        ? hill(roll) - 58 - 80 * (1 - p(0, 2))
        : t < 7
          ? 42
          : t < 11
            ? road(car) - 60
            : t < 14
              ? 0
              : t < 18
                ? flight((rocket - 2880) / 970)
                : t < 21
                  ? lift - 35
                  : t < 24
                    ? -175
                    : t < 27
                      ? sy
                      : 48;
    const cy =
      rawY +
      (t >= 11 && t < 14
        ? 40 * (1 - p(11, 0.5)) + 50 * p(13.5, 0.5)
        : t >= 24 && t < 27
          ? -63 * (1 - p(24, 0.6))
          : 0);
    const focus =
      t < 5
        ? roll
        : t < 7
          ? 650 + 480 * p(5, 2)
          : t < 11
            ? car
            : t < 14
              ? 2110 + 770 * p(11, 3)
              : t < 18
                ? rocket
                : t < 21
                  ? 3850 + 150 * smooth(p(18, 1))
                  : t < 24
                    ? box
                    : t < 27
                      ? sleigh
                      : 5540;
    const staffed = !!crew?.naturalWidth;
    const closeUp = (a: number, b: number) =>
      smooth(p(a, 0.9)) * (1 - smooth(p(b - 0.9, 0.9)));
    const feature = staffed
      ? 0.47 * closeUp(6, 11.45) +
        1.25 * closeUp(13.35, 18.25) +
        0.39 * closeUp(23, 27.2)
      : 0;
    const zoom =
      feature +
      1 +
      0.27 * (1 - smooth(p(0, 2))) +
      0.14 * Math.sin(t * 0.9) ** 2 +
      0.32 * smooth(p(27, 3)) +
      2.3 * p(30.6, 1.4) ** 3;
    const scale = Math.min(h / 635, w / 560) * zoom;
    const cam =
      focus -
      (staffed ? 121 * closeUp(18, 22) : 0) +
      (86 - Math.min(86, 95 * feature)) *
        smooth(p(0, 1.6)) *
        (1 - smooth(p(25, 2)));
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    c.fillStyle = "rgba(6,0,33," + 0.74 * smooth(p(10, 4)) + ")";
    c.fillRect(0, 0, w, h);
    c.translate(
      w / 2,
      h * 0.51 + (18 * scale - h * 0.01) * (1 - smooth(p(0, 1.6))),
    );
    c.scale(scale, scale);
    c.translate(-cam, -cy);
    c.lineCap = "round";
    const visible = (x: number, r = 150) =>
      Math.abs(x - cam) < w / 2 / scale + r;
    for (let i = 0; i < 155; i++) {
      let x = cam + ((i * 197 + 2500 - cam * 0.35) % 2400) - 1200;
      let y = ((i * 377 + t * 22) % 1100) - 550;
      if (visible(x, 10)) glow(x, y, 2 + (i % 6), i % 2 ? gold : ice);
    }
    for (let x = -530; x < 5600; x += 270)
      if (visible(x, 220)) {
        c.globalAlpha = 0.38;
        gear(x, 327, 165, t * 0.14);
        gear(x + 171, 145, 98, -t * 0.235);
        c.globalAlpha = 1;
      }
    if (cam < 2100) {
      if (staffed && visible(-150))
        consoleAt(-135, -170, 5, smooth(p(0.64, 0.55)));
      track(-390, 1100, hill);
      let ballY = hill(roll) - 46 - 110 * (1 - p(1.15, 0.4) ** 2);
      block(-16, -900, 32, 570);
      block(-58, -342, 116, 43, true);
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(sign * 39, -303);
        c.rotate(-sign * 0.72 * smooth(p(0.8, 0.55)));
        block(-9, 0, 18, 74);
        beam(0, 74, -sign * 21, 94, gold, 15);
        gear(0, 0, 19, 0);
        c.restore();
      }
      for (let i = 1; i <= 18; i++) {
        let x = roll - i * 7;
        if (x > 0) glow(x, hill(x) - 46, 29 - i, ice + "38");
      }
      glow(roll, ballY, 80, ice + "ab");
      let g = c.createRadialGradient(roll - 10, ballY - 12, 1, roll, ballY, 28);
      ["#ffffff", "#8afffa", "#05cbd4", "#004c68", "#7effff"].forEach((s, i) =>
        g.addColorStop(i / 4, s),
      );
      disk(roll, ballY, 28, g);
      for (let i = 0; i < 10; i++) {
        c.save();
        c.translate(680 + i * 39, 80);
        c.rotate(1.32 * smooth(p(5 + i * 0.2, 0.36)));
        block(-11, -108, 22, 108, i % 2 === 0);
        for (let j = 0; j < 3; j++)
          disk(0, -89 + j * 26, 4, i % 2 ? "#531d0b" : "#ffdd8c");
        c.restore();
      }
    }
    if (visible(1650, 650)) {
      track(1098, 2230, road);
      const a = Math.atan((road(car + 1) - road(car - 1)) / 2);
      if (t > 7 && t < 11) {
        c.save();
        c.translate(car, road(car) - 55);
        c.rotate(a);
        flame(-81, 0, t);
        c.restore();
      }
      c.save();
      c.translate(car, road(car) - 56);
      c.rotate(a);
      if (staffed) driver(1, -8, -3, 68);
      toy(0, 0, 0, 187);
      for (const x of [-59, 48]) {
        c.save();
        c.translate(x, 16);
        c.rotate((car - 1130) / 20);
        for (let j = 0; j < 8; j++) {
          c.rotate(tau / 8);
          beam(3, 0, 11, 0, "#ffce71", 1.6);
        }
        c.restore();
      }
      c.restore();
    }
    const nodes = [
      [2200, 58],
      [2310, -155],
      [2440, 122],
      [2560, -139],
      [2700, 50],
      [2810, 50],
    ];
    if (visible(2520, 420))
      nodes.forEach(([x, y], i) => {
        block(x - 9, y < 0 ? y - 620 : y, 18, 620);
        gear(x, y, 36, t * 0.35);
        if (i) {
          let [a, b] = nodes[i - 1],
            u = p(11 + (i - 1) * 0.6, 0.6);
          if (u) {
            let X = a + (x - a) * u,
              Y = b + (y - b) * u;
            for (let [k, col] of [
              [30, "#ff00892a"],
              [15, "#ff007f5c"],
              [7, pink],
              [2, "white"],
            ] as const)
              beam(a, b, X, Y, col, k);
            lamp(X, Y, 8, pink);
          }
        }
        lamp(x, y, 11, t >= 11 + i * 0.6 ? pink : gold);
      });
    if (visible(3380, 615)) {
      for (let i = 1; i < 7; i++) {
        const x = 2880 + (970 * i) / 7,
          y = flight(i / 7);
        c.save();
        c.translate(x, y);
        c.scale(0.32, 1);
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          c.arc(0, 0, 119 + j * 10, 0, tau);
          c.strokeStyle = j === 1 ? "#fff" : i % 2 ? ice : pink;
          c.lineWidth = 5;
          c.stroke();
        }
        for (let k = 0; k < 12; k++)
          lamp(
            125 * Math.cos((k * tau) / 12 + t),
            125 * Math.sin((k * tau) / 12 + t),
            5,
            ice,
          );
        c.restore();
      }
      const u = (rocket - 2880) / 970;
      c.save();
      c.translate(rocket, flight(u));
      c.rotate(
        Math.atan((flight(u + 0.001) - flight(u - 0.001)) / 1.94) *
          (u === 0 || u === 1 ? 0 : 1),
      );
      if (t > 14 && t < 18) flame(-78, 0, t);
      toy(1, 0, 0, 175);
      if (staffed) {
        // The existing brass porthole stays in front of the pilot.
        c.save();
        c.beginPath();
        c.arc(9, -1, 12.6, 0, tau);
        c.clip();
        disk(9, -1, 13, "#004355");
        driver(2, 13, 19, 30);
        c.fillStyle = "#22ddff24";
        c.fillRect(-6, -15, 30, 30);
        beam(-2, 0, 8, -12, "#ffffff44", 2);
        c.restore();
      }
      c.restore();
    }
    if (visible(4290, 520)) {
      for (let x of [3950, 4045]) {
        block(x - 12, -175, 24, 780);
        for (let j = 0; j < 19; j++) block(x - 17, -156 + j * 33, 34, 10, true);
      }
      if (staffed) consoleAt(3880, lift + 42, 3, smooth(p(18, 0.53)));
      block(3926, lift + 32, 145, 26, true);
      for (let i = 0; i < 6; i++)
        gear(4110 + i * 84, -54, 45, (i % 2 ? 1 : -1) * p(21, 3) * 14);
      block(4060, -111, 505, 21);
      for (let i = 0; i < 17; i++)
        block(4060 + ((i * 30 + p(21, 3) * 600) % 510), -114, 15, 21, true);
    }
    const stow = staffed ? smooth(p(23.16, 0.84)) : 0;
    if (t < 24) toy(3, box - 47 * stow, lift - 26 - 17 * stow, 142 - 56 * stow);
    if (visible(sleigh, 280) && t < 27.35) {
      c.save();
      c.translate(sleigh, sy);
      c.rotate(-0.26 * Math.sin(tau * p(24, 3)));
      c.scale(1 - 0.98 * p(26.95, 0.4), 1 - 0.98 * p(26.95, 0.4));
      if (t >= 24) {
        flame(-103, 5, t);
        toy(3, staffed ? -53 : -6, staffed ? -76 : -59, staffed ? 86 : 142);
      }
      if (staffed) {
        beam(36, -21, 79, -38, "#f5bb52", 2);
        beam(51, -27, 81, -36, "#e69234", 2);
        driver(4, 17, 0, 116);
      }
      toy(2, 0, 0, 238);
      c.restore();
    }
    if (visible(5540, 420)) {
      c.save();
      c.translate(5540, 48);
      const charge = p(27, 4);
      glow(0, 0, 350, "#6114ed");
      disk(0, 0, 172, "#090520");
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        c.arc(0, 0, 143 + i * 7, 0, tau);
        c.setLineDash([10 + i * 3, 4 + i]);
        c.lineDashOffset = t * (i % 2 ? -110 : 135);
        c.strokeStyle = [ice, "#fff", pink, gold][i % 4];
        c.lineWidth = 5;
        c.stroke();
      }
      c.setLineDash([]);
      for (let i = 0; i < 240; i++) {
        let a = i * 2.4 + t * (1 + charge * 2),
          r = 20 + ((i * 83 + t * 105) % 310);
        glow(Math.cos(a) * r, Math.sin(a) * r, 2 + (i % 8), i % 3 ? ice : pink);
      }
      glow(0, 0, 25 + charge * 190, ice);
      if (t >= 27.4 && t < 30.4) {
        c.font = "bold 142px Georgia";
        c.fillStyle = "white";
        c.textAlign = "center";
        c.fillText(String(Math.ceil(30.4 - t)), 0, 46);
      }
      c.restore();
    }
    for (let [s, x, y] of [
      [5, 680, 44],
      [7, 1070, 48],
      [11, 2200, 57],
      [14, 2810, 50],
      [18, 3930, 50],
      [21, 4060, -118],
      [24, 4580, -110],
      [27, 5540, 48],
    ]) {
      let u = p(s, 0.78);
      if (!u || u === 1) continue;
      for (let i = 0; i < 54; i++) {
        let a = i * 1.7,
          r = (80 + i * 4) * u;
        glow(
          x + Math.cos(a) * r,
          y + Math.sin(a) * r + 120 * u * u,
          9 * (1 - u),
          i % 3 ? gold : ice,
        );
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "rgba(255,250,220," + p(31.28, 0.72) + ")";
    c.fillRect(0, 0, w, h);
  };
}
