const projectCatalog = document.querySelector("#projects-listing-grid");
const statusFilter = document.querySelector("#projects-status");
const zoneFilter = document.querySelector("#projects-zone");
const projectSearch = document.querySelector("#projects-search");
const resultsLabel = document.querySelector("#projects-results");
const emptyResults = document.querySelector("#projects-empty");
const clearFilters = document.querySelector(".projects-clear-filters");

const catalogStatusLabels = {
  upcoming: "Próximo lanzamiento",
  available: "En venta",
  sold: "Vendido",
};

const catalogStatusHeadings = {
  available: "En venta",
  upcoming: "Próximos lanzamientos",
  sold: "Vendidos",
};

const catalogZoneLabels = {
  "el-recreo": "El Recreo",
  california: "California",
  mallplaza: "Mallplaza",
  "el-golf": "El Golf",
  "por-anunciar": "Por anunciar",
};

function normalizeCatalogText(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}

function buildResidentialCard(project) {
  const card = document.createElement("a");
  const zone = project.zone || "por-anunciar";
  const zoneLabel = catalogZoneLabels[zone] || "Por anunciar";
  const statusLabel = catalogStatusLabels[project.status] || "Proyecto residencial";
  const id = "proyecto-" + project.id;
  const location = project.location || "Ubicación por anunciar";
  const rooms = project.rooms || (project.status === "upcoming" ? "Tipologías por anunciar" : "Consulta tipologías");
  const area = project.area || (project.status === "upcoming" ? "Área por anunciar" : "Consulta áreas");
  const price = project.price || (project.status === "sold" ? "No disponible" : "Consultar");
  const searchText = normalizeCatalogText([project.name, location, zoneLabel, statusLabel, rooms, area].join(" "));

  card.className = "residential-card";
  card.id = id;
  card.href = project.href;
  card.dataset.status = project.status;
  card.dataset.zone = zone;
  card.dataset.search = searchText;
  card.setAttribute("data-interior-reveal", "");
  card.setAttribute("aria-labelledby", id + "-title");
  card.setAttribute("aria-describedby", [id + "-status", id + "-location", id + "-facts", id + "-price"].join(" "));

  card.innerHTML = `
    <span class="residential-card-image">
      <img src="./assets/${project.image}" alt="" loading="lazy" decoding="async">
      <span class="residential-card-status" id="${id}-status">${statusLabel}</span>
    </span>
    <span class="residential-card-body">
      <strong class="residential-card-title" id="${id}-title">${project.name}</strong>
      <span class="residential-card-location" id="${id}-location">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
        <span>${location}</span>
      </span>
      <span class="residential-card-facts" id="${id}-facts">
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7M2 19v2m20-2v2M2 19v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5ZM6 12V9a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3m2 0V9a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3"/></svg><span>${rooms}</span></span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h12a2 2 0 0 1 2 2v12M3 7v12a2 2 0 0 0 2 2h12M1 7l2-3 2 3m12 12 3 2-3 2"/></svg><span>${area}</span></span>
      </span>
      <span class="residential-card-bottom">
        <span class="residential-card-price" id="${id}-price"><small>${project.price ? "Desde" : "Precio"}</small><strong>${price}</strong></span>
        <span class="residential-card-cta" aria-hidden="true">Ver proyecto<span class="residential-card-arrow"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13 13 3M5 3h8v8"/></svg></span></span>
      </span>
    </span>`;

  return card;
}

function buildCatalogGroup(status, heading, projects) {
  const section = document.createElement("section");
  section.className = "projects-catalog-group";
  section.dataset.status = status;
  section.setAttribute("aria-labelledby", "projects-group-" + status);

  const title = document.createElement("h3");
  title.className = "projects-group-title";
  title.id = "projects-group-" + status;
  title.textContent = heading;

  const grid = document.createElement("div");
  grid.className = "projects-listing-grid";
  grid.append(...projects.map(buildResidentialCard));
  section.append(title, grid);
  return section;
}

const catalogGroups = Object.entries(catalogStatusHeadings).map(([status, heading]) =>
  buildCatalogGroup(status, heading, currentProjects.filter((project) => project.status === status))
);
projectCatalog.replaceChildren(...catalogGroups);

function renderProjectCatalog() {
  const status = statusFilter.value;
  const zone = zoneFilter.value;
  const query = normalizeCatalogText(projectSearch.value.trim());
  let visibleCount = 0;

  for (const group of catalogGroups) {
    let groupCount = 0;
    for (const card of group.querySelectorAll(".residential-card")) {
      const visible = (status === "all" || card.dataset.status === status)
        && (zone === "all" || card.dataset.zone === zone)
        && (!query || card.dataset.search.includes(query));
      card.hidden = !visible;
      if (visible) groupCount += 1;
    }
    group.hidden = groupCount === 0;
    visibleCount += groupCount;
  }

  resultsLabel.textContent = visibleCount + (visibleCount === 1 ? " proyecto" : " proyectos");
  emptyResults.hidden = visibleCount > 0;
  projectCatalog.hidden = visibleCount === 0;
  clearFilters.hidden = visibleCount === 0 || (status === "all" && zone === "all" && !query);
}

function resetProjectFilters() {
  statusFilter.value = "all";
  zoneFilter.value = "all";
  projectSearch.value = "";
  renderProjectCatalog();
}

function revealLinkedProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target?.matches(".residential-card") || !projectCatalog.contains(target)) return;

  if (target.hidden) resetProjectFilters();
  requestAnimationFrame(() => {
    if (location.hash !== "#" + target.id) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  });
}

statusFilter.addEventListener("change", renderProjectCatalog);
zoneFilter.addEventListener("change", renderProjectCatalog);
projectSearch.addEventListener("input", renderProjectCatalog);
for (const reset of document.querySelectorAll("[data-projects-reset]")) {
  reset.addEventListener("click", () => {
    resetProjectFilters();
    projectSearch.focus();
  });
}
window.addEventListener("hashchange", revealLinkedProject);
document.addEventListener("click", (event) => {
  if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const link = event.target.closest("a[href]");
  if (link && link.pathname === location.pathname && link.hash === location.hash) revealLinkedProject();
});
renderProjectCatalog();
revealLinkedProject();
