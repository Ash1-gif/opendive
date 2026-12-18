// Dedicated macOS process. AX calls may reach OpenDive's own accessibility
// provider or block on another app. A failure must not terminate the UI.
const { createAdapter } = require("./mac");
const { frontProcess } = require("./front");
const lib = require("koffi").load(
  "/System/Library/Frameworks/ApplicationServices.framework/ApplicationServices",
);
const adapter = createAdapter(lib, frontProcess, process.ppid);
process.on("message", ({ method, target }) => {
  try {
    const result = adapter[method](target);
    if (process.connected) process.send({ result: result ?? null }, () => {});
  } catch {
    if (process.connected) process.send({ result: null }, () => {});
  }
});
process.once("disconnect", () => {
  adapter.dispose?.();
  process.exit(0);
});
