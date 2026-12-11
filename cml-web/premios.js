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


const laqVideo = document.querySelector(".awards-festival--laq video");
const muteButton = document.querySelector("[data-video-mute]");
const volumeSlider = document.querySelector("[data-video-volume]");
if (laqVideo && muteButton && volumeSlider) {
  const volumeWave = muteButton.querySelector("[data-volume-wave]");
  const volumeMuted = muteButton.querySelector("[data-volume-muted]");
  function syncVolumeControl() {
    const isMuted = laqVideo.muted || laqVideo.volume === 0;
    muteButton.setAttribute("aria-pressed", String(isMuted));
    muteButton.setAttribute("aria-label", isMuted ? "Activar sonido" : "Silenciar video");
    if (volumeWave) volumeWave.hidden = isMuted;
    if (volumeMuted) volumeMuted.hidden = !isMuted;
  }
  laqVideo.volume = Number(volumeSlider.value);
  syncVolumeControl();
  muteButton.addEventListener("click", () => {
    laqVideo.muted = !laqVideo.muted;
    if (!laqVideo.muted && laqVideo.volume === 0) {
      laqVideo.volume = Number(volumeSlider.value) || 0.8;
      volumeSlider.value = String(laqVideo.volume);
    }
    syncVolumeControl();
  });
  volumeSlider.addEventListener("input", () => {
    laqVideo.volume = Number(volumeSlider.value);
    laqVideo.muted = laqVideo.volume === 0;
    syncVolumeControl();
  });
}

document.querySelectorAll(".awards-festival video").forEach((video) => {
  const playVideo = () => video.play().catch(() => {});

  if ("IntersectionObserver" in window) {
    let wasVisible = false;
    let resumeOnEntry = true;
    const visibleRatio = 0.15;
    const videoObserver = new IntersectionObserver(([entry]) => {
      const isVisible = entry.intersectionRatio >= visibleRatio;
      if (isVisible === wasVisible) return;
      wasVisible = isVisible;

      if (isVisible) {
        if (resumeOnEntry && !video.ended) playVideo();
      } else {
        resumeOnEntry = !video.paused;
        video.pause();
      }
    }, { threshold: visibleRatio });

    videoObserver.observe(video);
  } else if (!video.hasAttribute("autoplay")) {
    playVideo();
  }
});
