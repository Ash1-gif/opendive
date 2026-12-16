// Deterministic illustrated scenes. Everything is drawn locally at the final resolution.
const canvas = document.querySelector("canvas");
const c = canvas.getContext("2d", { alpha: false });
const cream = "#fffaf2",
  ink = "#301e2b",
  red = "#c83b20",
  peach = "#ffaf7d",
  muted = "#795e61";
const sky = document.querySelector("#sky"),
  logo = document.querySelector("#icon");
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const phase = (t, a, b) => ease((t - a) / (b - a));
function group(x, y, scale, fn, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  fn();
  c.restore();
}
function paint(fill, stroke, width = 1) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function rect(x, y, w, h, r, fill, edge, width) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(fill, edge, width);
}
function circle(x, y, r, fill, edge, width) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  paint(fill, edge, width);
}
function line(x, y, x2, y2, stroke, w) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  paint(null, stroke, w);
}
function path(d, fill, edge, width) {
  const p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (edge) {
    c.lineWidth = width;
    c.strokeStyle = edge;
    c.stroke(p);
  }
}
function text(s, x, y, size, color = ink, weight = 600, align = "left") {
  c.font =
    weight === "italic"
      ? "italic " + size + "px Instrument"
      : weight + " " + size + "px DM";
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(s, x, y);
}
function grad(x, y, u, v, ...colors) {
  let g = c.createLinearGradient(x, y, u, v);
  colors.forEach((f, i) => g.addColorStop(i / (colors.length - 1), f));
  return g;
}
function shadow(fn) {
  c.save();
  c.shadowColor = "#250b2370";
  c.shadowOffsetY = 12;
  c.shadowBlur = 38;
  fn();
  c.restore();
}
function headphones() {
  c.lineCap = "round";
  const arch = "M-65 25 C-98 -127 98 -127 65 25";
  path(arch, null, "#43282c", 19);
  path(
    arch,
    null,
    grad(-67, 0, 73, 4, "#9d7163", "#36212a", "#e9b395", "#613839"),
    13,
  );
  path(
    "M-68 -20 C-58 -106 58 -106 68 -20",
    null,
    grad(0, -85, 0, 20, "#ff9867", "#cb3e24", "#913329"),
    20,
  );
  for (const dir of [-1, 1])
    group(
      dir * 50,
      30,
      1,
      () => {
        rect(
          -24,
          -47,
          48,
          94,
          22,
          grad(-23, -10, 23, 26, "#744648", "#261929", "#714843"),
        );
        rect(
          -14 + (dir === 1 ? 0 : -26),
          -43,
          53,
          84,
          24,
          grad(-20, -38, 30, 20, "#ffdac1", "#ff7941", "#c54329", "#712a24"),
          "#f98f5b",
          2,
        );
        circle(dir * 14, -2, 21, "#a62b1970", "#f79e69", 1.5);
        circle(dir * 14, -2, 15, "#ff784e");
        line(dir * 14 - 4, -3, dir * 14 + 4, -3, "#ffe4be", 3);
        line(dir * 14 - 3, 3, dir * 14 + 3, 3, "#ffe4be", 2);
      },
      -dir * 0.24,
    );
}
function book() {
  group(
    0,
    0,
    1,
    () => {
      rect(-56, -76, 118, 162, 5, "#5a3842");
      rect(-55, -74, 114, 156, 3, cream);
      rect(-58, -80, 114, 156, 4, "#354c40");
      circle(0, -16, 33, "#ffc276");
      path("M-55 25L0 -29L55 25V68H-55Z", "#69795b");
      path("M-55 39L-12 8L22 23L54 -4V73H-55Z", "#203931");
      text("Wild Places", 0, -53, 22, cream, "italic", "center");
      text("VOL. 01", 0, 59, 12, cream, 600, "center");
    },
    -0.13,
  );
}
function box() {
  path("M0 -95L100 -47V59L0 110L-100 59V-47Z", "#fbb669");
  path("M0 3L100 -47V59L0 110Z", "#b6663a");
  path("M0 -95L100 -47L0 3L-100 -47Z", "#ffe2a6");
  path("M-66 -64L-37 -77L63 -29V9L35 23V-15Z", "#e09349");
  path("M-80 13Q-53 53 -16 49M-25 43L-14 49L-20 58", null, ink, 6);
}
function bar(t, command, answer, on, dark) {
  const bg = dark ? "#291c2b" : cream,
    fg = dark ? cream : ink;
  group(252, 596, 1, () => {
    shadow(() => rect(0, 0, 936, 152, 36, bg, dark ? "#76515f" : "#ebc4ac", 2));
    c.drawImage(logo, 26, 21, 52, 52);
    text(command, 98, 57, 32, fg, 650);
    group(743, 46, 1, () => {
      for (const d of [-1, 1]) {
        line(-15, d * 7, 15, d * 7, fg, 3);
        circle(d * 6, d * 7, 4, bg, fg, 3);
      }
    });
    circle(800, 46, 25, dark ? "#4d3949" : "#f2e4da");
    rect(792, 38, 16, 16, 4, fg);
    circle(872, 46, 32, grad(850, 20, 900, 80, "#eb4a25", "#b42d24"));
    for (let i = -2; i <= 2; i++) {
      const h = on
        ? 3 + (14 - 4 * Math.abs(i)) * (0.5 + 0.5 * Math.sin(16 * t + 2 * i))
        : 14 - Math.abs(i) * 5;
      line(872 + 7 * i, 46 - h, 872 + 7 * i, 46 + h, "white", 3.6);
    }
    line(24, 90, 910, 90, dark ? "#583c4b" : "#ebdace", 1.5);
    circle(43, 120, 6, dark ? peach : red);
    text(answer, 65, 129, 25, dark ? "#ffe2ca" : "#603943", 560);
    text("OpenDive", 902, 129, 24, dark ? peach : red, 720, "right");
  });
}
function pin(t, x, y, start) {
  const a = phase(t, start, start + 0.38);
  if (!a) return;
  group(x, y, a, () => {
    const k = (t - start) % 1;
    circle(
      0,
      0,
      21 + 22 * k,
      null,
      "rgba(196,47,19," + (1 - k) * 0.68 + ")",
      4,
    );
    circle(0, 0, 15, red, "white", 4);
  });
}
function order(t) {
  c.save();
  const zoom =
    1 +
    0.09 * (phase(t, 1, 4.7) - phase(t, 5.7, 7.2)) +
    0.12 * (phase(t, 7.2, 9.3) - phase(t, 11, 12.7)) +
    0.04 * phase(t, 14, 18.9);
  const focus = t < 7.2 ? 320 : 1020;
  c.translate(focus, 440);
  c.scale(zoom, zoom);
  c.translate(-focus, -440);

  const tracking = t >= 12.4;
  shadow(() => rect(94, 57, 1252, 500, 30, cream));
  c.save();
  rect(94, 57, 1252, 500, 30, cream);
  c.clip();
  rect(94, 57, 1252, 86, 0, ink);
  text("amazon", 143, 106, 38, "white", 790);
  path("M146 115Q198 136 277 112l-10 10M277 112l-14 -1", null, "#ffab3d", 4);
  rect(365, 75, 590, 49, 12, cream);
  text("Search Amazon", 386, 108, 23, muted, 470);
  rect(894, 75, 61, 49, 10, "#ffc174");
  circle(922, 97, 9, null, ink, 3);
  line(929, 104, 937, 112, ink, 3);
  text("Returns & Orders", 1009, 108, 22, cream, 600);
  rect(1217, 82, 89, 34, 17, "#6b4250");
  text("DEMO", 1262, 106, 17, "#ffdcc9", 730, "center");
  const shift = phase(t, 12.25, 12.83);
  c.save();
  c.beginPath();
  c.rect(94, 143, 1252, 414);
  c.clip();
  c.translate(-1252 * shift, 0);
  text("Your Orders", 150, 208, 42, ink, 740);
  text("2 orders   ·   Last 30 days", 1288, 205, 23, muted, 540, "right");
  for (const [index, name] of [
    "Wild Places",
    "Wireless headphones",
  ].entries()) {
    let y = 229 + index * 159;
    rect(147, y, 1146, 144, 20, "#fff", "#eadbd2", 2);
    rect(161, y + 10, 147, 124, 14, index ? "#ffebe0" : "#f4eedf");
    group(234, y + 74, 0.64, index ? headphones : book);
    text(
      index ? "Arriving today" : "Delivered yesterday",
      339,
      y + 48,
      30,
      index ? "#1a694d" : ink,
      730,
    );
    text(name, 339, y + 91, 27, ink, 600);
    text(
      index ? "Coral   ·   Over-ear" : "Hardcover",
      339,
      y + 120,
      20,
      muted,
      500,
    );
    if (index) {
      rect(940, y + 39, 305, 65, 34, tracking ? "#ecac0a" : "#ffd34d");
      text("Track package", 1093, y + 82, 27, ink, 660, "center");
    } else {
      rect(940, y + 39, 305, 65, 34, cream, "#d4c2b7", 2);
      text("View order", 1093, y + 82, 26, ink, 620, "center");
    }
  }
  const h = phase(t, 3.8, 4.2) * (1 - phase(t, 7.3, 7.64));
  if (h) {
    c.globalAlpha = h;
    rect(327, 400, 221, 51, 13, "#ffbd632a", red, 3);
    c.globalAlpha = 1;
  }
  pin(t, 946, 458, 9.17);
  if (t > 11.76) {
    const k = phase(t, 11.76, 12.35);
    group(1040 + 75 * k, 535 - 65 * k, 1, () =>
      path("M0 0L32 23L17 25L9 39Z", ink, cream, 3),
    );
  }
  c.translate(1252, 0);
  text("Package tracking", 150, 210, 41, ink, 720);
  group(310, 368, 0.99, box, -0.08);
  text("Arriving today", 518, 298, 54, "#196344", 730);
  text("Between 4 PM and 6 PM", 520, 348, 34, ink, 600);
  line(530, 432, 1207, 432, "#e7d8d1", 10);
  const k = phase(t, 12.76, 14.4);
  line(530, 432, 530 + k * 451, 432, "#236449", 10);
  for (const [i, s] of [
    "Ordered",
    "Shipped",
    "Out for delivery",
    "Delivered",
  ].entries()) {
    const x = 530 + 225.6 * i;
    circle(x, 432, 15, i <= k * 2 ? "#226649" : "#dbccc3", cream, 3);
    text(
      s,
      x,
      490,
      23,
      i === 2 ? "#14634b" : ink,
      i === 2 ? 750 : 500,
      "center",
    );
  }
  c.restore();
  c.restore();
  c.restore();
  const line1 =
    t < 6.9
      ? "When will my headphones arrive?"
      : t < 11
        ? "Point to Track package."
        : t < 13.1
          ? "Click."
          : "When should I be home?";
  const response =
    t < 3.2
      ? "Listening…"
      : t < 4
        ? "Reading the order details…"
        : t < 6.9
          ? "Your headphones are due today."
          : t < 9.18
            ? "Listening…"
            : t < 11
              ? "I’ve marked the tracking button."
              : t < 12.33
                ? "Listening…"
                : t < 13.1
                  ? "Opening tracking…"
                  : t < 15.7
                    ? "Checking the delivery window…"
                    : "Today, between 4 PM and 6 PM.";
  bar(t, line1, response, response === "Listening…", false);
}
function music(t, keys) {
  let playing = false,
    track = 0,
    start = 0,
    last = 0;
  for (const [at, key] of keys)
    if (t >= at) {
      if (key === "space") {
        playing = !playing;
        if (playing) start = at;
        else last = at - start;
      }
      if (key === "right") {
        track++;
        start = at;
      }
    }
  let elapsed = playing ? t - start : last;
  let warm = track > 0;
  let light = warm ? "#ffbb77" : "#ffa29c";
  const title = warm ? "Dune Radio" : "Afterglow";
  const color = warm ? "#e55122" : "#ab3454";
  const rotate = elapsed * 1.6;
  shadow(() => rect(94, 57, 1252, 500, 30, ink));
  c.save();
  rect(94, 57, 1252, 500, 30, ink);
  c.clip();
  const haze = c.createRadialGradient(330, 310, 0, 350, 240, 760);
  haze.addColorStop(0, warm ? "#ae4a25" : "#813246");
  haze.addColorStop(1, "#221722");
  rect(90, 54, 1260, 510, 0, haze);
  group(
    407,
    304,
    1,
    () => {
      circle(0, 0, 209, "#120e17", "#794f55", 2);
      for (let i = 72; i < 207; i += 3)
        circle(0, 0, i, null, i % 5 ? "#372936" : "#5e3d45", 0.8);
      for (let a of [0.4, 3.54]) {
        for (let i = -16; i <= 16; i++) {
          c.lineCap = "butt";
          c.beginPath();
          c.arc(0, 0, 140, a + i * 0.018, a + i * 0.018 + 0.0185);
          paint(
            null,
            "rgba(255,225,222," + 0.2 * (1 - Math.abs(i) / 16) + ")",
            133,
          );
        }
      }
      circle(0, 0, 70, color);
      circle(0, 0, 61, null, light, 2);
      text("Side " + (warm ? "B" : "A"), 0, -24, 24, cream, "italic", "center");
      circle(0, 0, 7, ink);
      circle(0, 37, 8, light);
    },
    rotate,
  );
  group(
    335,
    307,
    1,
    () => {
      shadow(() => rect(-189, -189, 378, 378, 9, color));
      c.save();
      rect(
        -189,
        -189,
        378,
        378,
        9,
        grad(0, -190, 0, 190, warm ? "#ffcd79" : "#f5a1a0", color),
      );
      c.clip();
      circle(60, -5, 104, warm ? "#ffedab" : "#ffd8bb");
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.moveTo(-202, 10 + i * 27);
        for (let x = -201; x <= 202; x++)
          c.lineTo(
            x,
            10 +
              26 * i +
              39 * Math.cos(x * 0.013 + i * 0.76 + (warm ? 3 : 0)) +
              11 * Math.sin(x * 0.019 + i * 0.39),
          );
        c.lineTo(201, 211);
        c.lineTo(-205, 211);
        c.closePath();
        paint(
          [color, "#ac3344", "#802441", "#62203b", "#461e37", "#241725"][i],
        );
      }
      text(title, -158, -104, 71, ink, "italic");
      text("OPENDIVE   /   0" + (track + 1), -154, 154, 16, cream, 720);
      c.restore();
    },
    -0.048 + 0.03 * phase(t, 7.36, 8.2),
  );
  const mid = 946;
  text(
    "EVENING MIX     /     0" + (track + 1) + "   OF   02",
    mid,
    151,
    21,
    light,
    700,
    "center",
  );
  text(title, mid, 244, 77, cream, 680, "center");
  text("OpenDive Sessions", mid, 288, 25, "#ecc8c3", 510, "center");
  for (let j = 0; j < 68; j++) {
    let v =
      0.45 +
      0.16 * Math.sin(0.3 * j) +
      0.18 * Math.cos(j * 0.8) +
      0.17 * Math.sin(j * 2.7);
    const h =
      4 + v * (playing ? 22 + 17 * Math.sin(j * 0.13 + t * 6) ** 2 : 19);
    let x = 694 + j * 7.55;
    line(x, 355 - h, x, 355 + h, j < elapsed * 6 ? light : "#805361", 4.4);
  }
  text("0:0" + Math.floor(elapsed), 696, 417, 20, light, 550);
  text(
    playing ? "Playing" : elapsed ? "Paused" : "Ready",
    1202,
    417,
    20,
    light,
    580,
    "right",
  );
  group(mid, 466, 1, () => {
    circle(0, 0, 43, light);
    if (playing) {
      rect(-13, -16, 9, 32, 3, ink);
      rect(4, -16, 9, 32, 3, ink);
    } else path("M-9 -18L18 0L-9 18Z", ink);
    for (let d of [-1, 1])
      group(
        d * 104,
        0,
        1,
        () => {
          path("M-12 -14L10 0L-12 14Z", cream);
          rect(9, -14, 5, 28, 2, cream);
        },
        d < 0 ? Math.PI : 0,
      );
  });
  c.restore();
  const cmd =
    t < 5.55 ? "Press space." : t < 10.9 ? "Press right." : "Press space.";
  let listening = t < 2.1 || (t >= 5.55 && t < 7.5) || (t >= 10.9 && t < 12.9);
  bar(
    t,
    cmd,
    listening
      ? "Listening…"
      : t < 5.55
        ? "Pressed Space"
        : t < 10.9
          ? "Pressed Right Arrow"
          : "Pressed Space",
    listening,
    true,
  );
}
window.frame = (film, t, keys) => {
  c.lineCap = "round";
  c.lineJoin = "round";
  c.drawImage(sky, 0, 0, 1440, 810);
  if (film === "orders") order(t);
  else music(t, keys);
  return canvas.toDataURL("image/jpeg", 0.96).split(",")[1];
};
