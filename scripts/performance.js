// Compare identical task IDs only. Keep the report pinned to the measured build.
const assert = require("node:assert/strict");
const { median } = require("./results");
const version = "1.6.0";
const file = "benchmarks/desktop-" + version + "-win-x64.json";
const source = require("../docs/" + file);
const names = ["Gemini 4 Live", "GPT-6.3 Astra"];
const models = ["gemini-4-live", "gpt-6.3-astra"];
const tasks = [
  ["Archive a message", "Archiver un message"],
  ["Defer a meeting", "Rejoindre une réunion plus tard"],
  ["Compress a folder", "Compresser un dossier"],
  ["Queue an album", "Ajouter un album à la file"],
  ["Start a ticket", "Démarrer un ticket"],
  ["Add an expense", "Ajouter une dépense"],
  ["Preview a document", "Prévisualiser un document"],
  ["Mute a contact", "Couper les notifications"],
  ["Add photos", "Ajouter des photos"],
  ["Bookmark a tab", "Enregistrer un favori"],
];
function compare(data = source) {
  return models.map((model, i) => {
    const { rows, summary } = data.find((d) => d.summary.model === model);
    assert.equal(summary.os, "win32");
    assert.equal(summary.arch, "x64");
    assert.equal(summary.total, rows.length);
    const byId = new Map(rows.map((row) => [row.id, row]));
    assert.equal(byId.size, rows.length, "Duplicate task ID");
    const count = (group) =>
      group.filter((row) => row.outcome === "passed").length;
    assert.equal(summary.passed, count(rows));
    const shared = tasks.map((_, n) => {
      const row = byId.get(n + 1);
      assert(
        row &&
          Number.isFinite(row.firstMs) &&
          Number.isFinite(row.elapsedMs) &&
          row.elapsedMs >= row.firstMs &&
          row.firstMs >= 0,
        "Missing or invalid timing for task " + (n + 1),
      );
      return row;
    });
    return {
      name: names[i],
      shared,
      score: count(shared),
      total: rows.length,
      passed: count(rows),
      first: median(shared.map((r) => r.firstMs)),
      elapsed: median(shared.map((r) => r.elapsedMs)),
    };
  });
}
const seconds = (ms, fr = false) =>
  (Math.round(ms / 10) / 100).toFixed(2).replace(".", fr ? "," : ".") + " s";
const series = compare();
const ceiling =
  Math.ceil(Math.max(...series.map((s) => s.elapsed)) / 2000) * 2000;
const width = (value) => ((100 * value) / ceiling).toFixed(3);
function graphic() {
  const rows = series
    .map(({ name, first, elapsed, score, shared }, i) => {
      const time = (x, v) =>
        '<text x="' +
        x +
        '" y="0" class="number">' +
        seconds(v) +
        '</text><rect x="' +
        x +
        '" y="21" width="216" height="10" rx="5" fill="#58404d"/><rect x="' +
        x +
        '" y="21" width="' +
        ((216 * v) / ceiling).toFixed(2) +
        '" height="10" rx="5" fill="url(#heat)"/>';
      const dots = shared
        .map(
          ({ outcome }, n) =>
            '<rect x="' +
            (847 + n * 18) +
            '" y="18" rx="3" width="12" height="17" ' +
            (outcome === "passed"
              ? 'fill="#ffad6e"'
              : 'fill="none" stroke="#ad8c9a" stroke-width="1.5"') +
            "/>",
        )
        .join("");
      return (
        '<g transform="translate(0 ' +
        (198 + i * 102) +
        ')"><text x="44" y="1" class="model">' +
        name +
        '</text><text x="44" y="29" class="small">' +
        (i ? "ChatGPT" : "Google") +
        "</text>" +
        time(286, first) +
        time(562, elapsed) +
        '<text x="847" y="0" class="number">' +
        score +
        " / " +
        shared.length +
        "</text>" +
        dots +
        "</g>"
      );
    })
    .join("\n");
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="1070" height="420" viewBox="0 0 1070 420" role="img" aria-labelledby="title desc">\n' +
    '<title id="title">OpenDive performance on ten shared tasks</title><desc id="desc">' +
    series
      .map(
        (s) =>
          s.name +
          " median first click " +
          seconds(s.first) +
          ", total " +
          seconds(s.elapsed) +
          ", " +
          s.score +
          " of 10 correct.",
      )
      .join(" ") +
    "</desc>\n" +
    '<defs><linearGradient id="bg" x2="1" y2=".5"><stop stop-color="#251928"/><stop offset="1" stop-color="#392033"/></linearGradient><linearGradient id="heat"><stop stop-color="#ff6743"/><stop offset="1" stop-color="#ffba72"/></linearGradient><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffbd6b"/><stop offset="1" stop-color="#fe4637"/></linearGradient><clipPath id="disc"><circle cx="69" cy="58" r="25"/></clipPath></defs>\n' +
    "<style>text{font-family:Arial,sans-serif;fill:#fff6e8}.small{font-size:18px;fill:#dbbcc8}.number{font-size:31px;font-weight:700}.model{font-size:25px;font-weight:700}.head{font-size:19px;fill:#ffc490;font-weight:600}</style>\n" +
    '<rect width="1070" height="420" rx="26" fill="url(#bg)"/><path d="M44 106H1026 M44 250H1026 M44 358H1026" stroke="#664052"/><path d="M44 31h50v29H44z M44 64h50v7H44z M44 75h50v5H44z M44 83h50v3H44z" clip-path="url(#disc)" fill="url(#sun)"/>\n' +
    '<text x="111" y="68" class="number">OpenDive</text><text x="1026" y="64" text-anchor="end" class="small">v' +
    version +
    "   ·   Windows x64   ·   10 shared tasks</text>\n" +
    '<g class="head"><text x="44" y="146" class="head">Model</text><text x="286" y="146" class="head">First click</text><text x="562" y="146" class="head">Total time</text><text x="847" y="146" class="head">Tasks passed</text></g>\n' +
    rows +
    '\n<text x="44" y="395" class="small">Median times include failed runs</text><text x="1026" y="395" text-anchor="end" class="small">Simulated apps   ·   Two clicks and a confirmation code</text></svg>\n'
  );
}
function section(fr = false) {
  const t = (en, local) => (fr ? local : en);
  const first = t("First click", "Premier clic"),
    total = t("Total time", "Durée totale"),
    success = t("Tasks passed", "Tâches réussies");
  const n = tasks.length;
  const modelRows = series
    .map((s) => {
      const ticks = s.shared
        .map(
          (r) =>
            '<i class="' + (r.outcome === "passed" ? "hit" : "miss") + '"></i>',
        )
        .join("");
      const time = (key) =>
        '<span class="perf-time perf-' +
        key +
        '"><strong>' +
        seconds(s[key], fr) +
        '</strong><span class="perf-track" aria-hidden="true"><i style="width:' +
        width(s[key]) +
        '%"></i></span></span>';
      return (
        '<div class="perf-result"><b>' +
        s.name +
        '</b><div class="perf-times">' +
        time("first") +
        time("elapsed") +
        '</div><div class="perf-score"><strong>' +
        s.score +
        "<small> / " +
        n +
        '</small></strong><span aria-hidden="true">' +
        ticks +
        "</span></div></div>"
      );
    })
    .join("\n");
  const outcomes = {
    passed: t("Passed", "Réussi"),
    "wrong-target": t("Wrong target", "Mauvaise cible"),
    "wrong-result": t("Wrong result", "Résultat incorrect"),
  };
  const detail = tasks
    .map(
      (names, i) =>
        '<tr><th scope="row">' +
        names[Number(fr)] +
        "</th>" +
        series
          .map(({ shared }) => {
            const r = shared[i];
            return (
              "<td><b>" +
              seconds(r.elapsedMs, fr) +
              '</b><span class="' +
              (r.outcome === "passed" ? "ok" : "failed") +
              '">' +
              (outcomes[r.outcome] || t("Failed", "Échec")) +
              "</span></td>"
            );
          })
          .join("") +
        "</tr>",
    )
    .join("\n");
  const all = series[0];
  return [
    '<section class="wrap performance" id="latency">',
    '<div class="perf-intro"><div><div class="eyebrow">' +
      t("Performance", "Performances") +
      " · OpenDive " +
      version +
      "</div>",
    "<h2>" +
      t("Speed and <em>accuracy.</em>", "Vitesse et <em>précision.</em>") +
      "</h2></div>",
    "<p>" +
      t(
        "Both models tried the same ten tasks on Windows. To pass, each had to pick the right item, click the requested action and read a new confirmation code.",
        "Les deux modèles ont effectué les dix mêmes tâches sous Windows. Pour réussir, il fallait sélectionner le bon élément, cliquer sur l’action demandée et lire un nouveau code de confirmation.",
      ) +
      "</p></div>",
    '<div class="perf-card"><div class="perf-controls"><div class="perf-platform"><img width="30" height="30" src="' +
      (fr ? "../" : "") +
      'sun.svg" alt="">Windows x64</div>',
    '<div class="perf-switch" role="group" aria-label="' +
      t("Median time", "Durée médiane") +
      '"><label><input type="radio" name="timing" value="first" checked><span>' +
      first +
      '</span></label><label><input type="radio" name="timing" value="elapsed"><span>' +
      total +
      "</span></label></div></div>",
    '<div class="perf-labels"><span>' +
      t("Model", "Modèle") +
      "</span><span>" +
      t("Median time", "Durée médiane") +
      "</span><span>" +
      success +
      "</span></div>",
    modelRows,
    '<div class="perf-caption">' +
      t(
        "Medians include model startup and failed attempts. Each filled mark is a successful task.",
        "Les médianes incluent le démarrage du modèle et les échecs. Chaque trait plein représente une réussite.",
      ) +
      "</div></div>",
    '<details class="perf-detail"><summary>' +
      t("Results for each task", "Résultats par tâche") +
      '</summary><table><thead><tr><th scope="col">' +
      total +
      "</th>" +
      series.map((s) => '<th scope="col">' + s.name + "</th>").join("") +
      "</tr></thead><tbody>" +
      detail +
      "</tbody></table></details>",
    '<p class="perf-note">' +
      t(
        "Gemini 4 Live also completed <strong>" +
          all.passed +
          " of " +
          all.total +
          "</strong> tasks in the full run, including these ten. Tests used simulated apps without voice input, native desktop control or approval delays.",
        "Sur la série complète, Gemini 4 Live a réussi <strong>" +
          all.passed +
          " tâches sur " +
          all.total +
          "</strong>, dont ces dix. Les tests utilisent des applications simulées, sans micro, contrôle natif du bureau ni délai de validation.",
      ) +
      "</p>",
    '<div class="perf-links"><a href="https://github.com/elreco/opendive/blob/main/docs/latency.md#isolated-tasks">' +
      t("Method and limitations", "Méthode et limites") +
      ' ↗</a><a href="' +
      (fr ? "../" : "") +
      file +
      '">' +
      t("Raw data", "Données brutes") +
      ' ↗</a><a href="' +
      (fr ? "../" : "") +
      'inside-opendive/">' +
      t("Voice benchmarks", "Mesures vocales") +
      " →</a></div>",
    "</section>",
  ].join("\n");
}
module.exports = { compare, seconds, graphic, section };
