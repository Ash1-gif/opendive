const assert = require("node:assert/strict");
const test = require("node:test");
const { Login } = require("../app/login");
const { Updates } = require("../app/updates");

test("Store installs use the Store even if daily GitHub checks were enabled", async (t) => {
  const descriptor = Object.getOwnPropertyDescriptor(process, "windowsStore");
  Object.defineProperty(process, "windowsStore", {
    configurable: true,
    value: true,
  });
  t.after(() => {
    if (descriptor) Object.defineProperty(process, "windowsStore", descriptor);
    else delete process.windowsStore;
  });
  const app = { isPackaged: true, getVersion: () => "1.0.0" };
  const links = [];
  const updates = new Updates({
    app,
    platform: "win32",
    shell: { openExternal: (url) => links.push(url) },
    request: () => assert.fail("Unexpected GitHub request"),
    engine: () => assert.fail("Unexpected self-update"),
  });
  updates.schedule(true);
  assert.equal(updates.enabled, false);
  await updates.check(false);
  assert.deepEqual(links, []);
  await updates.check();
  assert.deepEqual(links, ["ms-windows-store://downloadsandupdates"]);
  const login = new Login({ app, platform: "win32" });
  assert.equal(login.status().available, false);
  assert.throws(() => login.set(true));
});
