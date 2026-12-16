const french = document.documentElement.lang === "fr";
const examples = french
  ? [
      "Lance mon jeu",
      "Relis mes notes",
      "Trouve le prochain rendez-vous",
      "Montre les résultats de la semaine",
    ]
  : [
      "Help me launch my game",
      "Review my design notes",
      "Schedule the playtest",
      "Chart this week’s players",
    ];
let index = 0;
document.getElementById("examples").onclick = () => {
  index = (index + 1) % examples.length;
  document.getElementById("phrase").textContent = examples[index];
};

const copy = document.getElementById("copy");
let reset;
copy.onclick = async () => {
  const commands = document.getElementById("commands");
  try {
    await navigator.clipboard.writeText(commands.textContent);
    copy.textContent = french ? "Copié" : "Copied";
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(commands);
    copy.textContent = french ? "Sélectionné" : "Selected for copying";
  }
  clearTimeout(reset);
  reset = setTimeout(
    () => (copy.textContent = french ? "Copier" : "Copy commands"),
    2500,
  );
};

for (const video of document.querySelectorAll("video")) {
  video.addEventListener("play", () => {
    for (const other of document.querySelectorAll("video")) {
      if (other !== video) other.pause();
    }
  });
}
