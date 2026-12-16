// Run via scripts/start.js. Only the test scenes receive the commands.
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs"),
  path = require("node:path"),
  { spawn } = require("node:child_process"),
  { once } = require("node:events");
const { local } = require("../../app/commands");
const tmp = process.env.TEMP || require("node:os").tmpdir();
app.setPath("userData", path.join(tmp, "showcase-profile"));
app.disableHardwareAcceleration();
const fps = 24;
async function render() {
  const w = new BrowserWindow({
    show: false,
    webPreferences: { backgroundThrottling: false },
  });
  await w.loadFile(path.join(__dirname, "index.html"));
  const run = (s) => w.webContents.executeJavaScript(s);
  const images = ["skyline", "icon"].map(
    (n) =>
      "data:image/svg+xml;base64," +
      fs.readFileSync(path.join(__dirname, "../../docs", n + ".svg"), "base64"),
  );
  await run(
    `Promise.all([...document.images].map((im,i)=>{im.src=${JSON.stringify(images)}[i];return im.decode()})).then(()=>Promise.all([document.fonts.load('600 32px DM'), document.fonts.load('italic 64px Instrument')])).then(()=>true)`,
  );
  const keys = [
    [2.1, "Press space"],
    [7.5, "Press right"],
    [12.9, "Press space"],
  ].map(([time, prompt]) => {
    const action = local(prompt, "en");
    if (action?.action !== "press") throw Error(prompt);
    return [time, action.text];
  });
  for (const [film, duration, poster] of [
    ["orders", 19, 9.8],
    ["mix", 16, 4.4],
  ]) {
    const out = path.join(tmp, film);
    const ff = spawn(
      "ffmpeg",
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        String(fps),
        "-c:v",
        "mjpeg",
        "-i",
        "pipe:0",
        "-vf",
        "scale=in_range=full:out_range=tv,format=yuv420p",
        "-c:v",
        "libx264",
        "-threads",
        "6",
        "-crf",
        "16",
        "-preset",
        "fast",
        out + "-silent.mp4",
      ],
      { stdio: ["pipe", "ignore", "inherit"], windowsHide: true },
    );
    const exit = once(ff, "exit");
    for (let i = 0; i < duration * fps; i++) {
      const jpeg = Buffer.from(
        await run(`window.frame("${film}",${i / fps},${JSON.stringify(keys)})`),
        "base64",
      );
      if (i === Math.round(poster * fps)) fs.writeFileSync(out + ".jpg", jpeg);
      if (!ff.stdin.write(jpeg)) await once(ff.stdin, "drain");
    }
    ff.stdin.end();
    if ((await exit)[0]) throw Error("Video encoding failed");
    console.log("Rendered", film);
  }
  w.destroy();
}
app
  .whenReady()
  .then(render)
  .then(() => app.quit())
  .catch((e) => {
    console.error(e);
    app.exit(1);
  });
