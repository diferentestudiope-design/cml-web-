const teamCarousel = document.querySelector(".team-carousel");

if (teamCarousel) {
  const cards = [...teamCarousel.querySelectorAll(".team-portrait")];
  const stage = teamCarousel.querySelector(".team-carousel-stage");
  const status = teamCarousel.querySelector("[data-team-status]");
  const dots = [...teamCarousel.querySelectorAll("[data-team-goto]")];
  const playback = teamCarousel.querySelector("[data-about-team-playback]");
  const reduceMotion = playback && window.matchMedia("(prefers-reduced-motion: reduce)");
  const compactPortraits = playback && window.matchMedia("(max-width: 600px)");
  let activeIndex = Math.max(0, cards.findIndex((card) => card.classList.contains("is-active")));
  let manualPaused = reduceMotion?.matches ?? false;
  let hovered = false;
  let focused = false;
  let resumeWithFocus = false;
  let inView = true;
  let swipeStart;
  let timer;

  function syncPortraitFocus() {
    if (!compactPortraits) return;
    cards.forEach((card, index) => {
      const hidden = compactPortraits.matches && index !== activeIndex;
      if (hidden && card.contains(document.activeElement)) {
        teamCarousel.focus({ preventScroll: true });
      }
      card.inert = hidden;
      card.tabIndex = hidden ? -1 : 0;
      if (hidden) card.setAttribute("aria-hidden", "true");
      else card.removeAttribute("aria-hidden");
    });
  }

  function render(announce = false) {
    cards.forEach((card, index) => {
      const relativePosition = (index - activeIndex + cards.length) % cards.length;
      const position = relativePosition === 0 ? "center" : relativePosition === 1 ? "right" : "left";
      if (playback) {
        const previous = card.dataset.position;
        const crossesStage = previous && previous !== position && previous !== "center" && position !== "center";
        card.classList.toggle("is-about-wrapping", Boolean(crossesStage));
      }
      card.dataset.position = position;
      card.classList.toggle("is-active", position === "center");
    });
    dots.forEach((dot, index) => {
      const active = index === activeIndex;
      dot.classList.toggle("is-active", active);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    syncPortraitFocus();
    if (announce) status.textContent = cards[activeIndex].getAttribute("aria-label");
  }

  function syncTimer() {
    clearTimeout(timer);
    if (playback) {
      const action = manualPaused ? "Reanudar" : "Pausar";
      const label = `${action} carrusel de retratos`;
      if (playback.getAttribute("aria-label") !== label) {
        playback.textContent = action;
        playback.setAttribute("aria-label", label);
      }
    }
    if (!manualPaused && !hovered && !swipeStart && inView && (!focused || resumeWithFocus) && !document.hidden) {
      timer = setTimeout(() => {
        move(1);
        syncTimer();
      }, 3200);
    }
  }

  function move(direction, announce = false) {
    activeIndex = (activeIndex + direction + cards.length) % cards.length;
    render(announce);
  }

  function setPaused(paused) {
    manualPaused = paused;
    resumeWithFocus = Boolean(playback && !paused && focused);
    if (paused) {
      status.textContent = playback ? "Carrusel pausado." : "Carrusel pausado. Presiona la barra espaciadora para reanudar.";
    } else {
      status.textContent = "Carrusel reanudado.";
    }
    syncTimer();
  }

  stage?.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = true;
    syncTimer();
  });
  stage?.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = false;
    syncTimer();
  });
  teamCarousel.addEventListener("focusin", () => {
    focused = true;
    resumeWithFocus = false;
    syncTimer();
  });
  teamCarousel.addEventListener("focusout", (event) => {
    if (teamCarousel.contains(event.relatedTarget)) return;
    focused = false;
    resumeWithFocus = false;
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
      if (playback && event.target.closest("button, a, input, select, textarea, [contenteditable]")) return;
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

  if (playback) {
    playback.addEventListener("click", () => setPaused(!manualPaused));
    reduceMotion.addEventListener("change", (event) => {
      if (event.matches) setPaused(true);
    });
    compactPortraits.addEventListener("change", syncPortraitFocus);

    stage?.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
      syncTimer();
    }, { passive: true });
    stage?.addEventListener("pointerup", (event) => {
      if (swipeStart?.id !== event.pointerId) return;
      const distanceX = event.clientX - swipeStart.x;
      const distanceY = event.clientY - swipeStart.y;
      swipeStart = undefined;
      if (Math.abs(distanceX) >= 42 && Math.abs(distanceX) > Math.abs(distanceY) * 1.3) {
        manualPaused = true;
        move(distanceX < 0 ? 1 : -1, true);
      }
      syncTimer();
    }, { passive: true });
    stage?.addEventListener("pointercancel", (event) => {
      if (swipeStart?.id !== event.pointerId) return;
      swipeStart = undefined;
      syncTimer();
    }, { passive: true });
  }

  document.addEventListener("visibilitychange", syncTimer);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncTimer();
    }, { threshold: 0.15 });
    observer.observe(teamCarousel);
  }

  render();
  syncTimer();
  if (playback) playback.hidden = false;
}
