// Render the GitHub article, static charts and interactive copy for GitHub Pages.
const fs = require("node:fs");
const path = require("node:path");
const { marked } = require("marked");
const { vision, pointing } = require("./results");
const { controls, fixture } = require("./pointing");
const figures = require("./figures");
const folder = path.join(__dirname, "../docs/inside-opendive");
const save = (name, data) => fs.writeFileSync(path.join(folder, name), data);
for (const [name, render] of Object.entries(figures))
  save(name + ".svg", render());
const content = fs.readFileSync(path.join(folder, "README.md"), "utf8");
const [heading, , byline, first, ...sections] = content.trim().split(/\n\n/);
const title = heading.match(/!\[([^\]]+)\]\(cover\.png\)/)?.[1];
if (!title) throw Error("Use the article title as the cover alt text.");
const date = byline.replaceAll("*", "");
const repo = "https://github.com/elreco/opendive";
const base = "https://elreco.github.io/opendive/";
const url = base + "inside-opendive/";
const { Resvg } = require("@resvg/resvg-js");
// GitHub renders Markdown with its own styles. Reuse the site's illustration
// for a linked cover there and as the article's social preview.
const skyline = fs.readFileSync(path.join(folder, "../skyline.svg"), "utf8");
// The home animation supplies its own sun. A separate URL also works when
// the browser has cached an earlier skyline without SVG fragment styles.
const coast = skyline.replace(/<circle id="horizon"[^>]*\/>/, "");
if (coast === skyline) throw Error("Missing static sun in the skyline");
save("../coast.svg", coast);
const titleBreak = title.indexOf(" go in ");
if (titleBreak < 0) throw Error("Choose a line break for the cover title.");
const cover = skyline
  .replace('width="1600" height="900"', 'width="1280" height="640"')
  .replace('viewBox="0 0 1600 900"', 'viewBox="0 0 1280 640"')
  .replace("<defs>", '<g transform="translate(0 -40) scale(.8)"><defs>')
  .replace(
    "</svg>",
    `
</g><rect width="1280" height="640" fill="#240f21" opacity=".60"/>
<g font-family="Arial, sans-serif" text-anchor="middle" fill="white">
<text x="640" y="146" fill="#ffd9ae" font-weight="700" font-size="23" letter-spacing="4">ENGINEERING  /  DESKTOP AI</text>
<g font-weight="700" font-size="90" letter-spacing="-4">
<text x="640" y="263">${title.slice(0, titleBreak)}</text>
<text x="640" y="356">${title.slice(titleBreak + 1)}</text>
</g>
<text x="640" y="419" font-size="27">${date}</text>
</g></svg>`,
  );
save(
  "cover.png",
  new Resvg(cover, { font: { defaultFontFamily: "Arial" } }).render().asPng(),
);
const description =
  "How OpenDive handles desktop commands, streams audio and screen updates, and measures latency with Gemini Live, Whisper, MiniCPM, Ollama and MonstarX Studio.";
const names = [
  "Command routing",
  "Timing a scroll",
  "Live screen updates",
  "Local vision",
  "MiniCPM Live",
  "Taking control",
  "What’s next",
];
const slugs = [
  "routing",
  "scroll",
  "streaming",
  "vision",
  "minicpm",
  "stop",
  "next",
];
const preview = require("./pointing-preview");
fs.mkdirSync(path.join(folder, "samples"), { recursive: true });
const data = controls.map(([screen, target, box], index) => {
  const file = fs.readFileSync(fixture(screen));
  const width = file.readUInt32BE(16);
  const height = file.readUInt32BE(20);
  save("samples/" + screen + ".svg", preview(screen, width, height));
  return {
    screen,
    target,
    box,
    width,
    height,
    trials: vision.map(([name, label]) => ({
      label,
      ...pointing(name).results[index],
    })),
  };
});
const explore = `<section class="explorer" aria-labelledby="try-title" hidden>
 <div class="kicker">Interactive figure</div>
 <h3 id="try-title">Where did the model point?</h3>
 <p>Pick a target and a model. The coral dot shows the recorded prediction. The green outline marks the target. These OpenDive illustrations use the original pixel grid.</p>
 <div class="selectors">
 <label>Target<select id="screen">${data.map(({ target }, i) => `<option value="${i}"${i === 2 ? " selected" : ""}>${target}</option>`).join("")}</select></label>
 <label>Model<select id="model">${vision.map(([, label], i) => `<option value="${i}">${label}</option>`).join("")}</select></label>
 </div>
 <output aria-live="polite" id="measured"></output>
 <div class="canvas"><div id="sample"><img id="fixture" alt=""><span id="region"></span><span id="point"></span></div></div>
 <script id="observations" type="application/json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>
</section>`;
let position = 0;
const article = marked
  .parse(sections.join("\n\n").replace(/\[Inspect all 35 predictions.+?\n/, ""))
  .replaceAll("<h2>", () => `<h2 id="${slugs[position++]}">`)
  .replaceAll(
    "<table>",
    '<div class="scroll" role="region" tabindex="0" aria-label="Test results"><table>',
  )
  .replaceAll("</table>", "</table></div>")
  .replaceAll(/<p>(<img [^>]+>)<\/p>/g, "<figure>$1</figure>")
  .replace("<!-- explorer -->", explore);
if (position !== names.length || !article.includes("observations"))
  throw Error("Update post navigation or interactive figure");
// Use the same navigation and SVG symbols as the download page.
const navigation = fs
  .readFileSync(path.join(folder, "../download/index.html"), "utf8")
  .split('<div class="sunset">')[0]
  .split('<svg class="symbols"')[1]
  .trimEnd()
  .replace('data-page="setup"', 'data-page="blog"')
  .replace('href="#platforms"', 'href="../download/"')
  .replace(' aria-current="page"', "")
  .replace('data-section="blog"', 'data-section="blog" aria-current="page"');
const brand = `<a class="brand" href="../"><img src="../icon.svg" width="32" height="32" alt="">OpenDive</a>`;
save(
  "index.html",
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Engineering</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#311d2b">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${url}cover.png">
<meta property="og:image:alt" content="${title}">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../icon.svg">
<link rel="stylesheet" href="post.css">
<link rel="stylesheet" href="../navigation.css">
<script defer src="explorer.js?v=3"></script>
<script defer src="../navigation.js"></script>
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: title, description, author: { "@type": "Organization", name: "OpenDive contributors", url: repo }, editor: { "@type": "Person", name: "Alexandre Le Corre", url: "https://github.com/elreco" }, datePublished: "2026-12-15", dateModified: "2026-12-16", image: url + "cover.png", url, mainEntityOfPage: url })}</script>
</head>
<body class="reading">
<svg width="0" height="0" style="position:absolute" class="symbols"${navigation}
<header>
<div class="mast"><div class="kicker">Engineering &nbsp; / &nbsp; Desktop AI</div><h1>${title}</h1><div class="byline">${date}</div></div>
</header>
<main>
<aside><nav aria-label="Article contents"><div class="kicker">In this post</div>
${names.map((n, i) => `<a href="#${slugs[i]}">${n}</a>`).join("\n")}
<a class="source" href="${repo}/tree/main/docs/benchmarks">Get the data ↗</a></nav></aside>
<article>
<div class="lead">${marked.parse(first)}</div>
${article}
</article>
</main>
<footer>${brand}<a href="${repo}/tree/main/docs/inside-opendive">View source ↗</a><a href="${repo}#build-from-source">Build OpenDive ↓</a><a href="#top">Back to top ↑</a></footer>
</body>
</html>
`,
);
