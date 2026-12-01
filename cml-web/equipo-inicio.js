const teamCarousel = document.querySelector(".team-carousel");

if (teamCarousel) {
  const cards = [...teamCarousel.querySelectorAll(".team-portrait")];
  const status = teamCarousel.querySelector("[data-team-status]");
  const dots = [...teamCarousel.querySelectorAll("[data-team-goto]")];
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = 1;
  let manualPaused = motionPreference.matches;
  let hovered = false;
  let focused = false;
  let inView = true;
  let timer;

  function render(announce = false) {
    cards.forEach((card, index) => {
      const relativePosition = (index - activeIndex + cards.length) % cards.length;
      const position = relativePosition === 0 ? "center" : relativePosition === 1 ? "right" : "left";
      card.dataset.position = position;
      card.classList.toggle("is-active", position === "center");
    });
    dots.forEach((dot, index) => {
      const active = index === activeIndex;
      dot.classList.toggle("is-active", active);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    if (announce) status.textContent = `Retrato referencial ${activeIndex + 1} de ${cards.length}`;
  }

  function syncTimer() {
    clearInterval(timer);
    if (!manualPaused && !motionPreference.matches && inView && !hovered && !focused && !document.hidden) {
      timer = setInterval(() => move(1), 3200);
    }
  }

  function move(direction, announce = false) {
    activeIndex = (activeIndex + direction + cards.length) % cards.length;
    render(announce);
  }

  function setPaused(paused) {
    manualPaused = paused;
    status.textContent = paused ? "Carrusel pausado. Presiona la barra espaciadora para reanudar." : "Carrusel reanudado.";
    syncTimer();
  }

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
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      manualPaused = true;
      move(event.key === "ArrowLeft" ? -1 : 1, true);
      syncTimer();
      return;
    }
    if (event.key === " ") {
      event.preventDefault();
      setPaused(!manualPaused);
    }
  });
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      manualPaused = true;
      activeIndex = Number(dot.dataset.teamGoto);
      render(true);
      syncTimer();
    });
  });
  document.addEventListener("visibilitychange", syncTimer);
  motionPreference.addEventListener("change", () => {
    manualPaused = motionPreference.matches;
    syncTimer();
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncTimer();
    }, { threshold: 0.15 });
    observer.observe(teamCarousel);
  }

  render();
  syncTimer();
}
