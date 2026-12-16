// Use a clean folder populated by "gh run download" from desktop-downloads.yml.
const {
  readFileSync,
  writeFileSync,
  statSync,
  createReadStream,
} = require("node:fs");
const { createHash } = require("node:crypto");
const { join } = require("node:path");
const { version } = require("../package.json");
const assert = require("node:assert/strict");

async function prepare(folder) {
  if (!folder)
    throw Error("Pass the folder containing the six download artifacts.");
  const page = join(__dirname, "../docs/download/index.html");
  const source = readFileSync(page, "utf8");
  const prior = source.match(/releases\/tag\/v(\d+\.\d+\.\d+)/)[1];
  let html = source
    .replaceAll("v" + prior, "v" + version)
    .replaceAll("OpenDive-" + prior + "-", "OpenDive-" + version + "-");
  const checksums = [];
  for (const arch of ["x64", "arm64"]) {
    for (const [platform, formats] of Object.entries({
      win: ["-Setup.exe", ".zip"],
      mac: [".dmg", ".zip"],
      linux: [".AppImage", ".tar.gz"],
    })) {
      const target = platform + "-" + arch;
      const manifest =
        arch === "x64" ? "latest-linux.yml" : "latest-linux-arm64.yml";
      const names = formats.map(
        (ext) => "OpenDive-" + version + "-" + target + ext,
      );
      if (platform === "linux") names.push(manifest);
      for (const name of names) {
        const path = join(folder, target, name);
        const size = statSync(path).size;
        assert.ok(size > 0, name);
        const sha256 = createHash("sha256");
        const sha512 = createHash("sha512");
        for await (const chunk of createReadStream(path)) {
          sha256.update(chunk);
          sha512.update(chunk);
        }
        checksums.push(sha256.digest("hex") + "  " + name);
        if (name === manifest) continue;
        if (name.endsWith(".AppImage")) {
          const info = readFileSync(join(folder, target, manifest), "utf8");
          for (const key of [
            "version: " + version,
            "url: " + name,
            "size: " + size,
            "sha512: " + sha512.digest("base64"),
          ]) {
            assert.ok(info.includes(key), manifest + " expected " + key);
          }
        }
        // The JSON-LD download list also contains the URL, before the anchor.
        const start = html.indexOf(
          `href="https://github.com/elreco/opendive/releases/download/v${version}/${name}"`,
        );
        assert.ok(start >= 0, "Missing direct link for " + name);
        const left = html.lastIndexOf("<a", start);
        const right = html.indexOf("</a", start);
        const anchor = html.slice(left, right);
        assert.ok(
          left >= 0 &&
            right > start &&
            anchor.includes("data-size=") &&
            (anchor.match(/\d+\.\d MB/g) || []).length === 3,
          name,
        );
        const updated = anchor.replace(
          /\d+\.\d MB/g,
          (size / 1e6).toFixed(1) + " MB",
        );
        html = html.slice(0, left) + updated + html.slice(right);
      }
    }
  }
  writeFileSync(
    join(folder, "SHA256SUMS"),
    checksums
      .sort((a, b) => a.slice(66).localeCompare(b.slice(66), "en"))
      .join("\n") + "\n",
  );
  writeFileSync(page, html);
  console.log(
    "Prepared SHA256SUMS for",
    checksums.length,
    "assets and refreshed the download page for",
    version,
  );
}
prepare(process.argv[2]).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
