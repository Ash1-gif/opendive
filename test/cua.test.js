const test = require("node:test");
const assert = require("node:assert/strict");
const { nativeStep, makeInput, modelTool } = require("../app/cua-actions");
const { validate } = require("../app/commands");
const { appArgs, appsFrom } = require("../app/cua");
const ReplyAudio = require("../app/speaker");
const { google, router } = require("../app/gemini-wire");
const Live = require("../app/realtime");
const { EventEmitter } = require("node:events");
test("launch resolution uses only a driver-supplied native target across systems", () => {
  for (const key of [
    "path",
    "launch_path",
    "bundle_id",
    "desktop_id",
    "aumid",
  ]) {
    const item = { name: "My app", [key]: "osIdentifier" };
    assert.deepEqual(appArgs(item, { [key]: {}, name: {} }), {
      [key]: "osIdentifier",
    });
    assert.deepEqual(appsFrom({ apps: [item, { name: "not launchable" }] }), [
      item,
    ]);
  }
  for (const text of [
    "cmd.exe",
    "/bin/sh",
    "hello && start",
    "https://example.org",
    "a\nb",
  ])
    assert.throws(() => validate([{ action: "launch", text }]));
});
test("desktop coordinates map to physical pixels and always stay inside the display", () => {
  for (const size of [
    { width: 3840, height: 1080 },
    { width: 2560, height: 1600 },
    { width: 1920, height: 1080 },
  ]) {
    for (const a of ["click", "right_click", "double_click", "move"]) {
      const [tool, args] = makeInput(
        { action: a },
        { x: 0.999999, y: 0.5 },
        size,
      );
      assert.equal(tool, a === "move" ? "move_cursor" : a);
      assert.deepEqual(args, {
        scope: "desktop",
        x: size.width - 1,
        y: size.height / 2,
      });
    }
  }
  assert.throws(() =>
    makeInput(
      { action: "click" },
      { x: -0.01, y: 0.1 },
      { width: 1080, height: 720 },
    ),
  );
});
test("shortcut translation and Unicode are handed to Cua without shell expansion", () => {
  for (const platform of ["darwin", "linux", "win32"]) {
    const [, args] = makeInput(
      { action: "press", text: "primary+shift+v" },
      null,
      null,
      platform,
    );
    assert.deepEqual(args.keys, [
      platform === "darwin" ? "cmd" : "ctrl",
      "shift",
      "v",
    ]);
  }
  assert.equal(
    makeInput({ action: "type", text: "été 你好 🌊" })[1].text,
    "été 你好 🌊",
  );
  assert.equal(makeInput({ action: "press", text: "end" })[0], "press_key");
});
test("cancellation during driver warm-up prevents input and refusals never retry", async () => {
  const events = [];
  const driver = {
    connect: async () => {},
    cursor: async () => {},
    call: async (name) => {
      events.push(name);
      throw Error("refused");
    },
  };
  const run = (fn) =>
    nativeStep(
      driver,
      { action: "type", text: "hello" },
      null,
      null,
      undefined,
      fn,
    );
  await assert.rejects(
    run(() => {
      throw Error("cancelled");
    }),
    /cancelled/,
  );
  assert.equal(events.length, 0);
  await assert.rejects(
    run(() => {}),
    /refused/,
  );
  assert.deepEqual(events, ["type_text"]);
});
test("native model tools require review and administrative tools stay manual", async () => {
  const calls = [];
  const tools = new Map([
    ["list_windows", {}],
    ["run_script", {}],
    ["launch_app", {}],
  ]);
  const c = { connect: async () => tools, call: async (n) => calls.push(n) };
  const run = (tool, review = assert.fail) =>
    modelTool(
      c,
      { text: JSON.stringify({ tool }) },
      new AbortController().signal,
      review,
    );
  assert(!JSON.parse(await run("tools")).includes("run_script"));
  await assert.rejects(run("run_script"), /Apps & tools/);
  await assert.rejects(
    run("list_windows", () => {
      throw Error("cancelled");
    }),
    /cancelled/,
  );
  assert.equal(calls.length, 0);
  await run("list_windows", () => {});
  assert.deepEqual(calls, ["list_windows"]);
});
test("Live wires extract 24 kHz voice separately from the transcript and ignore images", () => {
  const data = "AAACAA==";
  const g = google("", "").read({
    serverContent: {
      outputTranscription: { text: "Hello" },
      modelTurn: {
        parts: [
          { inlineData: { mimeType: "audio/pcm;rate=24000", data } },
          { inlineData: { mimeType: "image/jpeg", data: "bad" } },
        ],
      },
    },
  });
  assert.deepEqual(g.pcm, [data]);
  assert.equal(g.delta, "Hello");
  assert.deepEqual(
    router("", "").read({ type: "response.output_audio.delta", delta: data })
      .pcm,
    [data],
  );
});
test("PCM chunks are contiguous and Stop immediately disconnects every node", () => {
  const starts = [],
    nodes = [];
  const ctx = {
    currentTime: 1,
    createBuffer(ch, n, hz) {
      assert.equal(hz, 24000);
      assert.equal(ch, 1);
      return { duration: n / hz, getChannelData: () => new Float32Array(n) };
    },
    createBufferSource() {
      let s = {
        connect() {},
        start(t) {
          starts.push(t);
        },
        stop() {
          s.stopped = true;
        },
        disconnect() {},
      };
      nodes.push(s);
      return s;
    },
  };
  const audio = new ReplyAudio(() => ctx);
  audio.play(Buffer.alloc(4800).toString("base64"));
  audio.play(Buffer.alloc(4800).toString("base64"));
  assert.equal(starts[1], starts[0] + 0.1);
  audio.stop();
  assert(nodes.every((n) => n.stopped));
  assert.equal(audio.nodes.size, 0);
});
test("OpenAI Realtime uses voice only on request and ignores stale audio", async () => {
  class Socket extends EventEmitter {
    send(m) {
      this.sent = JSON.parse(m);
    }
  }
  const audio = [];
  const client = new Live(
    "test",
    { speaker: (d) => audio.push(d), status: () => {} },
    Socket,
  );
  client.ws.emit("open");
  assert.deepEqual(client.ws.sent.session.output_modalities, ["audio"]);
  client.id = "current";
  client.pending = true;
  for (const response_id of ["old", "current"])
    client.ws.emit(
      "message",
      JSON.stringify({
        type: "response.output_audio.delta",
        response_id,
        delta: "AAACAA==",
      }),
    );
  assert.deepEqual(audio, ["AAACAA=="]);
});
