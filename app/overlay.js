const pointer =
  document.getElementById("cursor-template").content.firstElementChild;
dive.on("clear", () => document.body.replaceChildren());
dive.on("mark", (s) => {
  if (s.action === "diveCursor") {
    if (!pointer.isConnected) document.body.append(pointer);
    pointer.style.left = 100 * s.x + "%";
    pointer.style.top = 100 * s.y + "%";
    pointer.classList.toggle("left", innerWidth * (1 - s.x) < 125);
    pointer.classList.toggle("below", innerHeight * s.y < 55);
    pointer.classList.toggle("click", s.click);
    if (s.click)
      for (const effect of pointer.getAnimations({ subtree: true }))
        effect.currentTime = 0;
    return;
  }
  if (s.action === "numbers") {
    document.body.replaceChildren(
      ...s.points.map(({ x, y }, i) => {
        const badge = document.createElement("div");
        badge.className = "number";
        badge.style.left = x + "px";
        badge.style.top = y + "px";
        badge.textContent = String(i + 1);
        return badge;
      }),
    );
    return;
  }
  const el = document.createElement("div");
  el.className = s.action;
  Object.assign(el.style, {
    left: s.x / 10 + "vw",
    top: s.y / 10 + "vh",
    width: (s.w || 0) / 10 + "vw",
    height: (s.h || 0) / 10 + "vh",
  });
  if (s.action === "line") {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    line.setAttribute("width", "100%");
    line.setAttribute("height", "100%");
    line.innerHTML =
      '<line x2="100%" y2="100%" stroke="#d94127" stroke-width="5"/>';
    el.append(line);
  }
  document.body.append(el);
  if (s.action === "label") return placeLabel(el, s);
  if (s.text) {
    const label = document.createElement("span");
    label.dir = "auto";
    label.textContent = s.text;
    el.append(label);
    const b = label.getBoundingClientRect();
    label.style.left = Math.min(0, innerWidth - b.right - 8) + "px";
    label.style.top =
      (b.top < 0 ? 8 - b.top : Math.min(0, innerHeight - b.bottom - 8)) + "px";
  }
});
