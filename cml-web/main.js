const contactEmail = "torresdelmall@morenolinch.com";

const interest = document.querySelector("#interes");
const catalog = document.querySelector("#project-catalog");
const projectsMenu = document.querySelector("#menu-actuales");

if (projectsMenu && typeof currentProjects !== "undefined") {
  for (const project of currentProjects) {
    const link = document.createElement("a");
    link.href = project.href;
    link.textContent = project.name;
    projectsMenu.append(link);
  }
}

if (catalog && typeof currentProjects !== "undefined" && typeof createProjectCard === "function") {
  const limit = Number(catalog.dataset.limit || currentProjects.length);
  for (const project of currentProjects.slice(0, limit)) {
    const card = createProjectCard(project);
    card.dataset.reveal = "";
    catalog.append(card);
  }
}

const corporateVideoTrigger = document.querySelector("#corporate-video-open");
const corporateVideoDialog = document.querySelector("#corporate-video-dialog");
const corporateVideoPlayer = corporateVideoDialog?.querySelector("video");
const corporateVideoClose = corporateVideoDialog?.querySelector("[data-video-close]");
if (corporateVideoTrigger && corporateVideoDialog && corporateVideoPlayer) {
  corporateVideoTrigger.addEventListener("click", () => {
    corporateVideoDialog.showModal();
    corporateVideoPlayer.play().catch(() => {
      corporateVideoPlayer.controls = true;
    });
  });

  const stopCorporateVideo = () => {
    corporateVideoPlayer.pause();
    if (corporateVideoPlayer.readyState > 0) corporateVideoPlayer.currentTime = 0;
    if (corporateVideoDialog.open) corporateVideoDialog.close();
  };

  corporateVideoClose?.addEventListener("click", stopCorporateVideo);
  corporateVideoDialog.addEventListener("click", (event) => {
    if (event.target === corporateVideoDialog) stopCorporateVideo();
  });
  corporateVideoDialog.addEventListener("close", () => {
    corporateVideoPlayer.pause();
    if (corporateVideoPlayer.readyState > 0) corporateVideoPlayer.currentTime = 0;
  });
}

if (interest && typeof typologies !== "undefined") {
  for (const typology of typologies) {
    interest.add(new Option(typology.name + " · " + typology.rooms, typology.id));
  }
}

const header = document.querySelector(".header");
const hero = document.querySelector(".hero");

const introTitle = document.querySelector("#proyecto-titulo");
if (introTitle) {
  const words = [...introTitle.querySelectorAll("span")];
  function updateReadingProgress() {
    const height = window.innerHeight;
    const top = introTitle.getBoundingClientRect().top;
    const progress = (height * .85 - top) / (height * .60);
    words.forEach((word, index) => {
      const reveal = Math.max(0, Math.min(1, progress * (words.length + 1) - index));
      word.style.setProperty("--reveal", reveal.toFixed(3));
    });
  }
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  window.addEventListener("pageshow", updateReadingProgress);
  updateReadingProgress();
}

const historyImage = document.querySelector(".history-image");
if (historyImage) {
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const touchPointer = matchMedia("(pointer: coarse)");
  const scene = historyImage.closest(".history-scene");
  const count = document.querySelector("[data-history-count]");
  const total = Number(count.textContent);
  const imageScrollRatio = .2;
  let sceneOffset = 0;
  let renderedScroll = window.scrollY;
  let scrollFrame = 0;
  let previousFrame = 0;

  function updateHistoryImage(now) {
    scrollFrame = 0;
    if (motionPreference.matches) {
      scene.classList.remove("has-history-motion");
      renderedScroll = window.scrollY;
      sceneOffset = previousFrame = 0;
      return;
    }

    const actualScroll = window.scrollY;
    const viewportHeight = window.innerHeight;
    const bounds = scene.getBoundingClientRect();
    const top = bounds.top - sceneOffset;
    const inView = top < viewportHeight && bounds.bottom - sceneOffset > 0;
    const pendingScroll = actualScroll - renderedScroll;
    const elapsed = previousFrame ? now - previousFrame : 16;
    const smoothing = touchPointer.matches ? 25 : 64;
    // Keep the easing inside this section, including on a fast wheel or trackpad gesture.
    const lagLimit = viewportHeight * .25;
    const lag = Math.max(-lagLimit, Math.min(lagLimit, pendingScroll)) * Math.exp(-elapsed / smoothing);
    sceneOffset = inView && Math.abs(pendingScroll) < viewportHeight && Math.abs(lag) > .25 ? lag : 0;
    renderedScroll = actualScroll - sceneOffset;

    // The photo moves at one fifth of the speed of the frame and panel.
    const frameTop = top + sceneOffset;
    const imageHeight = (1 - imageScrollRatio) * viewportHeight + imageScrollRatio * historyImage.offsetHeight;
    scene.style.setProperty("--history-scene-offset", sceneOffset + "px");
    scene.style.setProperty("--history-image-height", imageHeight + "px");
    scene.style.setProperty("--history-image-offset", (imageScrollRatio - 1) * frameTop + "px");
    scene.classList.add("has-history-motion");

    previousFrame = sceneOffset ? now : 0;
    if (sceneOffset) scheduleHistoryImage();
  }

  function scheduleHistoryImage() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHistoryImage);
  }

  window.addEventListener("scroll", scheduleHistoryImage, { passive: true });
  window.addEventListener("resize", scheduleHistoryImage);
  window.addEventListener("pageshow", scheduleHistoryImage);
  motionPreference.addEventListener("change", scheduleHistoryImage);
  scheduleHistoryImage();

  if ("IntersectionObserver" in window && !motionPreference.matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function advanceCount(now) {
        const progress = motionPreference.matches ? 1 : Math.min(1, (now - start) / 420);
        count.textContent = Math.round(total * (1 - (1 - progress) ** 3));
        if (progress < 1) requestAnimationFrame(advanceCount);
      }
      requestAnimationFrame(advanceCount);
    }, { rootMargin: "0px 0px -10% 0px" });
    observer.observe(count);
  }
}

const projectCollage = document.querySelector(".project-collage");
if (projectCollage) {
  const pointerMotion = matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)");
  projectCollage.addEventListener("pointermove", (event) => {
    if (!pointerMotion.matches || event.pointerType !== "mouse") return;
    const { left, width } = projectCollage.getBoundingClientRect();
    const position = (event.clientX - left) / width * 2 - 1;
    const distance = Math.min(70, width * .055);
    projectCollage.style.setProperty("--collage-x", position * distance + "px");
  }, { passive: true });
  projectCollage.addEventListener("pointerleave", () => {
    projectCollage.style.removeProperty("--collage-x");
  });
}

if (hero) {
  function measureHeaderHeight() {
    const wasCompact = header.classList.contains("is-past-hero");
    header.classList.remove("is-past-hero");
    const height = header.offsetHeight;
    if (wasCompact) header.classList.add("is-past-hero");
    return height;
  }

  let headerHeight = measureHeaderHeight();

  function updateHeader() {
    header.classList.toggle("is-past-hero", hero.getBoundingClientRect().bottom <= headerHeight);
  }

  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", () => {
    headerHeight = measureHeaderHeight();
    updateHeader();
  });
  updateHeader();
}

const menu = document.querySelector(".menu");
const nav = document.querySelector("#navegacion");
const projectMenus = [...nav.querySelectorAll(".projects-menu")];
const projectOverviewMenu = nav.querySelector("#menu-proyectos");

for (const link of nav.querySelectorAll(":scope > a:not(.menu-utility-link)")) {
  const arrow = document.createElement("span");
  arrow.className = "menu-row-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "›";
  link.append(arrow);
}
const projectSummary = projectOverviewMenu?.querySelector(":scope > summary");
if (projectSummary) {
  const arrow = document.createElement("span");
  arrow.className = "menu-row-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "›";
  projectSummary.append(arrow);
}

const menuContent = document.createElement("div");
menuContent.className = "menu-drawer-content";

const menuIntro = document.createElement("section");
menuIntro.className = "menu-drawer-intro";
const menuIntroTitle = document.createElement("h2");
menuIntroTitle.textContent = "Construimos desde 2003";
const menuIntroText = document.createElement("p");
menuIntroText.textContent = "Más de dos décadas de experiencia en proyectos residenciales, comerciales y obras públicas en el Perú.";
menuIntro.append(menuIntroTitle, menuIntroText);

const menuGallery = document.createElement("div");
menuGallery.className = "menu-drawer-gallery";
menuGallery.setAttribute("aria-label", "Proyectos destacados");
for (const project of [
  { src: "./assets/home-hero/legend.jpg", alt: "Legend Residencial" },
  { src: "./assets/home-hero/torres-del-mall.jpg", alt: "Torres del Mall" },
  { src: "./assets/home-hero/mam-290.jpg", alt: "MAM 290 California" },
  { src: "./assets/home-hero/infinity.jpg", alt: "Infinity Apartments" },
]) {
  const image = document.createElement("img");
  image.src = project.src;
  image.alt = project.alt;
  image.loading = "lazy";
  image.decoding = "async";
  menuGallery.append(image);
}
menuIntro.append(menuGallery);

const menuInformation = document.createElement("section");
menuInformation.className = "menu-drawer-information";
const menuInformationTitle = document.createElement("h2");
menuInformationTitle.textContent = "Información";
const menuContacts = document.createElement("div");
menuContacts.className = "menu-drawer-contacts";
for (const [href, label] of [
  ["tel:+51987819822", "987 819 822"],
  ["tel:+51977893919", "977 893 919"],
  ["mailto:torresdelmall@morenolinch.com", "torresdelmall@morenolinch.com"],
]) {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = label;
  menuContacts.append(link);
}
menuInformation.append(menuInformationTitle, menuContacts);

const footerSocial = document.querySelector(".interior-footer-social");
if (footerSocial) {
  const menuSocial = document.createElement("div");
  menuSocial.className = "menu-drawer-social";
  menuSocial.setAttribute("aria-label", "Redes sociales de Moreno Linch");
  for (const link of footerSocial.querySelectorAll("a")) {
    menuSocial.append(link.cloneNode(true));
  }
  menuInformation.append(menuSocial);
}

menuContent.append(menuIntro, menuInformation);
nav.append(menuContent);

if (projectOverviewMenu && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  projectOverviewMenu.addEventListener("pointerenter", () => {
    if (menu.getAttribute("aria-expanded") !== "true") projectOverviewMenu.open = true;
  });
  projectOverviewMenu.addEventListener("pointerleave", () => {
    if (menu.getAttribute("aria-expanded") !== "true") projectOverviewMenu.open = false;
  });

  projectOverviewMenu.querySelectorAll("[data-project-scroll]").forEach((link) => {
    link.addEventListener("pointerenter", () => {
      if (menu.getAttribute("aria-expanded") === "true") return;
      const target = document.getElementById(link.dataset.projectScroll);
      if (!target) return;
      target.scrollIntoView({ behavior: motionPreference.matches ? "auto" : "smooth", block: "start" });
    });
  });
}

function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Abrir menú");
  document.body.classList.remove("menu-open");
  for (const dropdown of projectMenus) dropdown.open = false;
}
menu.addEventListener("click", () => {
  if (menu.getAttribute("aria-expanded") === "true") closeMenu();
  else {
    menu.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-label", "Cerrar menú");
    document.body.classList.add("menu-open");
  }
});
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
if (header?.classList.contains("interior-header")) {
  header.querySelector(".header-contact").addEventListener("click", closeMenu);
  header.querySelector(".interior-menu-backdrop")?.addEventListener("click", closeMenu);
}
const desktopNavigation = matchMedia("(min-width: 992px)");

function updateMenuMode() {
  const scrolled = window.scrollY >= 20;
  const compact = scrolled || !desktopNavigation.matches;
  header.classList.toggle("interior-header-scrolled", scrolled);
  if (header.classList.contains("header-menu-compact") === compact) return;

  const focusedElement = document.activeElement;
  header.classList.toggle("header-menu-compact", compact);
  closeMenu();
  if (compact && (nav.contains(focusedElement) || focusedElement === header.querySelector(".header-contact"))) {
    menu.focus({ preventScroll: true });
  } else if (!compact && focusedElement === menu) {
    nav.querySelector("a").focus({ preventScroll: true });
  }
}

desktopNavigation.addEventListener("change", updateMenuMode);
window.addEventListener("scroll", updateMenuMode, { passive: true });
window.addEventListener("pageshow", updateMenuMode);
updateMenuMode();

document.addEventListener("click", (event) => {
  for (const dropdown of projectMenus) {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openDropdown = projectMenus.find((dropdown) => dropdown.open);
  if (openDropdown) {
    openDropdown.open = false;
    openDropdown.querySelector("summary").focus();
  } else if (menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});

if (hero) {
  const slideButtons = [...document.querySelectorAll(".slide-controls button[aria-pressed]")];
  const slides = [...document.querySelectorAll(".hero-image")];
  const heroTitle = document.querySelector("#hero-title");
  const heroTitleLead = heroTitle.querySelector("span");
  const heroTitleEnding = heroTitle.querySelector("em");
  const heroDescription = document.querySelector(".hero-actions p");
  const heroProjectCaption = document.querySelector(".hero-caption span:last-child");
  const playback = document.querySelector(".slide-playback");
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const slideDuration = 5000;
  let currentSlide = 0;
  let slideTimer;
  let playing = false;

  function showSlide(index) {
    if (index === currentSlide) return;
    currentSlide = index;
    const { title, ending, description, caption } = slides[index].dataset;
    heroTitleLead.textContent = title;
    heroTitleEnding.textContent = ending;
    heroDescription.textContent = description;
    heroProjectCaption.textContent = caption;
    if (!motionPreference.matches) {
      for (const element of [heroTitle, heroDescription]) {
        element.animate([{ opacity: .25, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], {
          duration: 650,
          easing: "ease-out",
        });
      }
    }
    slides.forEach((slide, slideIndex) => slide.classList.toggle("active", slideIndex === index));
    slideButtons.forEach((control, controlIndex) => control.setAttribute("aria-pressed", String(controlIndex === index)));
  }

  function syncSlideTimer() {
    clearInterval(slideTimer);
    if (playing && slides.length > 1) {
      slideTimer = setInterval(() => showSlide((currentSlide + 1) % slides.length), slideDuration);
    }
  }

  function setPlayback(enabled) {
    playing = enabled;
    syncSlideTimer();
    playback.textContent = playing ? "Pausar" : "Reanudar";
    playback.setAttribute("aria-label", playing ? "Pausar carrusel" : "Reanudar carrusel");
  }

  function syncMotionPreference() {
    playback.hidden = motionPreference.matches;
    setPlayback(!motionPreference.matches);
  }

  slideButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      showSlide(index);
      syncSlideTimer();
    });
  });
  playback.addEventListener("click", () => setPlayback(!playing));
  motionPreference.addEventListener("change", syncMotionPreference);
  syncMotionPreference();
}

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });
  document.querySelectorAll("[data-reveal]").forEach((element) => {
    element.classList.add("reveal-pending");
    observer.observe(element);
  });
}

const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");
const contactMode = document.querySelector("#contact-mode");
const contactSubmit = document.querySelector("#contact-submit");
const contactSubmitLabel = contactSubmit?.querySelector("[data-contact-submit-label]");
if (contactStatus && contactEmail) {
  if (contactMode) contactMode.textContent = "Abre tu aplicación de correo para revisar y enviar la consulta.";
  if (contactSubmitLabel) contactSubmitLabel.textContent = "Abrir correo";
  else if (contactSubmit) contactSubmit.textContent = "Abrir correo ↗";
}
contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = new FormData(form);
  const name = String(fields.get("nombre") || "").trim();
  if (!name) {
    document.querySelector("#nombre").focus();
    if (contactStatus) contactStatus.textContent = "Escribe tu nombre para preparar la consulta.";
    return;
  }
  const context = form.dataset.mailContext || "Torres del Mall";
  const subject = form.dataset.mailSubject || "Consulta · Torres del Mall";
  const phone = String(fields.get("telefono") || "").trim();
  const interestLabel = interest?.selectedOptions?.[0]?.text || "Consulta general";
  const body = [
    "Consulta para " + context,
    "Nombre: " + name,
    "Correo: " + String(fields.get("correo") || ""),
    ...(phone ? ["Teléfono: " + phone] : []),
    "Interés: " + interestLabel,
    "",
    String(fields.get("mensaje") || "").trim(),
  ].join("\n");
  if (contactEmail) {
    location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (contactStatus) contactStatus.textContent = "Revisa la consulta en tu aplicación de correo.";
    return;
  }
  const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
  const download = document.createElement("a");
  download.href = url;
  download.download = "consulta-torres-del-mall.txt";
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  if (contactStatus) contactStatus.textContent = "Consulta preparada para descargar.";
});
