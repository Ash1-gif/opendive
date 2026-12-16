# Desktop input audit · OpenDive 1.0.3

The reported Windows failure was reproducible with Cua Driver 0.76.3 on a 3840 × 1080 desktop. The test button handed focus to a second application while its original window stayed open. The button counted one click, and Cua returned `foreground_unavailable` after sending the input. This reproduces the failure mode. It cannot identify the original user's target from two transient window handles.

## Findings

| Area | Finding in 1.0.1 | Change and remaining limit |
| --- | --- | --- |
| Browser | The generic Windows command could fall back to Edge regardless of the user's default. | Resolve the HTTPS association, use Cua to launch the executable and check which window received focus. An explicit Edge request still requires Edge. |
| Keyboard | Activity far from the focused field could invalidate the entire screen. | For supported Windows controls, check the focused identity, bounds and nearby pixels again after approval. Keep the broader check when no field is identified. Never infer a field from the document alone. |
| Targeting | Standard clicks used desktop coordinates even for identified buttons. | Windows can use a fresh Cua token when an enabled, invokable button matches the previously checked identity and bounds. An inaccessible control, an off-center click, or a different gesture can still require pixels. |
| Focus | The dispatch baseline was sampled after the approval dialog. | Check the observed window and the window before approval. A change before dispatch pauses input. |
| Result | The same raw error path handled both a refusal and a post-dispatch warning. | Only the known post-dispatch message means input was sent. Unknown outcomes stop. Dispatch alone cannot establish that the user's goal was reached. |
| Batches | A click could change windows between steps. A model could also queue another tool call before seeing the new screen. | End the sequence at an observed foreground change, drop cached observations and require a new frame. Guard against immediately repeating the click. Changes within one window, such as a browser tab change, may keep the same handle. |
| Display | The adapter assumed capture and input represented the same display. | Reject invalid sizes and a mismatched aspect ratio before coordinate input. Identical aspect ratios cannot prove display identity. |
| Prompt | Whitespace could hide the placeholder. A speech preview could outlast a turn. | Clear blank input on submit and restore the hint on completion or reset. Keep meaningful drafts. This does not establish why a specific user's field appeared blank. |

## Reproduce and verify

1. Run `npm run check` to exercise refusal, cancellation, stale snapshots, repeated inputs, aspect ratio and draft preservation. Run `npm run smoke` for the Electron bar, settings, approval and capture lifecycle. The smoke suite substitutes the input transport.
2. Run `npm run driver` and `npm run test:driver` to verify the pinned binary, theme and MCP catalog. These checks do not prove click delivery.
3. Use the [interactive Windows test](../scripts/check-windows-focus.js) on an isolated desktop. It checks a desktop click and a background element click in separate fixtures. Inspect its foreground result as well as the process exit code. The Linux package workflow runs a [separate X11 test](../scripts/check-cua-x11.js) under Xvfb.
4. Before claiming broader support, repeat with real approval, a browser popup, an app switch followed by typing, two displays at different scale factors, and a user interrupt during review. Count received events and check their recipient. Never use live purchase or send buttons for these tests.

The hosted Windows test also checks the actual text received by a synthetic input when the runner can activate it. The offline PowerShell test checks member resolution because a field and method differing only in case prevented the first experimental keyboard check from running. On hosted ARM64 sessions without foreground access, the test checks refusal and background delivery only.

The Windows test does not certify macOS Accessibility permissions, Wayland compositor behavior, elevated Windows applications or model accuracy. The native tool console has a separate review and output path. Standard model input, raw tool requests and manual commands should each be checked after a driver upgrade.

## References

The [Cua click reference](https://cua.ai/docs/cua-driver/reference/mcp-tools/click-and-type) describes element and desktop addressing. The pinned Windows sources show [how the desktop target is selected](https://github.com/trycua/cua/blob/cua-driver-rs-v0.76.3/libs/cua-driver/rust/crates/platform-windows/src/tools/click.rs#L539-L607) and [when the driver checks focus](https://github.com/trycua/cua/blob/cua-driver-rs-v0.76.3/libs/cua-driver/rust/crates/platform-windows/src/input/mouse.rs#L676-L825).
