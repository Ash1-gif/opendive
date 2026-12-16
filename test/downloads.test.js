const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const target = require("../docs/download/download.js");

test("recommend only desktop downloads and prefer browser CPU hints", async () => {
  for (const [platform, userAgent, os, arch] of [
    ["Win32", "Windows NT 10.0; Win64; x64", "win", "x64"],
    ["Win32", "Windows NT 10.0; ARM64", "win", "arm64"],
    ["Linux x86_64", "Linux", "linux", "x64"],
    ["Linux aarch64", "Linux", "linux", "arm64"],
    ["MacIntel", "Macintosh; Intel Mac OS X", "mac", undefined],
    ["Win32", "Windows NT 10.0", "win", undefined],
  ])
    assert.deepEqual(await target({ platform, userAgent }), { os, arch });
  for (const nav of [
    { platform: "Linux aarch64", userAgent: "Android" },
    { platform: "MacIntel", maxTouchPoints: 5 },
    { platform: "Linux x86_64", userAgent: "CrOS" },
    { platform: "iPhone" },
    {},
  ])
    assert.equal(await target(nav), null);
  for (const [platform, architecture, expected] of [
    ["macOS", "arm", "arm64"],
    ["macOS", "x86", "x64"],
    ["Windows", "arm", "arm64"],
  ]) {
    const value = await target({
      userAgent: "x64",
      userAgentData: {
        platform,
        getHighEntropyValues: async () => ({ architecture, bitness: "64" }),
      },
    });
    assert.equal(value.arch, expected);
  }
  assert.deepEqual(
    await target({
      platform: "MacIntel",
      userAgentData: {
        getHighEntropyValues: async () => {
          throw Error("Unavailable");
        },
      },
    }),
    { os: "mac", arch: undefined },
  );
});

test("every desktop build links directly to the same public GitHub release", () => {
  const html = readFileSync(
    path.join(__dirname, "../docs/download/index.html"),
    "utf8",
  );
  const base = "https://github.com/elreco/opendive/releases/download/";
  const version = html.match(/releases\/tag\/v(\d+\.\d+\.\d+)/)[1];
  const prefix = base + "v" + version + "/";
  assert.ok(html.includes('href="' + prefix + 'SHA256SUMS"'));
  for (const arch of ["x64", "arm64"]) {
    for (const [os, files] of Object.entries({
      mac: [".dmg", ".zip"],
      win: ["-Setup.exe", ".zip"],
      linux: [".AppImage", ".tar.gz"],
    })) {
      const id = os + "-" + arch;
      assert.ok(html.includes('id="' + id + '"'));
      for (const file of files)
        assert.ok(
          html.includes(
            'href="' + prefix + "OpenDive-" + version + "-" + id + file + '"',
          ),
          id + file,
        );
    }
  }
  assert.doesNotMatch(html, /data-size="(?:NaN|0\.0) MB"/);
  assert.equal((html.match(/data-size="\d+\.\d MB"/g) || []).length, 12);
});
