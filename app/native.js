// Bind once. No shell or helper process on the input path.
const ffi = require("koffi");
const {
  windowsTyping,
  waitForApprovalRelease,
  waitForEnterRelease,
} = require("./input-guard");
const { normalizeShortcut } = require("./commands");
const mac = process.platform === "darwin";
const keys = {
  enter: [36, 13],
  tab: [48, 9],
  space: [49, 32],
  escape: [53, 27],
  backspace: [51, 8],
  delete: [117, 46],
  left: [123, 37],
  right: [124, 39],
  down: [125, 40],
  up: [126, 38],
  home: [115, 36],
  end: [119, 35],
  pageup: [116, 33],
  pagedown: [121, 34],
  insert: [114, 45],
  printscreen: [105, 44],
  f1: [122, 112],
  f2: [120, 113],
  f3: [99, 114],
  f4: [118, 115],
  f5: [96, 116],
  f6: [97, 117],
  f7: [98, 118],
  f8: [100, 119],
  f9: [101, 120],
  f10: [109, 121],
  f11: [103, 122],
  f12: [111, 123],
  primary: [55, 17],
  ctrl: [59, 17],
  shift: [56, 16],
  alt: [58, 18],
  meta: [55, 91],
  "-": [27, 189],
  "=": [24, 187],
  ",": [43, 188],
  ".": [47, 190],
  "/": [44, 191],
  "[": [33, 219],
  "]": [30, 221],
};
[
  0, 11, 8, 2, 14, 3, 5, 4, 34, 38, 40, 37, 46, 45, 31, 35, 12, 15, 1, 17, 32,
  9, 13, 7, 16, 6,
].forEach((code, i) => (keys[String.fromCharCode(97 + i)] = [code, 65 + i]));
[29, 18, 19, 20, 21, 23, 22, 26, 28, 25].forEach(
  (code, i) => (keys[i] = [code, 48 + i]),
);

function quartz() {
  const lib = ffi.load(
    "/System/Library/Frameworks/ApplicationServices.framework/ApplicationServices",
  );
  const point = ffi.struct("DivePoint", { x: "double", y: "double" });
  const mouse = lib.func("CGEventCreateMouseEvent", "void *", [
    "void *",
    "int",
    point,
    "int",
  ]);
  const wheel = lib.func(
    "void *CGEventCreateScrollWheelEvent(void *, int, uint32_t, ...)",
  );
  const keyboard = lib.func(
    "void *CGEventCreateKeyboardEvent(void *, uint16_t, bool)",
  );
  const unicode = lib.func(
    "void CGEventKeyboardSetUnicodeString(void *, unsigned long, const void *)",
  );
  const flags = lib.func("void CGEventSetFlags(void *, uint64_t)");
  const field = lib.func(
    "void CGEventSetIntegerValueField(void *, int, int64_t)",
  );
  const post = lib.func("void CGEventPost(int, void *)");
  const release = lib.func("void CFRelease(void *)");
  const idle = lib.func(
    "double CGEventSourceSecondsSinceLastEventType(int, uint32_t)",
  );
  const emit = (e) => {
    post(0, e);
    release(e);
  };
  return {
    typing: () => idle(1, 10) < 0.032,
    move: (p) => emit(mouse(null, 5, p, 0)),
    click(p, button, count) {
      const right = button === "right";
      for (let i = 1; i <= count; i++)
        for (const type of right ? [3, 4] : [1, 2]) {
          const e = mouse(null, type, p, +right);
          field(e, 1, i);
          emit(e);
        }
    },
    scroll: (dy) => emit(wheel(null, 0, 1, "int", -dy)),
    key(code, down, mask) {
      const e = keyboard(null, code, down);
      flags(e, mask);
      emit(e);
    },
    type(value) {
      for (const chunk of value.match(/.{1,12}/gsu) || []) {
        for (const down of [true, false]) {
          const e = keyboard(null, 0, down);
          flags(e, 0);
          unicode(e, chunk.length, Buffer.from(chunk, "utf16le"));
          emit(e);
        }
      }
    },
  };
}
function windows() {
  const lib = ffi.load("user32.dll");
  const readCursor = lib.func("int GetCursorPos(void *)");
  const move = lib.func("int SetCursorPos(int, int)");
  const mouse = lib.func(
    "void mouse_event(uint32_t, uint32_t, uint32_t, uint32_t, uintptr_t)",
  );
  const send = lib.func("uint32_t SendInput(uint32_t, const void *, int)");
  const active = lib.func("void *GetForegroundWindow()");
  const focus = lib.func("int SetForegroundWindow(void *)");
  const raise = lib.func(
    "int SetWindowPos(void *, intptr_t, int, int, int, int, unsigned int)",
  );
  const rect = lib.func("int GetWindowRect(void *, void *)");
  const point = ffi.struct({ x: "int32_t", y: "int32_t" });
  const windowAt = lib.func("WindowFromPoint", "void *", [point]);
  const ancestor = lib.func("void *GetAncestor(void *, unsigned int)");
  const held = lib.func("int16_t GetAsyncKeyState(int)");
  // Page Up through the arrows and Delete share scan codes with the keypad.
  // Without the extended flag, Num Lock makes Windows release Shift around them.
  const extended = new Set([33, 34, 35, 36, 37, 38, 39, 40, 46]);
  function key(code, down, unicode = false) {
    const b = Buffer.alloc(40);
    b.writeUInt32LE(1);
    b.writeUInt16LE(code, unicode ? 10 : 8);
    b.writeUInt32LE(
      (unicode ? 4 : extended.has(code) ? 1 : 0) | (down ? 0 : 2),
      12,
    );
    if (!send(1, b, 40)) throw Error("Windows blocked input to this window.");
  }
  return {
    active,
    focus,
    raiseReview(handle) {
      // HWND_TOPMOST, no move, resize, activation or owner reordering.
      return !!raise(handle, -1, 0, 0, 0, 0, 0x0013 | 0x0200);
    },
    reviewExposed(handle) {
      // Sample the action, preview and both buttons in native screen pixels.
      // Electron's isVisible() remains true behind other topmost windows.
      const bounds = Buffer.alloc(16);
      if (!rect(handle, bounds)) return false;
      const left = bounds.readInt32LE(0),
        top = bounds.readInt32LE(4);
      const width = bounds.readInt32LE(8) - left,
        height = bounds.readInt32LE(12) - top;
      if (width <= 0 || height <= 0) return false;
      return [
        [0.25, 0.22],
        [0.4, 0.52],
        [0.15, 0.88],
        [0.83, 0.88],
      ].every(([fx, fy]) => {
        const win = windowAt({
          x: left + Math.round(width * fx),
          y: top + Math.round(height * fy),
        });
        return win && ancestor(win, 2) === handle;
      });
    },
    typing: () => windowsTyping(held),
    mouseDown: () => [1, 2, 4, 5, 6].some((vk) => held(vk) < 0),
    physicalCursor() {
      const point = Buffer.alloc(8);
      if (!readCursor(point))
        throw Error("Could not read the Windows pointer.");
      return { x: point.readInt32LE(0), y: point.readInt32LE(4) };
    },
    enterHeld: () => held(13) < 0,
    waitForApprovalRelease: (options) => waitForApprovalRelease(held, options),
    waitForEnterRelease: (options) => waitForEnterRelease(held, options),
    move: (p) => {
      if (!move(p.x, p.y)) throw Error("Windows could not move the pointer.");
    },
    click(p, button, count) {
      const flag = button === "right" ? 8 : 2;
      for (let i = 0; i < count; i++) {
        mouse(flag, 0, 0, 0, 0);
        mouse(flag * 2, 0, 0, 0, 0);
      }
    },
    scroll: (dy) => mouse(2048, 0, 0, -dy >>> 0, 0),
    key: (code, down) => key(code, down),
    type(value) {
      for (let i = 0; i < value.length; i++)
        for (const down of [true, false]) key(value.charCodeAt(i), down, true);
    },
  };
}
const driver = mac ? quartz() : windows();
driver.press = (value) => {
  const chord = normalizeShortcut(value).split("+");
  const modifiers = {
    primary: 1 << 20,
    meta: 1 << 20,
    shift: 1 << 17,
    ctrl: 1 << 18,
    alt: 1 << 19,
  };
  if (
    chord.length > 5 ||
    chord.some(
      (k, i) =>
        !Object.hasOwn(keys, k) ||
        (i < chord.length - 1 && !Object.hasOwn(modifiers, k)),
    )
  )
    throw Error("Unsupported shortcut");
  let mask = 0;
  const held = [];
  try {
    for (const k of chord) {
      mask |= modifiers[k] || 0;
      driver.key(keys[k][mac ? 0 : 1], true, mask);
      held.unshift(k);
    }
  } finally {
    for (const k of held) {
      mask &= ~(modifiers[k] || 0);
      driver.key(keys[k][mac ? 0 : 1], false, mask);
    }
  }
};
module.exports = driver;
