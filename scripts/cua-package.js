const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const version = "0.76.3";
const hashes = {
  "darwin-universal":
    "8539eea9a9986ae76a897b0ce0c274a922398c9eb0c49039c5c1fdd11b5860ab",
  "linux-arm64":
    "643bdd302a45a47abc7f9d92376060f39f977ecb6d10c05c50cd0547eb263f18",
  "linux-x86_64":
    "51961012e8789e25049085e0c2190c6d2ebda5eef2b8215e4260cb7a99c020fc",
  "windows-arm64":
    "7c56a0191809dc0ad43db84d7d2d4c77151236d3025cbcd9d549cd47d91e2b44",
  "windows-x86_64":
    "be2aee04a0cb2b9167910f1a34e5a42c7d01d6493dd3123de315cd63ad0899a4",
};
function stage(os, arch) {
  const platform = os === "win32" ? "windows" : os;
  const target =
    platform +
    "-" +
    (os === "darwin" ? "universal" : arch === "x64" ? "x86_64" : arch);
  const hash = hashes[target];
  if (!hash) throw Error("Unsupported Cua architecture");
  const file =
    "cua-driver-rs-" +
    version +
    "-" +
    target +
    "-binary." +
    (os === "win32" ? "zip" : "tar.gz");
  const root = path.join(__dirname, "../vendor");
  fs.mkdirSync(root, { recursive: true });
  const archive = path.join(root, file);
  const verified = () =>
    fs.existsSync(archive) &&
    crypto
      .createHash("sha256")
      .update(fs.readFileSync(archive))
      .digest("hex") === hash;
  if (!verified())
    execFileSync(
      "curl",
      [
        "-fsSL",
        "--retry",
        "3",
        "--max-time",
        "240",
        "-o",
        archive,
        "https://github.com/trycua/cua/releases/download/cua-driver-rs-v" +
          version +
          "/" +
          file,
      ],
      { windowsHide: true },
    );
  if (!verified()) throw Error("Cua archive integrity check failed");
  const folder = path.join(root, os + "-" + arch);
  fs.mkdirSync(folder, { recursive: true });
  const entries = execFileSync("tar", ["-tf", archive], {
    encoding: "utf8",
    windowsHide: true,
  }).split(/\r?\n/);
  const exe = entries.find((n) => /(^|\/)cua-driver(\.exe)?$/.test(n));
  if (!exe) throw Error("Missing driver executable");
  const depth = exe.split("/").length - 1;
  execFileSync(
    "tar",
    [
      "-xf",
      archive,
      "-C",
      folder,
      ...(depth ? ["--strip-components", String(depth)] : []),
    ],
    { windowsHide: true },
  );
  const dest = path.join(folder, path.basename(exe));
  if (!fs.statSync(dest).isFile()) throw Error("Driver missing");
  if (os !== "win32") fs.chmodSync(dest, 0o755);
  if (os === "darwin") {
    // Build the in-process ScreenCaptureKit bridge alongside the pinned driver.
    execFileSync(
      "xcrun",
      [
        "--sdk",
        "macosx",
        "clang",
        "-arch",
        arch === "x64" ? "x86_64" : arch,
        "-mmacosx-version-min=12.3",
        "-fobjc-arc",
        "-dynamiclib",
        "-framework",
        "Foundation",
        "-framework",
        "ScreenCaptureKit",
        "-framework",
        "CoreGraphics",
        "-framework",
        "ImageIO",
        path.join(__dirname, "../packaging/macos/screen-capture.m"),
        "-o",
        path.join(folder, "opendive-screen.dylib"),
      ],
      { stdio: "inherit" },
    );
  }
  console.log("Verified Cua Driver", version, target);
}
module.exports = async ({ electronPlatformName, arch }) =>
  stage(electronPlatformName, require("builder-util").Arch[arch]);
if (require.main === module) stage(process.platform, process.arch);
