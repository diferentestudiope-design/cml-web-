const teamCarousel = document.querySelector(".team-carousel");

if (teamCarousel) {
  const cards = [...teamCarousel.querySelectorAll(".team-portrait")];
  const previous = teamCarousel.querySelector("[data-team-previous]");
  const next = teamCarousel.querySelector("[data-team-next]");
  const playback = teamCarousel.querySelector("[data-team-playback]");
  const status = teamCarousel.querySelector("[data-team-status]");
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = 1;
  let manualPaused = motionPreference.matches;
  let hovered = false;
  let focused = false;
  let inView = true;
  let timer;

  function render() {
    cards.forEach((card, index) => {
      const relativePosition = (index - activeIndex + cards.length) % cards.length;
      const position = relativePosition === 0 ? "center" : relativePosition === 1 ? "right" : "left";
      card.dataset.position = position;
      card.classList.toggle("is-active", position === "center");
    });
    status.textContent = `Retrato referencial ${activeIndex + 1} de ${cards.length}`;
  }

  function syncTimer() {
    clearInterval(timer);
    if (!manualPaused && !motionPreference.matches && inView && !hovered && !focused && !document.hidden) {
      timer = setInterval(() => move(1), 5200);
    }
  }

  function move(direction) {
    activeIndex = (activeIndex + direction + cards.length) % cards.length;
    render();
  }

  function setPaused(paused) {
    manualPaused = paused;
    playback.setAttribute("aria-pressed", String(paused));
    playback.setAttribute("aria-label", paused ? "Reanudar carrusel" : "Pausar carrusel");
    playback.firstElementChild.textContent = paused ? "▶" : "Ⅱ";
    syncTimer();
  }

  previous.addEventListener("click", () => {
    setPaused(true);
    move(-1);
  });
  next.addEventListener("click", () => {
    setPaused(true);
    move(1);
  });
  playback.addEventListener("click", () => setPaused(!manualPaused));

  teamCarousel.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = true;
    syncTimer();
  });
  teamCarousel.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = false;
    syncTimer();
  });
  teamCarousel.addEventListener("focusin", () => {
    focused = true;
    syncTimer();
  });
  teamCarousel.addEventListener("focusout", (event) => {
    if (teamCarousel.contains(event.relatedTarget)) return;
    focused = false;
    syncTimer();
  });
  teamCarousel.addEventListener("keydown", (event) => {
    if (event.target.closest("button")) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      setPaused(true);
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  document.addEventListener("visibilitychange", syncTimer);
  motionPreference.addEventListener("change", () => {
    if (motionPreference.matches) setPaused(true);
    playback.hidden = motionPreference.matches;
    syncTimer();
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncTimer();
    }, { threshold: 0.15 });
    observer.observe(teamCarousel);
  }

  playback.hidden = motionPreference.matches;
  render();
  setPaused(manualPaused);
}
