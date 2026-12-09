(() => {
  window.matchMedia("(min-width: 1200px)").addEventListener("change", (event) => {
    if (event.matches) document.querySelector('.interior-header .menu[aria-expanded="true"]')?.click();
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) return;

  const pendingClass = "about-cml-reveal-pending";
  const visibleClass = "about-cml-reveal-visible";
  const revealItems = document.querySelectorAll(
    ".about-cml-reveal:not([data-reveal]):not([data-interior-reveal])"
  );
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      // A link to a section can open below blocks that never entered the viewport.
      if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue;

      entry.target.classList.add(visibleClass);
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -32px" });

  for (const element of revealItems) {
    element.classList.add(pendingClass);
    observer.observe(element);
  }
})();
