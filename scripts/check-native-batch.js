// The only allowed destination is this process's own fixture HWND.
// Foreground is opt-in for interactive Windows desktops.
const foreground = process.argv.includes("--test-foreground");
const assert = require("node:assert/strict");
const path = require("node:path");
const { setTimeout: wait } = require("node:timers/promises");
const { app, BrowserWindow } = require("electron");
const { Cua } = require("../app/cua");
const { confirmTarget, restricted } = require("../app/workspace");
const { Recovery } = require("../app/tasks");
const { actions, definitions } = require("../app/driver-tools");
const { modelTool, windowTool } = require("../app/cua-actions");
async function run() {
  assert.equal(process.platform, "win32");
  app.setAccessibilitySupportEnabled(true);
  const driver = new Cua(
    path.join(__dirname, "../vendor/win32-" + process.arch),
    path.join(__dirname, "../packaging/cua/sunset.cua-theme"),
    () => ({ showCursor: foreground }),
  );
  const win = new BrowserWindow({
    width: 540,
    height: 320,
    frame: false,
    show: false,
    webPreferences: { backgroundThrottling: false, sandbox: true },
  });
  try {
    const target = {
      pid: process.pid,
      window_id: Number(win.getNativeWindowHandle().readBigUInt64LE()),
    };
    const tools = definitions(await driver.connect());
    const fixture = `<title>OpenDive sequence test</title>
<button onclick="window.first++;this.textContent='Ready'">Prepare</button>
<button onclick="window.second++;this.textContent='Complete'">Review</button>
<script>window.first=window.second=0</script>`;
    if (foreground) {
      await win.loadURL("data:text/html," + encodeURIComponent(fixture));
      win.show();
      await wait(400);
      const state = await driver.call("get_window_state", {
        ...target,
        include_screenshot: false,
        full_output: true,
      });
      assert.equal(state.pid, target.pid);
      assert.equal(state.window_id, target.window_id);
      const button = state.elements.find(
        (e) => e.role === "Button" && e.label === "Prepare",
      );
      assert(button?.element_token);
      const [input] = actions(tools, "click", {
        element_token: button.element_token,
        ui_tree_revision: state.ui_tree_revision,
      });
      assert(windowTool(input));
      await modelTool(
        driver,
        input,
        AbortSignal.timeout(8000),
        async (text) => {
          const args = JSON.parse(text.slice(text.indexOf("\n") + 1));
          assert.equal(args.element_token, button.element_token);
          assert.equal(args.delivery_mode, "foreground");
        },
        undefined,
        true,
      );
      await wait(250);
      assert.deepEqual(
        await win.webContents.executeJavaScript("[window.first,window.second]"),
        [1, 0],
      );
      console.log("Native token reached the intended button once.");
    }
    for (const partial of [true, false]) {
      await win.loadURL("data:text/html," + encodeURIComponent(fixture));
      if (foreground) win.show();
      else win.showInactive();
      await wait(320);
      const windows = await driver.call("list_windows", {
        pid: target.pid,
        on_screen_only: true,
      });
      const binding = windows.windows.find(
        (w) => w.window_id === target.window_id,
      );
      assert(binding?.app_name);
      const [step] = actions(tools, "run_steps", {
        ...target,
        steps: [
          {
            tool: "click",
            args: { role: "button", name: "Prepare" },
            expect: [
              {
                name: partial ? "Missing fixture control" : "Ready",
                timeout_ms: 1200,
              },
            ],
          },
          {
            tool: "click",
            args: { role: "button", name: "Review" },
            wait_for: { name: "Ready", timeout_ms: 1200 },
            expect: [{ name: "Complete", timeout_ms: 1200 }],
          },
        ],
      });
      const recovery = new Recovery();
      const started = performance.now();
      let reviews = 0,
        ok;
      const out = await modelTool(
        driver,
        foreground ? step : restricted(step, binding),
        AbortSignal.timeout(15000),
        async (text) => {
          const request = JSON.parse(text.slice(text.indexOf("\n") + 1));
          assert.equal(request.pid, process.pid);
          assert.equal(request.window_id, target.window_id);
          assert.equal(
            request.delivery_mode,
            foreground ? "foreground" : "background",
          );
          if (foreground) assert(win.isFocused());
          assert(!win.isDestroyed());
          await confirmTarget(driver, binding, AbortSignal.timeout(3000));
          reviews++;
        },
        (complete, report) => {
          ok = complete;
          assert.equal(report.checked, !partial);
          assert.equal(!!report.failedExpectation, partial);
          if (!complete) recovery.partial(step, report);
        },
        foreground,
      );
      if (foreground) {
        const state = await driver.call("get_agent_cursor_state");
        assert.equal(state.enabled, true);
        assert.equal(state.motion.idle_hide_ms, 4000);
        assert.equal(state.theme.id, "app.opendive.halo");
      }
      if (partial) {
        assert.match(out, /Not run: click/);
        const [remaining] = actions(tools, "run_steps", {
          ...target,
          steps: [{ tool: "click", args: { name: "Review", role: "button" } }],
        });
        recovery.assertFresh(remaining);
        const [retry] = actions(tools, "run_steps", {
          ...target,
          steps: [{ tool: "click", args: { name: "Prepare", role: "button" } }],
        });
        assert.throws(() => recovery.assertFresh(retry), {
          code: "ALREADY_SENT",
        });
      }
      console.log(
        "Reviewed sequence time (ms)",
        Math.round(performance.now() - started),
      );
      assert.equal(ok, !partial);
      assert.equal(reviews, 1);
      assert.equal(out.includes("Never replay"), partial);
      const counts = await win.webContents.executeJavaScript(
        "[window.first,window.second]",
      );
      assert.deepEqual(counts, partial ? [1, 0] : [1, 1]);
      console.log(
        "Native sequence",
        partial ? "stopped at failed check" : "finished",
        counts,
      );
    }
  } finally {
    await driver.close();
    win.destroy();
  }
}
app
  .whenReady()
  .then(run)
  .then(() => app.exit(0))
  .catch((e) => {
    console.error(e);
    app.exit(1);
  });
