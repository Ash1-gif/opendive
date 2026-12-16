const $ = (id) => document.getElementById(id);
let catalog,
  apps,
  mode = "apps",
  current,
  running = false;
const call = window.studio;
function status(text) {
  $("status").textContent = text;
}
function output(text) {
  const pre = document.createElement("pre");
  pre.textContent = text;
  $("output").append(pre);
}
function show(item, button) {
  if (running) return;
  current = item;
  for (const b of $("items").children)
    b.setAttribute("aria-pressed", String(button === b));
  $("detail").scrollTop = 0;
  $("output").replaceChildren();
  status("");
  $("heading").textContent = item?.name || "No matches";
  $("tool").hidden = !item || mode !== "tools";
  $("run").hidden = !item;
  if (!item) {
    $("desc").textContent = "Try a different search.";
    return;
  }
  if (mode === "apps") {
    $("desc").textContent = [item.kind, item.running ? "Running" : "Installed"]
      .filter(Boolean)
      .join(" · ");
    $("run").textContent = "Open app";
  } else {
    $("desc").textContent = item.description;
    $("schema").textContent = JSON.stringify(item.inputSchema, null, 2);
    const fields = item.inputSchema.properties || {};
    const args = {};
    for (const k of item.inputSchema.required || []) {
      const f = fields[k] || {};
      args[k] =
        k === "session"
          ? "OpenDive"
          : (f.default ??
            f.enum?.[0] ??
            { boolean: false, array: [], object: {}, integer: 0, number: 0 }[
              f.type
            ] ??
            "");
    }
    $("args").value = JSON.stringify(args, null, 2);
    $("run").textContent = "Review & run";
  }
}
function filter() {
  const q = $("search").value.trim().toLowerCase().replaceAll(" ", "_");
  const rows = (mode === "tools" ? catalog?.tools : apps) || [];
  $("items").replaceChildren();
  let first;
  for (const item of rows) {
    if (!item.name.toLowerCase().replaceAll(" ", "_").includes(q)) continue;
    const b = document.createElement("button");
    b.textContent = item.name;
    b.onclick = () => show(item, b);
    $("items").append(b);
    first ??= item;
  }
  $("count").textContent = $("items").childElementCount + " results";
  show(first, $("items").firstChild);
}
function lock(flag) {
  running = flag;
  for (const id of ["search", "refresh", "apps", "tools", "args", "run"])
    $(id).disabled = flag;
  $("cancel").hidden = !flag;
}
async function load(next) {
  if (running) return;
  mode = next;
  for (const id of ["apps", "tools"])
    $(id).setAttribute("aria-pressed", String(mode === id));
  $("search").value = "";
  $("search").placeholder =
    mode === "apps"
      ? "Find an installed application"
      : "Find a tool, e.g. scroll";
  $("items").replaceChildren();
  $("heading").textContent = "";
  $("desc").textContent = "";
  $("tool").hidden = $("run").hidden = true;
  $("output").replaceChildren();
  lock(true);
  status("Loading…");
  try {
    catalog = await call("catalog");
    $("version").textContent = "Cua Driver " + catalog.version;
    $("tools").textContent = "Advanced tools · " + catalog.tools.length;
    $("hint").textContent =
      (catalog.themeError ? "Custom theme unavailable. " : "") +
      ({
        win32: "Some elevated windows and background gestures are unavailable.",
        darwin:
          "Allow Accessibility and Screen Recording for Cua Driver and OpenDive in System Settings.",
        linux:
          "Wayland support depends on your compositor. GNOME may require the Cua Shell helper.",
      }[catalog.platform] || "");
    if (mode === "apps") apps = await call("apps");
    lock(false);
    filter();
  } catch (e) {
    status(e.message);
    lock(false);
  }
}
$("apps").onclick = () => load("apps");
$("tools").onclick = () => load("tools");
$("refresh").onclick = () => load(mode);
$("search").oninput = filter;
$("cancel").onclick = () => call("cancel");
for (const b of document.querySelectorAll("[data-help]"))
  b.onclick = () => call("help", b.dataset.help);
$("run").onclick = async () => {
  if (!current || running) return;
  lock(true);
  status("Waiting for Cua Driver…");
  $("output").replaceChildren();
  try {
    if (mode === "apps") status(await call("launch", current.index));
    else {
      const args = $("args").value;
      JSON.parse(args);
      const r = await call("run", { name: current.name, args });
      status(r.error ? "Tool refused the request" : "Result");
      output(r.text);
      for (const url of r.images || []) {
        const img = document.createElement("img");
        img.src = url;
        img.alt = "Cua Driver result";
        $("output").append(img);
      }
      $("status").scrollIntoView({ block: "nearest" });
    }
  } catch (e) {
    status(e.message);
  } finally {
    lock(false);
  }
};
load(mode);
