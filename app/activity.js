let simulating = false,
  changing = false,
  editable = false;
function taskStrip() {
  const showEdit = editable && $("approval").hidden;
  $("taskStrip").hidden =
    !$("settings").hidden || !(simulating || changing || showEdit);
  $("taskMode").textContent = changing
    ? "Editing request"
    : simulating
      ? "Simulation · Preview only"
      : "In progress";
  $("editTask").hidden =
    !changing && !showEdit && (!simulating || busy || voice);
  $("editTask").textContent = changing
    ? "Cancel edit"
    : showEdit
      ? "Change request"
      : "Exit simulation";
}
$("editTask").onclick = () => {
  if (changing) dive.send("stop");
  else if (editable) dive.send("revise");
  else if (simulating) refreshActivity(false);
};
function renderActivity({ simulation, entries }) {
  simulating = simulation;
  $("simulate").checked = simulation;
  $("activityCount").textContent = String(entries.length);
  $("activityList").replaceChildren();
  $("clearActivity").hidden = !entries.length;
  const line = (parent, tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  };
  if (!entries.length)
    line(
      $("activityList"),
      "p",
      "Actions will appear here as you use OpenDive.",
    );
  for (const task of entries) {
    const row = line($("activityList"), "details", "");
    const time = new Date(task.at).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const stats = [task.provider, time];
    if (task.elapsed != null)
      stats.push((task.elapsed / 1000).toFixed(1) + " s");
    if (task.firstDispatch != null)
      stats.push("First dispatch " + task.firstDispatch + " ms");
    if (task.tokens != null)
      stats.push(task.tokens.toLocaleString() + " tokens");
    if (task.usd != null) stats.push("$" + task.usd.toFixed(6));
    const header = line(
      row,
      "summary",
      task.status + " · " + task.steps.length + " steps",
    );
    line(header, "small", stats.join(" · "));
    for (const step of task.steps) {
      line(
        row,
        "p",
        "+" +
          (step.ms / 1000).toFixed(2) +
          " s · " +
          step.action.replaceAll("_", " ") +
          " · " +
          step.state +
          (step.sequence
            ? " · " +
              (step.sequence.sent ?? "?") +
              "/" +
              step.sequence.total +
              " sent"
            : "") +
          (step.duration != null ? " · " + step.duration + " ms" : "") +
          (step.checkMs != null
            ? " (incl. " + step.checkMs + " ms preparation and approval)"
            : ""),
      );
    }
    if (!task.steps.length) line(row, "p", "No desktop input.");
  }
  taskStrip();
}
async function refreshActivity(op) {
  $("simulate").disabled = true;
  try {
    renderActivity(await dive.invoke("activity", op));
  } catch (error) {
    $("simulate").checked = simulating;
    fail(error);
  } finally {
    $("simulate").disabled = false;
  }
}
$("simulate").onchange = () => refreshActivity($("simulate").checked);
$("clearActivity").onclick = () => refreshActivity("clear");
