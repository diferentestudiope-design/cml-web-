const awardsCount = document.querySelector("[data-awards-count]");
const awardsRows = document.querySelectorAll(".awards-timeline-row");

awardsRows.forEach((row, index) => {
  row.style.setProperty("--awards-row-delay", `${Math.min(index * 65, 585)}ms`);
});

if (awardsCount) {
  const total = Number(awardsCount.dataset.awardsCount);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function countUp() {
    if (reduceMotion.matches) {
      awardsCount.textContent = String(total);
      return;
    }

    const duration = 850;
    const startedAt = performance.now();

    function animate(now) {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - (1 - progress) ** 3;
      awardsCount.textContent = String(Math.round(total * eased));
      if (progress < 1) requestAnimationFrame(animate);
    }

    awardsCount.textContent = "0";
    requestAnimationFrame(animate);
  }

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      countUp();
    }, { threshold: 0.55, rootMargin: "0px 0px -8% 0px" });

    observer.observe(awardsCount);
  } else {
    countUp();
  }
}


document.querySelectorAll(".awards-video-controls").forEach((controls) => {
  const section = controls.closest(".awards-festival");
  const video = section?.querySelector("video");
  const playButton = controls.querySelector("[data-video-toggle]");
  const pauseIcon = playButton?.querySelector("[data-video-pause]");
  const playIcon = playButton?.querySelector("[data-video-play]");
  const muteButton = controls.querySelector("[data-video-mute]");
  const volumeSlider = controls.querySelector("[data-video-volume]");
  if (!video || !playButton || !muteButton || !volumeSlider) return;

  let manuallyPaused = false;
  const volumeWave = muteButton.querySelector("[data-volume-wave]");
  const volumeMuted = muteButton.querySelector("[data-volume-muted]");

  function syncPlaybackControl() {
    const isPlaying = !video.paused && !video.ended;
    playButton.setAttribute("aria-pressed", String(isPlaying));
    playButton.setAttribute("aria-label", isPlaying ? "Pausar video" : "Reproducir video");
    if (pauseIcon) pauseIcon.hidden = !isPlaying;
    if (playIcon) playIcon.hidden = isPlaying;
  }

  function syncVolumeControl() {
    const isMuted = video.muted || video.volume === 0;
    muteButton.setAttribute("aria-pressed", String(isMuted));
    muteButton.setAttribute("aria-label", isMuted ? "Activar sonido" : "Silenciar video");
    if (volumeWave) volumeWave.hidden = isMuted;
    if (volumeMuted) volumeMuted.hidden = !isMuted;
  }

  function playVideo() {
    if (manuallyPaused || video.ended) return;
    video.play().catch(() => {});
  }

  video.volume = Number(volumeSlider.value);
  syncPlaybackControl();
  syncVolumeControl();

  playButton.addEventListener("click", () => {
    if (!video.paused && !video.ended) {
      manuallyPaused = true;
      video.pause();
    } else {
      manuallyPaused = false;
      video.play().catch(() => {});
    }
  });

  video.addEventListener("play", syncPlaybackControl);
  video.addEventListener("pause", syncPlaybackControl);
  video.addEventListener("ended", syncPlaybackControl);

  muteButton.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted && video.volume === 0) {
      video.volume = Number(volumeSlider.value) || 0.8;
      volumeSlider.value = String(video.volume);
    }
    syncVolumeControl();
  });

  volumeSlider.addEventListener("input", () => {
    video.volume = Number(volumeSlider.value);
    video.muted = video.volume === 0;
    syncVolumeControl();
  });

  if ("IntersectionObserver" in window) {
    let wasVisible = false;
    const observer = new IntersectionObserver(([entry]) => {
      const isVisible = entry.intersectionRatio >= 0.15;
      if (isVisible === wasVisible) return;
      wasVisible = isVisible;
      if (isVisible) playVideo();
      else video.pause();
    }, { threshold: 0.15 });
    observer.observe(video);
  } else {
    playVideo();
  }
});
