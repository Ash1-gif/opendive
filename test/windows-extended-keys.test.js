const { test } = require("node:test");
const assert = require("node:assert/strict");

// Load the Windows driver against a recording user32.dll. Each test file runs
// in its own process, so the platform override stays here.
Object.defineProperty(process, "platform", { value: "win32" });
const sent = [];
let obstruction;
const raised = [];
const user32 = {
  func: (signature) =>
    signature.includes("GetWindowRect")
      ? (_, buffer) => {
          buffer.writeInt32LE(-400, 0);
          buffer.writeInt32LE(300, 12);
          return 1;
        }
      : signature.includes("GetAncestor")
        ? (win, mode) => (mode === 2 ? win : null)
        : signature.includes("WindowFromPoint")
          ? (p) => (obstruction?.(p) ? 2n : 1n)
          : signature.includes("SetWindowPos")
            ? (...args) => raised.push(args)
            : signature.includes("SendInput")
              ? (count, input) => {
                  sent.push(Buffer.from(input));
                  return count;
                }
              : () => 1,
};
const koffi = require.resolve("koffi");
require.cache[koffi] = {
  id: koffi,
  filename: koffi,
  loaded: true,
  exports: { load: () => user32, struct: (fields) => fields },
};
const driver = require("../app/native");
const { typeWindowsText } = require("../app/input-guard");
const events = () =>
  sent
    .splice(0)
    .map((b) => ({ vk: b.readUInt16LE(8), flags: b.readUInt32LE(12) }));

test("Windows marks navigation keys as extended so Shift survives Num Lock", () => {
  driver.press("shift+home");
  assert.deepEqual(events(), [
    { vk: 16, flags: 0 },
    { vk: 36, flags: 1 },
    { vk: 36, flags: 3 },
    { vk: 16, flags: 2 },
  ]);
  driver.press("ctrl+shift+left");
  assert.deepEqual(events(), [
    { vk: 17, flags: 0 },
    { vk: 16, flags: 0 },
    { vk: 37, flags: 1 },
    { vk: 37, flags: 3 },
    { vk: 16, flags: 2 },
    { vk: 17, flags: 2 },
  ]);
  const navigation = {
    pageup: 33,
    pagedown: 34,
    end: 35,
    home: 36,
    left: 37,
    up: 38,
    right: 39,
    down: 40,
    delete: 46,
  };
  for (const [name, vk] of Object.entries(navigation)) {
    driver.press(name);
    assert.deepEqual(events(), [
      { vk, flags: 1 },
      { vk, flags: 3 },
    ]);
  }
  // Main keyboard keys and typed text keep their existing flags.
  for (const [name, vk] of [
    ["enter", 13],
    ["a", 65],
  ]) {
    driver.press(name);
    assert.deepEqual(events(), [
      { vk, flags: 0 },
      { vk, flags: 2 },
    ]);
  }
  driver.type("!%&'(");
  for (const { vk, flags } of events())
    assert.ok(vk === 0 && (flags === 4 || flags === 6));
});

test("Windows yields between typed code points without splitting surrogate pairs", async () => {
  const chunks = [];
  const text = "D: hello 你好😀";
  await typeWindowsText(
    text,
    driver,
    () => {},
    (ms) => {
      assert.equal(ms, 15);
      const keys = sent.splice(0);
      const units = [];
      for (let i = 0; i < keys.length; i += 2) {
        assert.equal(keys[i].readUInt32LE(12), 4);
        assert.equal(keys[i + 1].readUInt32LE(12), 6);
        const unit = keys[i].readUInt16LE(10);
        assert.equal(keys[i + 1].readUInt16LE(10), unit);
        units.push(unit);
      }
      chunks.push(String.fromCharCode(...units));
    },
  );
  assert.deepEqual(chunks, [...text]);
  assert.deepEqual(sent, []);
});

test("a takeover during Windows typing stops the next character", async () => {
  let paused = false;
  await assert.rejects(
    typeWindowsText(
      "abc",
      driver,
      async () => {
        if (paused) throw Error("Paused");
      },
      async () => {
        paused = true;
      },
    ),
    /Paused/,
  );
  assert.deepEqual(
    sent.splice(0).map((b) => b.readUInt16LE(10)),
    [97, 97],
  );
});

test("Windows checks approval visibility at the preview and buttons and raises without focus", () => {
  assert.equal(driver.reviewExposed(1n), true);
  for (const block of [
    (p) => p.y < 80,
    (p) => p.y > 100 && p.y < 200,
    (p) => p.y > 250 && p.x < -300,
    (p) => p.y > 250 && p.x > -100,
  ]) {
    obstruction = block;
    assert.equal(driver.reviewExposed(1n), false);
  }
  obstruction = null;
  assert.equal(driver.raiseReview(1n), true);
  assert.deepEqual(raised, [[1n, -1, 0, 0, 0, 0, 0x213]]);
});
