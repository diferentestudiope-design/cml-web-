const deliveredSections = [...document.querySelectorAll(".delivered-category")];
const deliveredCategoryFilter = document.querySelector("#delivered-category-filter");
const deliveredSortFilter = document.querySelector("#delivered-sort-filter");
const deliveredSearch = document.querySelector("#delivered-search");
const deliveredResults = document.querySelector("#delivered-results");
const deliveredEmpty = document.querySelector("#delivered-empty");
const deliveredDialog = document.querySelector("#delivered-dialog");
const deliveredDialogImage = document.querySelector("#delivered-dialog-image");

const deliveredCategoryLabels = {
  "edificacion-entregada": "Edificación",
  "comerciales-entregados": "Obras comerciales",
  "publicas-entregadas": "Obras públicas",
};

function normalizeDeliveredText(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}

function createDeliveredPlaceholder(projectName) {
  const placeholder = document.createElement("span");
  placeholder.className = "delivered-project-placeholder";
  placeholder.setAttribute("role", "img");
  placeholder.setAttribute("aria-label", "No hay una fotografía publicada de " + projectName);
  placeholder.innerHTML = `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M8 54h48M12 51V22l20-12 20 12v29M20 28v18m12-18v18m12-18v18M8 22h48M17 54V34h30v20"/>
    </svg>
    <span>Constructora Moreno Linch · Obra entregada</span>`;
  return placeholder;
}

function enhanceDeliveredProject(project, category) {
  const photo = project.querySelector("img");
  const originalInfo = project.querySelector("div");
  const title = originalInfo?.querySelector("h3")?.textContent.trim() || "Proyecto entregado";
  const description = originalInfo?.querySelector("p")?.textContent.trim() || "Ficha descriptiva por actualizar.";
  const categoryLabel = deliveredCategoryLabels[category] || "Obra ejecutada";
  const image = document.createElement("div");
  const body = document.createElement("div");
  const meta = document.createElement("div");
  const categoryTag = document.createElement("span");
  const statusTag = document.createElement("span");
  const heading = document.createElement("h3");
  const summary = document.createElement("p");
  const action = document.createElement("button");

  project.classList.add("delivered-project-card");
  project.dataset.category = category;
  project.dataset.originalIndex = String([...project.parentElement.children].indexOf(project));
  project.dataset.search = normalizeDeliveredText([title, description, categoryLabel].join(" "));
  project.setAttribute("data-interior-reveal", "");

  image.className = "delivered-project-image";
  if (photo) {
    photo.className = "delivered-project-photo";
    photo.alt = photo.alt || (title + " · obra entregada");
    image.append(photo);
  } else {
    image.append(createDeliveredPlaceholder(title));
  }

  meta.className = "delivered-card-meta";
  categoryTag.className = "delivered-card-category";
  categoryTag.textContent = categoryLabel;
  statusTag.className = "delivered-card-status";
  statusTag.textContent = "Obra entregada";
  meta.append(categoryTag, statusTag);

  body.className = "delivered-project-body";
  heading.textContent = title;
  summary.className = "delivered-project-description";
  summary.textContent = description;
  action.className = "pill delivered-project-action";
  action.type = "button";
  action.innerHTML = `Ver obra<span class="interior-pill-icon" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13 13 3M5 3h8v8"/></svg></span>`;
  action.addEventListener("click", () => openDeliveredProject(project, {
    title,
    description,
    categoryLabel,
    photo,
    placeholder: photo ? null : createDeliveredPlaceholder(title),
  }));

  body.append(meta, heading, summary, action);
  project.replaceChildren(image, body);
}

function openDeliveredProject(project, details) {
  deliveredDialogImage.replaceChildren();
  if (details.photo) {
    const enlargedPhoto = details.photo.cloneNode();
    enlargedPhoto.removeAttribute("width");
    enlargedPhoto.removeAttribute("height");
    enlargedPhoto.alt = details.title + " · obra entregada por Constructora Moreno Linch";
    deliveredDialogImage.append(enlargedPhoto);
  } else {
    deliveredDialogImage.append(details.placeholder);
  }

  document.querySelector("#delivered-dialog-category").textContent = details.categoryLabel;
  document.querySelector("#delivered-dialog-title").textContent = details.title;
  document.querySelector("#delivered-dialog-description").textContent = details.description;
  deliveredDialog.showModal();
}

for (const section of deliveredSections) {
  const category = section.id.replace(/-(?:entregada|entregados)$/, "");
  const projects = [...section.querySelectorAll(".delivered-list article")];
  for (const project of projects) enhanceDeliveredProject(project, category);
}

function renderDeliveredProjects() {
  const categoryFilter = deliveredCategoryFilter.value;
  const order = deliveredSortFilter.value;
  const query = normalizeDeliveredText(deliveredSearch.value.trim());
  let visibleCount = 0;

  for (const section of deliveredSections) {
    const sectionCategory = section.id.replace(/-(?:entregada|entregados)$/, "");
    const list = section.querySelector(".delivered-list");
    const cards = [...list.children];
    const orderedCards = [...cards];

    if (order === "az") orderedCards.sort((a, b) => a.querySelector("h3").textContent.localeCompare(b.querySelector("h3").textContent, "es"));
    if (order === "za") orderedCards.sort((a, b) => b.querySelector("h3").textContent.localeCompare(a.querySelector("h3").textContent, "es"));
    if (order === "featured") orderedCards.sort((a, b) => Number(a.dataset.originalIndex) - Number(b.dataset.originalIndex));
    list.replaceChildren(...orderedCards);

    let visibleInSection = 0;
    for (const card of orderedCards) {
      const matchesCategory = categoryFilter === "all" || sectionCategory === categoryFilter;
      const matchesSearch = !query || card.dataset.search.includes(query);
      card.hidden = !(matchesCategory && matchesSearch);
      if (!card.hidden) {
        visibleInSection += 1;
        visibleCount += 1;
      }
    }

    section.hidden = visibleInSection === 0;
  }

  deliveredResults.textContent = visibleCount + (visibleCount === 1 ? " obra entregada" : " obras entregadas");
  deliveredEmpty.hidden = visibleCount > 0;
}

deliveredCategoryFilter.addEventListener("change", renderDeliveredProjects);
deliveredSortFilter.addEventListener("change", renderDeliveredProjects);
deliveredSearch.addEventListener("input", renderDeliveredProjects);
document.querySelector(".delivered-reset").addEventListener("click", () => {
  deliveredCategoryFilter.value = "all";
  deliveredSortFilter.value = "featured";
  deliveredSearch.value = "";
  renderDeliveredProjects();
  deliveredSearch.focus();
});
deliveredDialog.addEventListener("click", (event) => {
  if (event.target === deliveredDialog) deliveredDialog.close();
});
renderDeliveredProjects();
