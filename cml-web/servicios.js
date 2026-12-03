const servicesPage = document.querySelector(".services-page");
const servicesHeader = servicesPage.querySelector(".services-header");
const servicesTopLink = servicesPage.querySelector(".services-to-top");

function updateServicesScrollControls() {
  const scrollTop = window.scrollY;
  servicesHeader.classList.toggle("services-header-scrolled", scrollTop >= 20);
  servicesTopLink.classList.toggle("services-to-top-hidden", scrollTop <= 300);
}

window.addEventListener("scroll", updateServicesScrollControls, { passive: true });
window.addEventListener("pageshow", updateServicesScrollControls);
updateServicesScrollControls();

const servicesReveals = [...servicesPage.querySelectorAll("[data-services-reveal]")];
const reduceServicesMotion = matchMedia("(prefers-reduced-motion: reduce)");
let servicesRevealObserver;
let revealViewportHeight;

function observeServicesReveals() {
  servicesRevealObserver?.disconnect();
  servicesPage.classList.toggle("services-motion", !reduceServicesMotion.matches);
  if (reduceServicesMotion.matches) return;

  revealViewportHeight = window.innerHeight;
  servicesRevealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      // Include sections above the viewport when loading a link with a fragment.
      if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: `0px 0px -${Math.round(revealViewportHeight * .15)}px 0px` });

  for (const element of servicesReveals) {
    if (!element.classList.contains("is-visible")) servicesRevealObserver.observe(element);
  }
}

if ("IntersectionObserver" in window) {
  observeServicesReveals();
  reduceServicesMotion.addEventListener("change", observeServicesReveals);
  window.addEventListener("resize", () => {
    if (!reduceServicesMotion.matches && revealViewportHeight !== window.innerHeight) observeServicesReveals();
  });
}
