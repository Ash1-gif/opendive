// Only product names with unambiguous public home pages get a shortcut.
// Never invent a domain by appending ".com" to an application name.
const homes = new Map([
  ["excalidraw", "excalidraw.com"],
  ["excalidraw web", "excalidraw.com"],
  ["excali draw", "excalidraw.com"],
  ["youtube", "www.youtube.com"],
  ["gmail", "mail.google.com"],
  ["google maps", "maps.google.com"],
  ["google docs", "docs.google.com"],
  ["google sheets", "sheets.google.com"],
  ["google drive", "drive.google.com"],
  ["github", "github.com"],
  ["wikipedia", "www.wikipedia.org"],
  ["wikipédia", "www.wikipedia.org"],
]);
const known = new Set(homes.values());
function website(value) {
  if (typeof value !== "string" || value.length > 270) return;
  const text = value.trim().toLowerCase();
  const host =
    homes.get(text) || text.replace(/^https:\/\//, "").replace(/\/$/, "");
  // Only a public-looking HTTPS origin. No path, ports, credentials,
  // query, local address, non-web protocols or command line arguments.
  if (!host.includes(".") || host.length > 253 || !/^[a-z0-9.-]+$/.test(host))
    return;
  const labels = host.split(".");
  if (
    !/^[a-z]{2,63}$/.test(labels.at(-1)) ||
    /^(?:exe|cmd|bat|msi|ps1|lnk|app|local|internal|localhost|test|invalid|lan|home|arpa|onion)$/.test(
      labels.at(-1),
    ) ||
    labels.some(
      (l) =>
        !l ||
        l.length > 63 ||
        l.startsWith("-") ||
        l.endsWith("-") ||
        l.startsWith("xn--"),
    )
  )
    return;
  const canonical = host === "www.excalidraw.com" ? "excalidraw.com" : host;
  return { action: "visit", text: "https://" + canonical + "/" };
}
function knownWebsite(url) {
  const site = website(url);
  return !!site && site.text === url && known.has(new URL(url).hostname);
}
function webCommand(text) {
  const match =
    /^(?:ouvre|lance|va sur|affiche|open|launch|visit|go to)\s+(?:(?:le site|the website)\s+)?(.+)$/u.exec(
      text,
    );
  if (!match) return;
  const site = website(
    match[1].replace(
      / (?:dans (?:mon |le )?navigateur|in (?:my |the )?browser)$/u,
      "",
    ),
  );
  if (site && knownWebsite(site.text)) return site;
}
async function openWebsite(
  cua,
  url,
  signal,
  external,
  platform = process.platform,
) {
  if (website(url)?.text !== url || !url)
    throw Error("Invalid website address.");
  signal.throwIfAborted();
  // Windows supports URL-only launches. Other platforms require a target
  // application identifier. Delegate the HTTPS association to the OS there.
  if (platform === "win32") {
    await cua.call("launch_app", { urls: [url] }, signal);
  } else await external(url);
  signal.throwIfAborted();
}
module.exports = { website, webCommand, knownWebsite, openWebsite };
