// Recompute on scroll, so jumping past several sections and scrolling back
// gives the same result as reaching a section via its URL.
const topbar = document.querySelector(".topbar");
const homePage = topbar.dataset.page === "home";
const items = [...topbar.querySelectorAll("nav a")];
const sections = items
  .map((a) => [a, document.getElementById(a.dataset.section)])
  .filter(([, target]) => target);
const headings = [...document.querySelectorAll("aside nav a[href^='#']")]
  .map((a) => [a, document.getElementById(a.hash.slice(1))])
  .filter(([, target]) => target);
let queued = false;
function updateLinks(links, active, kind) {
  for (const a of links) {
    const current = active === a;
    if (
      current === a.classList.contains("active") &&
      current === a.hasAttribute("aria-current")
    )
      continue;
    a.classList.toggle("active", current);
    if (current) a.setAttribute("aria-current", kind);
    else a.removeAttribute("aria-current");
  }
}
function currentSection(pairs, threshold) {
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
    return pairs.at(-1)?.[0];
  return pairs.findLast(
    ([, el]) => el.getBoundingClientRect().top <= threshold,
  )?.[0];
}
function updateBar() {
  queued = false;
  topbar.classList.toggle("is-scrolled", scrollY > 14);
  const inset =
    parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue(
        "--compact-bar",
      ),
    ) || 72;
  const active = homePage
    ? currentSection(sections, inset + Math.min(150, innerHeight * 0.19))
    : items.find((a) => a.dataset.section === topbar.dataset.page);
  updateLinks(items, active, homePage ? "location" : "page");
  if (headings.length)
    updateLinks(
      headings.map(([a]) => a),
      currentSection(headings, inset + 88),
      "location",
    );
}
function schedule() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(updateBar);
  }
}
for (const event of ["scroll", "resize", "hashchange", "pageshow", "load"])
  window.addEventListener(event, schedule, { passive: true });
if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
updateBar();
