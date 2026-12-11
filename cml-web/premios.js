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

const festivalVideo = document.querySelector(".awards-festival video");

if (festivalVideo) {
  const playFestivalVideo = () => festivalVideo.play().catch(() => {});

  if ("IntersectionObserver" in window) {
    let wasVisible = false;
    let resumeOnEntry = true;
    const visibleRatio = 0.15;
    const festivalObserver = new IntersectionObserver(([entry]) => {
      const isVisible = entry.intersectionRatio >= visibleRatio;
      if (isVisible === wasVisible) return;
      wasVisible = isVisible;

      if (isVisible) {
        if (resumeOnEntry && !festivalVideo.ended) playFestivalVideo();
      } else {
        resumeOnEntry = !festivalVideo.paused;
        festivalVideo.pause();
      }
    }, { threshold: visibleRatio });

    festivalObserver.observe(festivalVideo);
  } else {
    playFestivalVideo();
  }
}
