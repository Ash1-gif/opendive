// The HTML players remain usable if JavaScript is unavailable.
(() => {
  const icons = {
    play: '<path fill="currentColor" d="M7 4.7 19 12 7 19.3Z"/>',
    pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
    replay: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
    sound:
      '<path d="M3 9h4l5-4v14l-5-4H3zM16 9a5 5 0 0 1 0 6M19 6a9 9 0 0 1 0 12"/>',
    muted: '<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
    captions:
      '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M10 10a2.5 2.5 0 1 0 0 4m8-4a2.5 2.5 0 1 0 0 4"/>',
    expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
    shrink: '<path d="M4 9h5V4m6 0v5h5M9 20v-5H4m11 5v-5h5"/>',
  };
  const icon = (key) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`;
  const time = (seconds) =>
    `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

  function install(video) {
    const player = document.createElement("figure");
    player.className = "dive-player dp-poster";
    player.setAttribute("role", "group");
    player.setAttribute(
      "aria-label",
      video.getAttribute("aria-label") || "Demo video",
    );
    player.innerHTML = `
      <span class="dp-cue" hidden></span>
      <span class="dp-beacon" aria-hidden="true">${icon("play")}</span>
      <span class="dp-length" aria-hidden="true" hidden></span>
      <div class="dp-controls">
        <button type="button" class="dp-play" aria-keyshortcuts="K"></button>
        <span class="dp-clock"><span class="dp-now">0:00</span><span class="dp-total"></span></span>
        <input class="dp-seek" aria-label="Seek" type="range" min="0" max="1" step="0.05" value="0" disabled />
        <div class="dp-sound">
          <button type="button" class="dp-mute" aria-keyshortcuts="M"></button>
          <input class="dp-volume" aria-label="Volume" type="range" min="0" max="1" step="0.05" value="1" />
        </div>
        <button type="button" class="dp-cc" aria-keyshortcuts="C"></button>
        <button type="button" class="dp-full" aria-keyshortcuts="F"></button>
      </div>`;
    const find = (name) => player.querySelector(".dp-" + name);
    const play = find("play"),
      seek = find("seek"),
      mute = find("mute"),
      volume = find("volume");
    const cc = find("cc"),
      cue = find("cue"),
      full = find("full");
    const now = find("now"),
      total = find("total"),
      length = find("length");
    const captions = video.querySelector('track[kind="captions"]');
    const french = document.documentElement.lang === "fr";
    const labels = {
      Play: "Lire",
      Replay: "Revoir",
      Pause: "Pause",
      Mute: "Couper le son",
      Unmute: "Activer le son",
      Fullscreen: "Plein écran",
      "Exit fullscreen": "Quitter le plein écran",
      "English captions": "Sous-titres français",
    };
    if (french) seek.setAttribute("aria-label", "Position");
    let enabled = Boolean(captions?.default);
    let timer;

    const button = (el, name, glyph) => {
      if (french) name = labels[name] || name;
      if (el.title === name) return;
      el.title = name;
      el.setAttribute("aria-label", name);
      el.innerHTML = icon(glyph);
    };
    const reveal = () => {
      clearTimeout(timer);
      player.classList.remove("dp-quiet");
      if (!video.paused)
        timer = setTimeout(() => player.classList.add("dp-quiet"), 1900);
    };
    const playback = () => {
      if (video.ended) button(play, "Replay", "replay");
      else if (video.paused) button(play, "Play", "play");
      else button(play, "Pause", "pause");
      if (!video.paused) player.classList.remove("dp-poster");
      reveal();
    };
    const updateTime = () => {
      if (!Number.isFinite(video.duration) || !video.duration) return;
      seek.disabled = false;
      seek.max = video.duration;
      seek.value = video.currentTime;
      const duration = time(Math.round(video.duration));
      const stamp = video.ended ? duration : time(video.currentTime);
      seek.style.setProperty(
        "--filled",
        (100 * video.currentTime) / video.duration + "%",
      );
      seek.setAttribute(
        "aria-valuetext",
        stamp + (french ? " sur " : " of ") + duration,
      );
      now.textContent = stamp;
      total.textContent = " / " + duration;
      length.textContent = duration;
      length.hidden = false;
    };
    const updateVolume = () => {
      const silent = video.muted || !video.volume;
      button(mute, silent ? "Unmute" : "Mute", silent ? "muted" : "sound");
      volume.value = silent ? 0 : video.volume;
      const percent = Math.round(100 * volume.value) + "%";
      volume.style.setProperty("--filled", percent);
      volume.setAttribute("aria-valuetext", percent);
    };
    const toggleMute = () => {
      video.muted = !video.muted && video.volume > 0;
      if (!video.volume) video.volume = 1;
    };

    // Keep the text above the custom controls. Use the system captions in
    // the native video surface on devices without element fullscreen.
    const paintCue = () => {
      const cues = captions?.track.activeCues;
      cue.textContent =
        enabled && cues ? Array.from(cues, (c) => c.text).join("\n") : "";
      cue.hidden = !cue.textContent;
    };
    const setCaptions = (value) => {
      if (!captions) return;
      enabled = value;
      captions.track.mode = "hidden";
      cc.setAttribute("aria-pressed", String(enabled));
      paintCue();
    };
    cc.hidden = !captions;
    button(cc, "English captions", "captions");
    captions?.track.addEventListener("cuechange", paintCue);
    captions?.addEventListener("error", () => {
      cc.hidden = true;
    });
    const fullscreen = () => {
      if (document.fullscreenElement === player) document.exitFullscreen();
      else if (player.requestFullscreen && document.fullscreenEnabled)
        player.requestFullscreen().catch(() => video.webkitEnterFullscreen?.());
      else video.webkitEnterFullscreen?.();
    };
    full.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen;
    const updateFull = () => {
      if (document.fullscreenElement === player)
        button(full, "Exit fullscreen", "shrink");
      else button(full, "Fullscreen", "expand");
    };

    // Restore the native controls for recoverable loading / playback errors.
    const fallback = () => {
      clearTimeout(timer);
      document.removeEventListener("fullscreenchange", updateFull);
      if (captions) captions.track.mode = enabled ? "showing" : "disabled";
      player.replaceWith(video);
      video.controls = true;
    };
    const toggle = () => {
      if (!video.paused) return video.pause();
      video.play().catch((error) => {
        if (error.name !== "AbortError") fallback();
      });
    };
    play.onclick = toggle;
    mute.onclick = toggleMute;
    full.onclick = fullscreen;
    cc.onclick = () => setCaptions(!enabled);
    seek.oninput = () => {
      video.currentTime = Number(seek.value);
      updateTime();
    };
    volume.oninput = () => {
      video.muted = false;
      video.volume = Number(volume.value);
      updateVolume();
    };
    player.addEventListener("click", (event) => {
      if (event.target !== video) return;
      if (
        event.pointerType === "touch" &&
        player.classList.contains("dp-quiet")
      ) {
        reveal();
        return;
      }
      player.focus({ preventScroll: true });
      toggle();
    });
    player.addEventListener("pointermove", reveal);
    player.addEventListener("focusin", reveal);
    player.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
        return;
      const key = event.key.toLowerCase();
      if (key === "k") toggle();
      else if (key === "m") toggleMute();
      else if (key === "f" && !full.hidden) fullscreen();
      else if (key === "c" && !cc.hidden) setCaptions(!enabled);
      else if (
        event.target !== volume &&
        (key === "arrowleft" || key === "arrowright") &&
        !seek.disabled
      )
        video.currentTime = Math.min(
          video.duration,
          Math.max(0, video.currentTime + (key === "arrowright" ? 5 : -5)),
        );
      else if (key === " " && event.target.tagName !== "BUTTON") toggle();
      else return;
      event.preventDefault();
      reveal();
    });
    video.addEventListener("webkitbeginfullscreen", () => {
      if (captions) captions.track.mode = enabled ? "showing" : "disabled";
    });
    video.addEventListener("webkitendfullscreen", () => setCaptions(enabled));
    for (const event of ["play", "pause", "ended"])
      video.addEventListener(event, playback);
    for (const event of ["durationchange", "timeupdate"])
      video.addEventListener(event, updateTime);
    video.addEventListener("volumechange", updateVolume);
    video.addEventListener("error", fallback, { once: true });
    document.addEventListener("fullscreenchange", updateFull);
    video.before(player);
    player.prepend(video);
    video.controls = false;
    player.tabIndex = -1;
    if ("IntersectionObserver" in window) {
      const nearby = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          video.preload = "metadata";
          nearby.disconnect();
        },
        { rootMargin: "240px" },
      );
      nearby.observe(player);
    }
    setCaptions(enabled);
    updateTime();
    updateFull();
    updateVolume();
    playback();
  }
  document
    .querySelectorAll("#demo .feature video, .watch-page video")
    .forEach(install);
})();
