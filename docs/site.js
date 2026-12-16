const examples = [
  "Find my next meeting",
  "Open my downloads",
  "Point to the mute button",
  "Scroll down a little",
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
    copy.textContent = "Copied";
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(commands);
    copy.textContent = "Selected for copying";
  }
  clearTimeout(reset);
  reset = setTimeout(() => (copy.textContent = "Copy commands"), 2500);
};

const desktop = document.querySelector("#stargazing video");
for (const link of document.querySelectorAll(".chapters a")) {
  link.onclick = (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    desktop.currentTime = Number(link.hash.slice(3));
    desktop.play().catch(() => {
      location.href = link.href;
    });
    desktop.scrollIntoView({ block: "nearest" });
  };
}
for (const video of document.querySelectorAll("video")) {
  video.addEventListener("play", () => {
    for (const other of document.querySelectorAll("video")) {
      if (other !== video) other.pause();
    }
  });
}
