const { test } = require("node:test");
const assert = require("node:assert/strict");

const { local, validate, tool } = require("../app/commands");
const { launch } = require("../app/cua-actions");

test("only Windows advertises and accepts these installed apps", () => {
  const names =
    tool.parameters.properties.steps.items.properties.text.description
      .split(": ")[1]
      .split(", ");
  for (const [label, name] of [
    ["Microsoft Edge", "edge"],
    ["WhatsApp", "whatsapp"],
    ["Microsoft Excel", "excel"],
    ["Word", "word"],
    ["Microsoft Teams", "teams"],
    ["VS Code", "vscode"],
    ["Visual Studio Code", "vscode"],
  ]) {
    const input = "Open up my " + label + " app";
    const step = { action: "open", text: name };
    assert.deepEqual(local(input, "en", "win32"), step);
    assert.deepEqual(local("open " + name, "en", "win32"), step);
    for (const platform of ["darwin", "linux"])
      assert.equal(local("open " + name, "en", platform), undefined);
    assert.equal(names.includes(name), process.platform === "win32");
    const proposed = [{ action: "open", text: label }];
    if (process.platform === "win32")
      assert.deepEqual(validate(proposed), [step]);
    else assert.throws(() => validate(proposed), /Unsupported app/);
  }
});

test("paths, extra arguments and Store IDs cannot become launch commands", async () => {
  for (const text of [
    "word /m",
    "edge https://example.org",
    "word and type hello",
    "excel.exe",
    "C:\\Apps\\Code.exe",
    "shell:AppsFolder\\other!App",
    "whatsapp:",
    "__proto__",
  ]) {
    assert.equal(local("open " + text, "en", "win32"), undefined);
    assert.throws(
      () => validate([{ action: "click" }, { action: "open", text }]),
      /Unsupported app/,
    );
    await assert.rejects(
      launch(
        { apps: async () => [], launch: assert.fail, call: assert.fail },
        text,
      ),
      /No exact app match/,
    );
  }
});

test("Only a unique app in the native catalog can be launched by its display name", async () => {
  const entry = { name: "Photo Lab 2026", launch_path: "native-id" };
  const calls = [];
  const client = {
    apps: async () => [entry],
    launch: async (a) => calls.push(a),
    call: assert.fail,
  };
  await launch(client, "Photo LAB 2026");
  assert.deepEqual(calls, [entry]);
  await assert.rejects(launch(client, "Photo LAB"), /No exact/);
  client.apps = async () => [entry, entry];
  await assert.rejects(launch(client, "Photo LAB 2026"), /Multiple/);
  assert.equal(calls.length, 1);
});
