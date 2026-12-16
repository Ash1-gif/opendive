// Illustrate historical targets without publishing the model inputs on Pages.
// Positions use half the recorded resolution. The explorer overlays the
// unmodified control bounds and predictions in the original coordinate space.
const fs = require("node:fs");
const path = require("node:path");
const icon = fs.readFileSync(
  path.join(__dirname, "../assets/icon.svg"),
  "utf8",
);

module.exports = function preview(screen, width, height) {
  const dark = ["permissions", "connect", "gemini", "listening"].includes(
    screen,
  );
  const surface = dark ? "#251c26" : "#fffbf6";
  const ink = dark ? "#fff6ed" : "#301e2b";
  const muted = dark ? "#cfb9c2" : "#76616a";
  const line = dark ? "#4c3b48" : "#eaddd6";
  const accent = dark ? "#ffac85" : "#af341e";
  const h = height / 2;
  const items = [];
  function rect(x, y, w, height, fill, r = 10, stroke = "none") {
    items.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${height}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`,
    );
  }
  function text(
    x,
    y,
    value,
    size = 13,
    color = ink,
    weight = 400,
    anchor = "start",
  ) {
    items.push(
      `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`,
    );
  }
  function logo(x, y, size) {
    items.push(
      icon.replace(
        "<svg ",
        `<svg x="${x}" y="${y}" width="${size}" height="${size}" `,
      ),
    );
  }
  function field(y, value, dropdown = true) {
    rect(38, y, 404, 38, "none", 10, line);
    text(52, y + 24, value, 14, dropdown ? ink : muted);
    if (dropdown) text(422, y + 22, "⌄", 16, muted);
  }
  function bar() {
    const listening = screen === "listening";
    logo(31, 25, 32);
    text(
      75,
      46,
      listening
        ? "Ask OpenDive to do something…"
        : "Find the next design review on my calendar",
      14,
      listening ? muted : ink,
    );
    const x = listening ? 352 : 392;
    items.push(
      `<g transform="translate(${x} 41)" stroke="${muted}" stroke-width="1.7" fill="${surface}"><path d="M-7-4H7M-7 4H7"/><circle cx="2" cy="-4" r="2"/><circle cx="-2" cy="4" r="2"/></g>`,
    );
    rect(415, 22, 38, 38, "#c63c21", 19);
    if (listening) {
      rect(375, 24.5, 34, 34, line, 17);
      rect(386, 35, 12, 12, ink, 2);
      items.push(
        '<path d="M426 39v4m4-8v12m4-16v20m4-15v10m4-7v4" stroke="white" stroke-width="2" stroke-linecap="round"/>',
      );
      rect(32, 70, 415, 1, line, 0);
      text(36, 99, "Your next design review is Thursday at 2 pm.", 14);
      text(442, 131, "Listening", 12, accent, 500, "end");
    } else {
      items.push(
        '<path d="M434 49V33m-6 6 6-6 6 6" fill="none" stroke="white" stroke-width="2"/>',
      );
    }
    text(39, h - 36, "●  ChatGPT · gpt-6.3-astra", 12, muted);
  }
  function settings() {
    logo(38, 37, 36);
    text(86, 54, "Welcome to OpenDive", 19, ink, 700);
    text(86, 73, "Choose a connection, then check access.", 12, muted);
    text(421, 62, "×", 19, muted);
    rect(38, 95, 404, 39, line, 12);
    const active =
      screen === "preferences" ? 2 : screen === "permissions" ? 1 : 0;
    rect(40 + 133.5 * active, 98, 133, 33, surface);
    ["Connection", "Permissions", "Preferences"].forEach((name, i) =>
      text(
        107 + 133 * i,
        119,
        name,
        12,
        i === active ? ink : muted,
        600,
        "middle",
      ),
    );
    const permissions = screen === "permissions";
    if (permissions) {
      text(
        38,
        162,
        "Check access on this device. Samples stay on your computer.",
        12,
        muted,
      );
      ["Accessibility", "Screen capture", "Microphone"].forEach((name, i) => {
        const y = 215 + 63 * i;
        text(38, y, name, 14, ink, 700);
        text(
          38,
          y + 20,
          [
            "Allow OpenDive to click and type.",
            "Read your screen to locate controls.",
            "Listen for spoken commands.",
          ][i],
          12,
          muted,
        );
        text(432, y + 10, "✓ Ready", 12, "#80e8c5", 600, "end");
        rect(38, y + 36, 404, 1, line, 0);
      });
      text(38, 399, "Check all permissions", 13, accent, 600);
      text(38, 443, "Listen automatically on launch", 13, ink, 700);
      rect(422, 430, 17, 17, line, 2, muted);
      text(
        38,
        470,
        "Starts the microphone when OpenDive opens. Spoken commands",
        12,
        muted,
      );
      text(38, 487, "and screen images go to ChatGPT.", 12, muted);
    } else if (screen === "preferences") {
      text(38, 176, "Show OpenDive", 13, ink, 700);
      text(434, 176, "Ctrl + Space", 12, muted, 500, "end");
      text(38, 216, "Custom instructions", 13, ink, 700);
      rect(38, 227, 404, 80, "none", 10, line);
      text(48, 252, "How should OpenDive work with you?", 14, muted);
      text(38, 346, "Slower mouse movement", 13, ink, 700);
      rect(422, 332, 17, 17, "white", 2, muted);
      text(
        38,
        372,
        "While working, OpenDive moves to the tray. Use the shortcut to",
        12,
        muted,
      );
      text(38, 390, "bring it back, or choose Stop from the tray.", 12, muted);
      text(38, 421, "▸  Local commands &amp; shortcuts", 12, muted);
    } else {
      const gemini = screen === "gemini";
      text(38, 164, "Provider", 13, ink, 700);
      field(
        174,
        screen === "connect"
          ? "ChatGPT subscription · Codex"
          : gemini
            ? "Gemini Live · Google AI Studio"
            : "OpenRouter API",
      );
      if (screen === "connect") {
        text(38, 233, "Connected to ChatGPT", 12, accent);
        text(38, 267, "Model", 13, ink, 700);
        text(442, 267, "Voice + screen", 12, accent, 500, "end");
        field(278, "gpt-6.3-astra · Voice");
        text(38, 347, "Processing speed", 13, ink, 700);
        field(358, "Use Codex settings");
        text(
          38,
          416,
          "Faster tiers use more of your ChatGPT allowance.",
          12,
          muted,
        );
        text(
          38,
          462,
          "Selected screen images and voice clips go to ChatGPT.",
          12,
          muted,
        );
      } else {
        text(
          38,
          243,
          gemini ? "Google Gemini API key" : "OpenRouter API key",
          13,
          ink,
          700,
        );
        text(375, 243, "Get a key ↗", 12, accent, 600);
        field(
          254,
          gemini ? "Paste your Google AI Studio key" : "sk-or-…",
          false,
        );
        text(38, 324, "Model", 13, ink, 700);
        text(
          442,
          324,
          gemini ? "Live audio + video" : "Voice + screen",
          12,
          accent,
          500,
          "end",
        );
        field(
          335,
          gemini ? "gemini-4-live · Voice" : "google/gemini-3.5-flash · Voice",
        );
        text(
          38,
          399,
          gemini
            ? "While listening, Google receives your mic and primary screen."
            : "OpenRouter bills your API account. Your prompts, screen images",
          12,
          muted,
        );
        text(
          38,
          419,
          gemini
            ? "Free-tier data may be used to improve Google products."
            : "and voice clips may go to third-party model providers.",
          12,
          muted,
        );
      }
    }
    rect(38, h - 88, 404, 1, line, 0);
    text(
      52,
      h - 51,
      permissions ? "Use text only" : "Skip for now",
      14,
      muted,
      600,
    );
    const left = permissions ? 322 : 354;
    rect(left, h - 75.5, 442 - left, 38, "#c63c21");
    text(
      (442 + left) / 2,
      h - 51,
      permissions ? "Start listening" : "Continue",
      14,
      "white",
      600,
      "middle",
    );
  }
  rect(16, 12, 448, h - 32, surface, 25, line);
  if (screen === "command" || screen === "listening") bar();
  else settings();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width / 2} ${h}" font-family="Arial, sans-serif">
<title>OpenDive · ${screen} · benchmark illustration</title>
${items.join("\n")}
</svg>\n`;
};
