const test = require("node:test");
const assert = require("node:assert/strict");
const { manifest, newer } = require("../scripts/cua-updates");
const runtime = require("../scripts/cua-runtime.json");
test("Cua SDK, lock and five platform archives agree", () => {
  const { version, hashes } = runtime;
  assert.equal(
    require("../package.json").dependencies["@trycua/cua-driver"],
    version,
  );
  assert.equal(
    require("../package-lock.json").packages["node_modules/@trycua/cua-driver"]
      .version,
    version,
  );
  const assets = Object.entries(hashes).map(([target, hash]) => ({
    name:
      "cua-driver-rs-" +
      version +
      "-" +
      target +
      "-binary." +
      (target.startsWith("windows") ? "zip" : "tar.gz"),
    digest: "sha256:" + hash,
  }));
  const release = { tag_name: "cua-driver-rs-v" + version, assets };
  assert.deepEqual(manifest(version, release), runtime);
  assert.throws(() => manifest(version, { ...release, draft: true }));
  assets[0].digest = "sha256:abc";
  assert.throws(() => manifest(version, release));
  assets.shift();
  assert.throws(() => manifest(version, release));
});
test("Cua update detection compares numeric releases", () => {
  assert.ok(newer("0.76.10", "0.76.8"));
  assert.ok(!newer("0.76.10", "0.77.0"));
  assert.ok(!newer("0.76.8", "0.76.8"));
  assert.throws(() => newer("0.77.0-alpha", "0.76.8"));
});
