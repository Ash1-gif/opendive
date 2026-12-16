// The scenes are drawn locally. The cursor animates the illustration only.
(() => {
  const root = document.querySelector(".studio"),
    scene = root.querySelector(".orbit");
  const orb = root.querySelector(".ember"),
    fly = root.querySelector(".fly"),
    prompt = root.querySelector(".preview");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x) => Math.max(0, Math.min(x, 1));
  function smooth(t, a, b) {
    const u = clamp((t - a) / (b - a));
    return u * u * (3 - 2 * u);
  }
  const tau = Math.PI * 2;
  const white = "#fff7f2",
    gold = "#ffc271",
    orange = "#ff7a47",
    mint = "#8addaf",
    plum = "#292330",
    muted = "#c3aebb";
  const tiles = [
    ["Notes", 107, -5, 5.17, 5.59],
    ["Modeler", 46, 3, 5.9, 7.24],
    ["Wireframes", -194, -5, 7.59, 8.07],
    ["Calendar", -134, 4, 8.33, 8.72],
    ["Video editor", -13, -3, 9.08, 10.53],
    ["Analytics", -72, 5, 10.84, 12.02],
  ].map(([label, angle, roll, start, end], i) => {
    const canvas = document.createElement("canvas");
    canvas.className = "satellite";
    canvas.width = 720;
    canvas.height = 468;
    const c = canvas.getContext("2d");
    c.scale(2, 2);
    scene.append(canvas);
    return { canvas, c, label, angle, roll, start, end, i, progress: -1 };
  });
  // Project a low-poly propeller plane into the modeler's viewport.
  function plane(c, x, y, size, angle, build) {
    const cs = Math.cos(angle),
      sn = Math.sin(angle);
    const project = ([u, v, h]) => {
      const z = sn * u + cs * v,
        d = 480 / (480 - z);
      return [
        x + size * (cs * u - sn * v) * d,
        y + size * (z * 0.37 - h) * d,
        z,
      ];
    };
    const faces = [];
    const face = (pts, fill) => {
      const a = pts.map(project);
      faces.push([a, fill, a.reduce((n, p) => n + p[2], 0) / a.length]);
    };
    for (const dir of [-1, 1]) {
      face(
        [
          [-32, 0, 5],
          [29, 0, 5],
          [2, dir * 103, 12],
          [-19, dir * 103, 12],
        ],
        dir === 1 ? orange : gold,
      );
      face(
        [
          [-94, 0, 2],
          [-72, 0, 1],
          [-82, dir * 37, 5],
          [-95, dir * 37, 5],
        ],
        gold,
      );
    }
    const rings = [
      [-103, 3, 1],
      [-65, 8, 2],
      [-10, 17, 1],
      [32, 17, 1],
      [60, 12, -1],
      [69, 3, -2],
    ];
    const point = ([u, r, h], j) => [
      u,
      r * Math.cos((j * tau) / 10),
      h + r * Math.sin((j * tau) / 10),
    ];
    for (let i = 1; i < rings.length; i++)
      for (let j = 0; j < 10; j++) {
        const a = rings[i - 1],
          b = rings[i];
        face(
          [point(a, j), point(a, j + 1), point(b, j + 1), point(b, j)],
          i === 3 && j >= 1 && j <= 3
            ? "#512d40"
            : j === 9 || j === 5
              ? orange
              : j < 5
                ? "#fff0d6"
                : "#b97054",
        );
      }
    face(
      [
        [-98, 0, 1],
        [-102, 0, 33],
        [-88, 0, 32],
        [-67, 0, 2],
      ],
      orange,
    );
    for (const dir of [-1, 1]) {
      const spin = build * 30,
        dy = dir * Math.sin(spin) * 37,
        dz = dir * Math.cos(spin) * 37;
      face(
        [
          [70, -2, 0],
          [70, dy - 3, dz],
          [70, dy + 3, dz],
          [70, 2, 0],
        ],
        "#ffc99f",
      );
    }
    for (const [a, fill] of faces.sort((a, b) => a[2] - b[2])) {
      c.beginPath();
      for (const p of a) c.lineTo(p[0], p[1]);
      c.closePath();
      c.fillStyle = build > 0.38 ? fill : "#492e40";
      c.fill();
      c.lineWidth = build > 0.38 ? 0.7 : 1.2;
      c.strokeStyle = build > 0.38 ? fill : "#ffc285";
      c.stroke();
    }
  }
  function draw(tile, p) {
    if (tile.progress === p) return;
    tile.progress = p;
    const { c, label, i } = tile;
    const box = (x, y, w, h, fill, r = 4) => {
      c.fillStyle = fill;
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    };
    const dot = (x, y, r, color) => box(x - r, y - r, 2 * r, 2 * r, color, r);
    const text = (
      s,
      x,
      y,
      sz = 13,
      color = white,
      weight = 560,
      align = "left",
    ) => {
      c.textAlign = align;
      c.font = weight + " " + sz + "px DM, system-ui";
      c.fillStyle = color;
      c.fillText(s, x, y);
    };
    c.clearRect(0, 0, 360, 234);
    c.save();
    c.beginPath();
    c.roundRect(2, 2, 356, 230, 15);
    c.clip();
    box(0, 0, 360, 234, plum);
    box(0, 0, 360, 33, i === 5 ? "#22674d" : "#443948", 0);
    [orange, gold, mint].forEach((col, j) => dot(17 + 15 * j, 17, 4.6, col));
    text(label, 184, 22, 15, white, 650, "center");
    if (i === 0) {
      box(0, 33, 83, 205, "#342c38");
      for (let j = 0; j < 4; j++) {
        if (!j) box(9, 43, 65, 36, "#95612e", 7);
        box(16, 54 + j * 43, 46, 5, j ? "#766879" : gold);
        box(16, 64 + j * 43, 34, 4, j ? "#584957" : "#ffd28c");
      }
      text("Plane specs", 101, 75, 24, white, 710);
      ["High wing", "Jump door", "Sunset orange"].forEach((task, j) => {
        const y = 108 + j * 42,
          done = p > (j + 0.22) / 3;
        dot(114, y, 11, done ? gold : "#786876");
        if (done) text("✓", 114, y + 6, 17, plum, 880, "center");
        else dot(114, y, 9, plum);
        text(task, 137, y + 6, 18, done ? gold : white);
      });
    }
    if (i === 1) {
      // Keep the perspective grid and rotating plane below the title bar.
      c.beginPath();
      c.rect(0, 33, 360, 201);
      c.clip();
      box(0, 33, 360, 201, "#3e364b", 0);
      const grid = c.createLinearGradient(0, 33, 0, 234);
      grid.addColorStop(0, "rgba(255, 202, 180, 0)");
      grid.addColorStop(0.35, "rgba(255, 202, 180, 0.16)");
      grid.addColorStop(1, "rgba(255, 202, 180, 0.23)");
      c.strokeStyle = grid;
      c.beginPath();
      for (let j = -9; j <= 9; j++) {
        c.moveTo(180 + j * 20, 33);
        c.lineTo(180 + j * 43, 234);
      }
      for (let y = 42; y < 234; y += 9 + (y - 33) * 0.07) {
        c.moveTo(0, y);
        c.lineTo(360, y);
      }
      c.stroke();
      plane(c, 190, 140, 1.22, -0.44 + p * 5.94, p);
      for (let j = 0; j < 5; j++) {
        box(12, 46 + j * 27, 22, 22, "#241c2f");
        text(
          ["✥", "↕", "↻", "⊞", "+"][j],
          23,
          62 + j * 27,
          14,
          j === 2 ? gold : white,
          600,
          "center",
        );
      }
      dot(324, 61, 11, "#ef6f63");
      dot(308, 74, 8, mint);
      dot(334, 80, 8, gold);
    }
    if (i === 2) {
      text("Canvas  /  Flight", 14, 54, 12, muted);
      for (let j = 0; j < 3; j++) {
        const x = 18 + 111 * j;
        box(x, 65, 98, 153, j === 2 && p > 0.6 ? "#feaf6b" : "#998399", 12);
        box(x + 2, 67, 94, 149, j === 2 && p > 0.6 ? "#663233" : "#251c2a", 10);
        box(x + 33, 72, 32, 4, "#756477");
        text(["Hangar", "Flight 01", "Ready"][j], x + 9, 99, 15, white, 680);
        if (j !== 2 || p > 0.4) plane(c, x + 53, 141, 0.36, 0.25 + j * 0.3, 1);
        box(x + 11, 180, 76, 23, j === 2 && p < 0.55 ? "#514756" : gold, 12);
        text(
          ["Select", "Play", "Fly"][j],
          x + 49,
          196,
          12,
          plum,
          780,
          "center",
        );
      }
    }
    if (i === 3) {
      text("Launch week", 14, 60, 18);
      for (let j = 0; j < 5; j++) {
        text(
          ["Mon", "Tue", "Wed", "Thu", "Fri"][j],
          42 + 67 * j,
          86,
          13,
          muted,
          580,
          "center",
        );
        box(9 + 67 * j, 94, 1, 145, "#483b4b");
        box(9, 94 + 31 * j, 336, 1, "#483b4b");
      }
      const event = (a, b, name, color) => {
        box(12 + a * 67, b, 62, 43, color);
        text(name, 17, b + 18, 11, plum, 720);
        text("10 AM", 17, b + 34, 10, plum);
      };
      event(0, 102, "Design", "#d1b3f2");
      event(1, 151, "Build", mint);
      if (p > 0.2) event(3, 105, "Playtest", gold);
      if (p > 0.7) event(4, 171, "Release", "#ff8c73");
    }
    if (i === 4) {
      text("Project media", 12, 55, 12);
      for (let j = 0; j < 3; j++) {
        box(13, 65 + j * 26, 36, 22, [gold, mint, "#df768c"][j]);
        text(["Shot", "Title", "Music"][j], 57, 81 + j * 26, 12);
      }
      box(115, 43, 232, 103, "#15101c");
      if (p > 0.21) {
        const sky = c.createLinearGradient(0, 43, 0, 145);
        sky.addColorStop(0, "#ffcc7b");
        sky.addColorStop(1, "#e25637");
        box(115, 43, 232, 103, sky);
        dot(272, 92, 30, "#fff1c1");
        plane(c, 188 + 85 * p, 110 - 23 * p, 0.52, 0.46, 1);
        if (p > 0.55) text("LIFTOFF", 232, 73, 18, plum, 870, "center");
      }
      box(0, 154, 360, 80, "#1e1825");
      for (let j = 0; j < 28; j++) box(9 + j * 13, 158, 1, 5, muted);
      for (let j = 0; j < 3; j++)
        if (p > [0.18, 0.4, 0.6][j])
          box(
            22 + j * 14,
            169 + 19 * j,
            280 - j * 41,
            15,
            [orange, mint, "#d4b8ef"][j],
          );
      box(17 + 294 * p, 155, 2, 80, white);
      dot(18 + 294 * p, 160, 4, white);
    }
    if (i === 5) {
      const rows = [
        ["Source", "Mon", "Tue", "Wed", "Thu"],
        ["Organic", "240", "300", "420", "540"],
        ["Paid", "110", "180", "240", "280"],
      ];
      rows.forEach((row, j) =>
        row.forEach((val, k) => {
          const x = k ? 83 + (k - 1) * 67 : 7;
          box(x, 40 + 29 * j, k ? 65 : 74, 27, j ? "#372d3e" : "#4e4256", 1);
          if (!j || !k || p > (k - 1) * 0.15)
            text(val, x + 6, 59 + j * 29, 13, j ? white : mint);
        }),
      );
      text("New players", 15, 155, 15, white, 700);
      for (let j = 0; j < 8; j++) {
        const h =
          [19, 28, 21, 32, 44, 31, 53, 64][j] *
          smooth(p, 0.45 + j * 0.045, 0.65 + j * 0.045);
        box(154 + 24 * j, 214 - h, 17, h, j % 2 ? mint : "#5aab8f", 2);
      }
      if (p > 0.55) text("+134%", 15, 201, 32, mint, 780);
    }
    c.restore();
  }
  function frame(t) {
    const shift = 115 * smooth(t, 3.55, 13.58);
    const open = smooth(t, 3.27, 4.27) * (1 - smooth(t, 12.95, 13.9));
    const show = 1 - smooth(t, 3.12, 3.72) + smooth(t, 13.55, 14.18);
    orb.firstElementChild.style.opacity = open;
    prompt.style.opacity = show;
    prompt.style.pointerEvents = show > 0.8 ? "auto" : "none";
    prompt.inert = show <= 0.8;
    prompt.style.transform =
      "translate(-50%,-50%) scale(" + (0.5 + 0.5 * show) + ")";
    const scale = 1.48 - 0.48 * open + 0.026 * Math.sin((t * tau) / 3.65);
    orb.style.transform =
      "translate(-50%,-50%) scale(" +
      scale +
      ") rotate(" +
      -6 * Math.sin(t * 0.86) * open +
      "deg)";
    const targets = [];
    for (const tile of tiles) {
      const { i, canvas, angle, roll, start, end } = tile;
      const progress = clamp((t - start) / (end - start));
      const focus =
        smooth(t, start - 0.57, start) * (1 - smooth(t, end, end + 0.58));
      const split =
        smooth(t, 3.53 + i * 0.055, 4.37 + i * 0.042) *
        (1 - smooth(t, 12.82 + (5 - i) * 0.024, 13.6));
      const a = ((angle + shift - 12 * (1 - split)) * Math.PI) / 180;
      const depth = Math.sin(a),
        side = Math.cos(a);
      let x = side * 33 * split,
        y = (depth * 20.8 - side * 2.8 - 1.6) * split;
      const zoom = split * (0.89 + 0.15 * depth + 0.29 * focus);
      x *= 1 - 0.09 * focus;
      y = Math.max(-21, Math.min(20.3, y));
      const style = canvas.style;
      style.visibility = split > 0.015 ? "visible" : "hidden";
      if (split <= 0.015) continue;
      draw(tile, progress);
      style.zIndex = String(Math.round(20 + depth * 18 + 28 * focus));
      style.opacity = clamp(split * 4);
      const tilt = 1 - focus * 0.88;
      style.transform =
        "translate(-50%,-50%) translate(" +
        x +
        "cqw," +
        y +
        "cqw) perspective(90cqw) rotateY(" +
        -23 * side * tilt +
        "deg) rotateX(" +
        14 * depth * tilt +
        "deg) rotateZ(" +
        (roll - 6 * side) * tilt +
        "deg) scale(" +
        zoom +
        ")";
      let u = 0,
        v = 0;
      if (i === 0) {
        u = -67;
        v =
          -11 +
          42 * clamp(progress * 3 - 0.25) +
          42 * clamp(progress * 3 - 1.25);
      }
      if (i === 1) {
        u = -72 + 148 * smooth(progress, 0, 0.8);
        v = 24 - 34 * Math.sin(progress * Math.PI);
      }
      if (i === 2) {
        u = -6 + 113 * progress;
        v = 71;
      }
      if (i === 3) {
        u = 66 + 68 * progress;
        v = 16 + 59 * progress;
      }
      if (i === 4) {
        u =
          progress < 0.5 ? -140 + 260 * progress : -10 + 235 * (progress - 0.5);
        v = -38 + 116 * smooth(progress, 0, 0.35);
      }
      if (i === 5) {
        u = -64 + 196 * smooth(progress, 0, 0.68);
        v = -37 + 102 * smooth(progress, 0.67, 1);
      }
      targets.push({
        x: x + (u * zoom * 23) / 360,
        y: y + (v * zoom * 23) / 360,
        pressure: Math.pow(
          Math.max(0, Math.sin(progress * Math.PI * (i === 0 ? 6 : 4))),
          3,
        ),
        start,
        end,
      });
    }
    const flying = t > 4.3 && t < 12.89;
    fly.style.display = flying ? "block" : "none";
    if (!flying) return;
    const center = { x: 0, y: 0, pressure: 0 };
    const keys = [
      { ...center, end: 4.3 },
      ...targets,
      { ...center, start: 12.89 },
    ];
    let point = keys[0];
    for (let i = 1; i < keys.length; i++) {
      const before = keys[i - 1],
        dest = keys[i];
      if (t >= dest.start) point = dest;
      else if (t > before.end) {
        const q = smooth(t, before.end, dest.start);
        point = {
          x: before.x + (dest.x - before.x) * q,
          y: before.y + (dest.y - before.y) * q - 5 * Math.sin(Math.PI * q),
          pressure: 0,
        };
        break;
      } else break;
    }
    const press = point.pressure;
    fly.style.opacity = smooth(t, 4.3, 4.58) * (1 - smooth(t, 12.52, 12.89));
    fly.style.transform =
      "translate(" +
      point.x +
      "cqw," +
      point.y +
      "cqw) rotate(" +
      (-8 + Math.sin(t * 5) * 7) +
      "deg) scale(" +
      (1 - 0.2 * press) +
      ")";
  }

  let elapsed = reduced.matches ? 5.39 : 0,
    paused = reduced.matches,
    visible = true,
    last,
    raf;
  function paint(now) {
    if (last != null) elapsed = (elapsed + (now - last) / 1000) % 14.6;
    last = now;
    frame(elapsed);
    raf = requestAnimationFrame(paint);
  }
  function update() {
    cancelAnimationFrame(raf);
    last = null;
    if (!paused && visible && !document.hidden)
      raf = requestAnimationFrame(paint);
    frame(elapsed);
  }
  const examples = document.getElementById("examples");
  examples.addEventListener("click", () => {
    elapsed = 0;
    update();
  });
  document.addEventListener("visibilitychange", update);
  reduced.addEventListener("change", () => {
    paused = reduced.matches;
    if (paused) elapsed = 5.39;
    update();
  });
  document.fonts.ready.then(() => {
    tiles.forEach((x) => (x.progress = -1));
    update();
  });
  update();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(root);
    if (!reduced.matches) {
      const appear = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              appear.unobserve(entry.target);
            }
        },
        { rootMargin: "0px 0px 6% 0px" },
      );
      for (const el of document.querySelectorAll(
        "main section>h2, .feature, .split, #questions details, .measure",
      )) {
        el.classList.add("reveal-ready");
        appear.observe(el);
      }
    }
  }
})();
