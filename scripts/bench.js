// Never grant provider calls access to OS input. This window has no preload,
// no credentials, no network and no navigation. Only clicks are accepted.
const { app, BrowserWindow } = require("electron");
const { setTimeout: wait } = require("node:timers/promises");
const { randomInt } = require("node:crypto");
const { cases } = require("./bench-tasks");
const { createAgent } = require("../app/agent");
const { readKey, defaults } = require("../app/providers");
const { validate } = require("../app/commands");
const fs = require("node:fs"),
  path = require("node:path");
if (path.basename(process.argv[1]) === "bench.js")
  app.setPath(
    "userData",
    fs.mkdtempSync(path.join(require("node:os").tmpdir(), "dive-bench-")),
  );
app.disableHardwareAcceleration();
const page =
  '<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src ' +
  "'none'; style-src 'unsafe-inline'" +
  '"><style>body{font:22px system-ui;margin:45px;color:#351e2a;background:#fff6e8}main{display:grid;gap:12px}button{padding:16px;text-align:left;border:1px solid #d9907a;color:#351e2a;background:white;border-radius:14px;font:22px system-ui}button:hover{background:#ffdfcd}</style><h1></h1><main></main>';
// The renderer only receives fixed fixture data. Never forward provider text.
function install({ app, names, controls, code }) {
  const panel = document.querySelector("main"),
    heading = document.querySelector("h1");
  window.chosen = [];
  function show(title, buttons) {
    heading.textContent = title;
    panel.replaceChildren();
    for (const name of buttons) {
      const button = document.createElement("button");
      button.textContent = name;
      button.onclick = () => {
        window.chosen.push(name);
        if (window.chosen.length === 1) show(app + " · " + name, controls);
        else show("Confirmation " + code, []);
      };
      panel.append(button);
    }
  }
  show(app, names);
}
async function run(win, t, provider, model, key) {
  const started = performance.now(),
    code = String(randomInt(10000, 100000)),
    web = win.webContents;
  await web.executeJavaScript(
    "(" + install.toString() + ")(" + JSON.stringify({ ...t, code }) + ")",
  );
  const result = Promise.withResolvers();
  let count = 0,
    firstMs,
    client,
    closed = false,
    frames = 0;
  const timer = setTimeout(() => result.resolve("timeout"), 60000);
  const elapsed = () => Math.round(performance.now() - started);
  const chosen = () => web.executeJavaScript("window.chosen");
  const frame = async () => {
    // A cold Windows runner may not have a compositor surface yet.
    // Retry only this read, never the action that preceded it.
    for (let attempt = 0; attempt < 12; attempt++) {
      await wait(attempt ? 100 : 55);
      if (closed) throw Error("ended");
      let img;
      try {
        img = await web.capturePage(undefined, { stayHidden: true });
      } catch (error) {
        if (error.message !== "UnknownVizError" || attempt === 11) throw error;
        continue;
      }
      if (img.isEmpty()) continue;
      frames++;
      return "data:image/jpeg;base64," + img.toJPEG(88).toString("base64");
    }
    throw Error("No fixture");
  };
  const act = async (steps) => {
    validate(steps);
    for (const s of steps) {
      if (closed) throw Error("ended");
      if (s.action === "wait" && ++count <= 6) {
        await wait(80);
        continue;
      }
      if (
        s.action !== "click" ||
        !Number.isFinite(s.x) ||
        !Number.isFinite(s.y) ||
        ++count > 6
      ) {
        result.resolve("unsupported-action");
        throw Error("Only clicks");
      }
      firstMs ??= elapsed();
      const pos = {
        x: Math.round(s.x * 0.9),
        y: Math.round(s.y * 0.6),
        button: "left",
        clickCount: 1,
      };
      for (const type of ["mouseDown", "mouseUp"])
        web.sendInputEvent({ ...pos, type });
      await wait(55);
      const actions = await chosen();
      if (actions.some((x, i) => x !== [t.name, t.action][i])) {
        result.resolve("wrong-target");
        throw Error("Wrong target");
      }
    }
    return "Check the updated screen.";
  };
  try {
    if (!provider) {
      for (const expected of [t.name, t.action]) {
        await frame();
        const rect = await web.executeJavaScript(
          "Array.from(document.querySelectorAll('button'),b=>({name:b.textContent,top:b.offsetTop,height:b.offsetHeight}))",
        );
        const b = rect.find((r) => r.name === expected);
        await act([
          { action: "click", x: 500, y: (b.top + b.height / 2) / 0.6 },
        ]);
      }
      await frame();
      result.resolve(
        (await web.executeJavaScript(
          "document.querySelector('h1').textContent",
        )) ===
          "Confirmation " + code
          ? "passed"
          : "invalid-fixture",
      );
    } else {
      client = createAgent(
        key,
        { available: false },
        {
          provider,
          model,
          preferences: "Use only screen coordinates. No external actions.",
          frame,
          act,
          arm() {},
          status() {},
          cancel() {},
          error: () => result.resolve("provider-error"),
          done: (answer) =>
            result.resolve(
              String(answer).includes(code) ? "passed" : "wrong-result",
            ),
        },
      );
      client.ask(t.request).catch(() => result.resolve("provider-error"));
    }
    let outcome = await result.promise;
    if (
      outcome === "passed" &&
      JSON.stringify(await chosen()) !== JSON.stringify([t.name, t.action])
    )
      outcome = "incomplete";
    return { id: t.id, outcome, frames, firstMs, elapsedMs: elapsed() };
  } finally {
    closed = true;
    clearTimeout(timer);
    client?.close();
  }
}
async function benchmark(
  provider,
  model = defaults[provider],
  key = provider && readKey(provider, {}, null),
  limit = 50,
) {
  if (
    provider &&
    (!Object.hasOwn(defaults, provider) ||
      (!key && !["studio", "ollama", "chatgpt"].includes(provider)))
  )
    throw Error("Provide an available model and credentials.");
  if (!Number.isInteger(limit) || limit < 1 || limit > 50)
    throw Error("Invalid limit");
  const win = new BrowserWindow({
    width: 900,
    height: 600,
    useContentSize: true,
    frame: false,
    show: false,
    webPreferences: { backgroundThrottling: false, sandbox: true },
  });
  const rows = [];
  try {
    await win.loadURL("data:text/html," + encodeURIComponent(page));
    for (const task of cases().slice(0, limit)) {
      const row = await run(win, task, provider, model, key);
      console.log(JSON.stringify(row));
      rows.push(row);
    }
    const passed = rows.filter((r) => r.outcome === "passed").length;
    const summary = {
      os: process.platform,
      arch: process.arch,
      provider: provider || "fixture-only",
      model,
      passed,
      total: rows.length,
    };
    console.log(JSON.stringify(summary));
    return summary;
  } finally {
    win.destroy();
  }
}
module.exports = { benchmark };
if (path.basename(process.argv[1]) === "bench.js")
  app
    .whenReady()
    .then(async () => {
      console.log("Starting isolated task fixtures");
      const [, , provider, model, n] = process.argv;
      const result = await benchmark(
        provider,
        model,
        undefined,
        Number(n || 50),
      );
      app.exit(result.passed === result.total ? 0 : 1);
    })
    .catch((e) => {
      console.error(e.message);
      app.exit(1);
    });
