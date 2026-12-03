const interiorPage = document.querySelector(".interior-page");
const interiorHeader = interiorPage.querySelector(".interior-header");
const interiorTopLink = interiorPage.querySelector(".interior-to-top");

function updateInteriorScrollControls() {
  const scrollTop = window.scrollY;
  interiorHeader.classList.toggle("interior-header-scrolled", scrollTop >= 20);
  interiorTopLink.classList.toggle("interior-to-top-hidden", scrollTop <= 300);
}

window.addEventListener("scroll", updateInteriorScrollControls, { passive: true });
window.addEventListener("pageshow", updateInteriorScrollControls);
updateInteriorScrollControls();

const interiorReveals = [...interiorPage.querySelectorAll("[data-interior-reveal]")];
const reduceInteriorMotion = matchMedia("(prefers-reduced-motion: reduce)");
let interiorRevealObserver;
let revealViewportHeight;

function observeInteriorReveals() {
  interiorRevealObserver?.disconnect();
  interiorPage.classList.toggle("interior-motion", !reduceInteriorMotion.matches);
  if (reduceInteriorMotion.matches) return;

  revealViewportHeight = window.innerHeight;
  interiorRevealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      // Include sections above the viewport when loading a link with a fragment.
      if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: `0px 0px -${Math.round(revealViewportHeight * .15)}px 0px` });

  for (const element of interiorReveals) {
    if (!element.classList.contains("is-visible")) interiorRevealObserver.observe(element);
  }
}

if ("IntersectionObserver" in window) {
  observeInteriorReveals();
  reduceInteriorMotion.addEventListener("change", observeInteriorReveals);
  window.addEventListener("resize", () => {
    if (!reduceInteriorMotion.matches && revealViewportHeight !== window.innerHeight) observeInteriorReveals();
  });
}
