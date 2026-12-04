(() => {
  const carousel = document.querySelector("[data-career-slider]");
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll("[data-career-slide]")];
  const controls = carousel.querySelector("[data-career-controls]");
  if (slides.length < 2 || !controls) return;

  const pauseButton = controls.querySelector("[data-career-pause]");
  const status = carousel.querySelector("[data-career-status]");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const canAutoplay = pauseButton && "IntersectionObserver" in window;
  let activeIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));
  let autoplayTimer;
  let isVisible = false;
  let isHovered = false;
  let isPaused = false;
  let swipeStart;

  function renderSlides(leavingIndex = -1) {
    slides.forEach((slide, index) => {
      const isActive = index === activeIndex;
      slide.classList.toggle("is-active", isActive);
      slide.classList.toggle("is-leaving", index === leavingIndex);
      slide.inert = !isActive;
      if (isActive) slide.removeAttribute("aria-hidden");
      else slide.setAttribute("aria-hidden", "true");
    });
  }

  function moveSlide(direction, announce = true) {
    const leavingIndex = activeIndex;
    activeIndex = (activeIndex + direction + slides.length) % slides.length;
    carousel.dataset.direction = direction > 0 ? "next" : "previous";
    renderSlides(leavingIndex);
    if (status) status.textContent = announce ? `Diapositiva ${activeIndex + 1} de ${slides.length}.` : "";
    scheduleAutoplay();
  }

  function scheduleAutoplay() {
    clearTimeout(autoplayTimer);
    if (
      !canAutoplay || !isVisible || isHovered || isPaused ||
      reducedMotion.matches || document.hidden || carousel.contains(document.activeElement)
    ) return;

    autoplayTimer = setTimeout(() => moveSlide(1, false), 4250);
  }

  for (const button of controls.querySelectorAll("[data-career-step]")) {
    button.addEventListener("click", () => moveSlide(Number(button.dataset.careerStep)));
  }

  carousel.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    moveSlide(event.key === "ArrowRight" ? 1 : -1);
  });

  carousel.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || controls.contains(event.target)) return;
    swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    clearTimeout(autoplayTimer);
  });
  carousel.addEventListener("pointerup", (event) => {
    if (swipeStart?.id !== event.pointerId) return;
    const horizontal = event.clientX - swipeStart.x;
    const vertical = event.clientY - swipeStart.y;
    swipeStart = undefined;
    if (Math.abs(horizontal) > 45 && Math.abs(horizontal) > Math.abs(vertical) * 1.3) {
      moveSlide(horizontal < 0 ? 1 : -1);
    } else {
      scheduleAutoplay();
    }
  });
  carousel.addEventListener("pointercancel", () => {
    swipeStart = undefined;
    scheduleAutoplay();
  });

  if (canAutoplay) {
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.intersectionRatio >= 0.25;
      scheduleAutoplay();
    }, { threshold: 0.25 });
    observer.observe(carousel);

    function updatePauseButton() {
      pauseButton.hidden = reducedMotion.matches;
      pauseButton.setAttribute("aria-pressed", String(isPaused));
      scheduleAutoplay();
    }

    pauseButton.addEventListener("click", () => {
      isPaused = !isPaused;
      updatePauseButton();
    });
    carousel.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      isHovered = true;
      scheduleAutoplay();
    });
    carousel.addEventListener("pointerleave", () => {
      isHovered = false;
      scheduleAutoplay();
    });
    carousel.addEventListener("focusin", scheduleAutoplay);
    carousel.addEventListener("focusout", () => queueMicrotask(scheduleAutoplay));
    document.addEventListener("visibilitychange", scheduleAutoplay);
    reducedMotion.addEventListener("change", updatePauseButton);
    updatePauseButton();
  }

  renderSlides();
  controls.hidden = false;
})();
