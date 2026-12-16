Desktop control and permissions
How OpenDive uses Cua Driver on Windows, Mac and Linux
Check app permissions, find installed apps, show the agent cursor and understand why OpenDive pauses before a click or when the pointer moves.

OpenDive uses Cua Driver to launch applications and send keyboard and pointer input. A built-in command or an AI model can request an action. Both use the permissions available in your desktop session.

## What access does OpenDive need?

| Desktop | What to check first |
| --- | --- |
| Windows | Try a regular, non-elevated app. Windows protects administrator windows and some system prompts. |
| macOS | Under Privacy & Security, grant Accessibility for input and Screen Recording for vision. Restart OpenDive after changing permissions. |
| Linux | Check your session type. X11, GNOME on Wayland and Hyprland have different capture and input requirements. [See the Linux guide](../linux/). |

For speech, check microphone access separately in **Settings → Permissions**. You can also use typed commands.

## How can I see the AI cursor?

Under **Settings → Preferences**, enable **Show agent cursor** and choose a cursor theme. **Slower mouse movement** makes a path easier to follow. The indicator can disappear between actions. The system pointer can move, and a window can come to the front.

## Why did a click pause?

- **The target changed near the click.** A menu, animation or new window may have changed what was under the pointer. Wait for the screen to settle, verify the intended control and ask again.
- **Pointer moved.** OpenDive detected motion during a task. If you use a controller, check for stick drift and review **Pointer tolerance**. Larger movements can still pause the action.
- **Waiting for approval.** Bring OpenDive forward from the tray and inspect the proposed target before choosing **Allow once**. Cancel if the target or text looks wrong.

## What does Stop do?

Stop cancels pending work and ends sharing. An action already delivered to an app stays in effect. Keep sensitive windows closed and supervise tasks. The default review setting asks before sensitive model actions. Some built-in commands run immediately.

[Driver and advanced tools](https://github.com/elreco/opendive/blob/main/docs/cua-driver.md) · [Details of action review](https://github.com/elreco/opendive/blob/main/SECURITY.md)
