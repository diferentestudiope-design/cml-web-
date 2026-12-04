const contactEmail = "torresdelmall@morenolinch.com";

const interest = document.querySelector("#interes");
const catalog = document.querySelector("#project-catalog");
if (catalog && typeof currentProjects !== "undefined" && typeof createProjectCard === "function") {
  const limit = Number(catalog.dataset.limit || currentProjects.length);
  for (const project of currentProjects.slice(0, limit)) {
    const card = createProjectCard(project);
    card.dataset.reveal = "";
    catalog.append(card);
  }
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
const menuClose = nav.querySelector(".site-menu-close");
const menuBackdrop = header.querySelector(".site-menu-backdrop");
const menuBackground = [
  ...document.querySelectorAll("body > :is(main, footer, .skip, .interior-to-top)"),
  ...header.querySelectorAll(":scope > :is(.brand, .header-contact, .interior-header-phone)"),
];
let blockedMenuBackground = [];
const currentMenuProjects = nav.querySelector(".site-current-projects");
const deliveredMenu = document.querySelector("#menu-entregados");
const deliveredMenuLinks = deliveredMenu.querySelector(".site-project-links");
let loadingDeliveredMenu = false;

if (currentMenuProjects && typeof currentProjects !== "undefined") {
  const projectGroups = [
    { status: "available", label: "En venta" },
    { status: "upcoming", label: "Próximos lanzamientos" },
    { status: "sold", label: "Vendidos" },
  ];

  for (const groupData of projectGroups) {
    const projects = currentProjects.filter((project) => project.status === groupData.status);
    if (!projects.length) continue;

    const group = document.createElement("section");
    group.className = "site-project-group";
    const heading = document.createElement("h3");
    heading.className = "site-project-group-title";
    heading.textContent = groupData.label;
    group.append(heading);

    for (const project of projects) {
      const link = document.createElement("a");
      link.className = "site-project-item";
      link.href = "./proyectos-actuales.html#proyecto-" + project.id;

      const image = document.createElement("img");
      image.src = "./assets/" + project.image;
      image.alt = "";
      image.width = 44;
      image.height = 44;
      image.loading = "lazy";
      image.decoding = "async";

      const name = document.createElement("span");
      name.textContent = project.name;
      link.append(image, name);
      group.append(link);
    }

    currentMenuProjects.append(group);
  }
}

async function loadDeliveredMenu() {
  if (!deliveredMenu.open || loadingDeliveredMenu || deliveredMenuLinks.querySelector(".delivered-menu-group")) return;
  loadingDeliveredMenu = true;
  try {
    let catalogPage = document;
    if (!document.querySelector(".delivered-category")) {
      const response = await fetch("./proyectos-entregados.html");
      if (!response.ok) return;
      catalogPage = new DOMParser().parseFromString(await response.text(), "text/html");
    }

    for (const categoryLink of deliveredMenuLinks.querySelectorAll(":scope > a[href*='#']")) {
      const category = catalogPage.getElementById(categoryLink.hash.slice(1));
      if (!category) continue;
      const group = document.createElement("details");
      group.className = "delivered-menu-group";
      group.name = "delivered-menu-category";
      const summary = document.createElement("summary");
      summary.textContent = categoryLink.textContent;
      const links = document.createElement("div");
      links.className = "delivered-menu-links";
      for (const project of category.querySelectorAll(".delivered-list article")) {
        const link = document.createElement("a");
        link.href = "./proyectos-entregados.html#" + project.id;
        link.textContent = project.querySelector("h3").textContent;
        links.append(link);
      }
      group.append(summary, links);
      categoryLink.replaceWith(group);
    }
  } catch {
    // The category links still work when the catalog cannot be fetched.
  } finally {
    loadingDeliveredMenu = false;
  }
}
deliveredMenu.addEventListener("toggle", loadDeliveredMenu);

function drawerIsOpen() {
  return menu.getAttribute("aria-expanded") === "true";
}

function closeMenu(restoreFocus = false) {
  const wasOpen = drawerIsOpen();
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Abrir menú");
  document.body.classList.remove("menu-open");
  for (const element of blockedMenuBackground) element.inert = false;
  blockedMenuBackground = [];
  for (const dropdown of nav.querySelectorAll("details[open]")) dropdown.open = false;
  if (wasOpen && restoreFocus) menu.focus({ preventScroll: true });
}

function openMenu() {
  menu.setAttribute("aria-expanded", "true");
  menu.setAttribute("aria-label", "Cerrar menú");
  document.body.classList.add("menu-open");
  blockedMenuBackground = menuBackground.filter((element) => !element.inert);
  for (const element of blockedMenuBackground) element.inert = true;
  nav.scrollTop = 0;
  requestAnimationFrame(() => {
    if (drawerIsOpen()) menuClose.focus({ preventScroll: true });
  });
}

function updateMenuLayout() {
  const layout = getComputedStyle(menu).display === "none" ? "desktop" : "drawer";
  if (nav.dataset.layout === layout) return;
  closeMenu();
  nav.dataset.layout = layout;
}
menu.addEventListener("click", () => {
  if (drawerIsOpen()) closeMenu(true);
  else openMenu();
});
menuClose.addEventListener("click", () => closeMenu(true));
menuBackdrop.addEventListener("click", () => closeMenu(true));
nav.addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  if (drawerIsOpen()) closeMenu(true);
  else closeMenu();
});
updateMenuLayout();
window.addEventListener("resize", updateMenuLayout);
if ("ResizeObserver" in window) new ResizeObserver(updateMenuLayout).observe(menu);

document.addEventListener("click", (event) => {
  for (const dropdown of projectMenus) {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Tab" && drawerIsOpen()) {
    const links = Array.from(nav.querySelectorAll("button, a[href], summary"))
      .filter((element) => element.offsetWidth > 0 && getComputedStyle(element).visibility === "visible");
    const first = links[0];
    const last = links.at(-1);
    if (!nav.contains(document.activeElement) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      first?.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    }
  }
  if (event.key !== "Escape") return;
  const openCategory = deliveredMenu.open && deliveredMenu.querySelector(".delivered-menu-group[open]");
  const openDropdown = openCategory || projectMenus.find((dropdown) => dropdown.open);
  if (openDropdown) {
    event.preventDefault();
    openDropdown.open = false;
    openDropdown.querySelector("summary").focus();
  } else if (drawerIsOpen()) {
    event.preventDefault();
    closeMenu(true);
  }
});

if (hero) {
  const slideButtons = [...document.querySelectorAll(".slide-controls button[aria-pressed]")];
  const slides = [...document.querySelectorAll(".hero-image")];
  const heroTitle = document.querySelector("#hero-title");
  const heroTitleLead = heroTitle.querySelector("span");
  const heroTitleEnding = heroTitle.querySelector("em");
  const heroDescription = document.querySelector(".hero-actions p");
  const playback = document.querySelector(".slide-playback");
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  let currentSlide = 0;
  let slideTimer;
  let playing = false;
  let hovered = false;

  function showSlide(index) {
    if (index === currentSlide) return;
    currentSlide = index;
    const { title, ending, description } = slides[index].dataset;
    heroTitleLead.textContent = title;
    heroTitleEnding.textContent = ending;
    heroDescription.textContent = description;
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
    if (playing && !hovered) {
      slideTimer = setInterval(() => showSlide((currentSlide + 1) % slides.length), 6000);
    }
  }

  function setPlayback(enabled) {
    playing = enabled;
    syncSlideTimer();
    playback.textContent = playing ? "Ⅱ" : "▶";
    playback.setAttribute("aria-label", playing ? "Pausar carrusel" : "Reproducir carrusel");
  }

  function syncMotionPreference() {
    playback.hidden = motionPreference.matches;
    setPlayback(!motionPreference.matches);
  }

  slideButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      setPlayback(false);
      showSlide(index);
    });
  });
  playback.addEventListener("click", () => setPlayback(!playing));
  for (const eventName of ["pointerenter", "pointerleave"]) {
    hero.addEventListener(eventName, (event) => {
      if (event.pointerType !== "mouse") return;
      hovered = eventName === "pointerenter";
      syncSlideTimer();
    });
  }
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
