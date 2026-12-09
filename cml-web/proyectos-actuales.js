const projectCatalog = document.querySelector("#projects-listing-grid");
const statusFilter = document.querySelector("#projects-status");
const zoneFilter = document.querySelector("#projects-zone");
const projectSearch = document.querySelector("#projects-search");
const resultsLabel = document.querySelector("#projects-results");
const emptyResults = document.querySelector("#projects-empty");

const catalogStatusLabels = {
  upcoming: "Próximo lanzamiento",
  available: "En venta",
  sold: "Vendido",
  delivered: "Entregado",
};

const catalogZoneLabels = {
  "el-recreo": "El Recreo",
  california: "California",
  mallplaza: "Mallplaza",
  "el-golf": "El Golf",
  "por-anunciar": "Por anunciar",
  trujillo: "Trujillo",
};

const featuredDeliveredProjects = [
  {
    id: "condominio-bicentenario",
    name: "Condominio Bicentenario",
    status: "delivered",
    zone: "trujillo",
    location: "Trujillo",
    image: "entregados/condominio-bicentenario.jpg",
    href: "./proyectos-entregados.html#condominio-bicentenario",
    facts: ["250 departamentos", "4 torres de 14 pisos"],
  },
  {
    id: "residencial-comp-475",
    name: "Residencial COMP 475",
    status: "delivered",
    zone: "trujillo",
    location: "Trujillo",
    image: "entregados/residencial-comp.jpg",
    href: "./proyectos-entregados.html#residencial-comp-475",
    facts: ["44 departamentos", "Certificación EDGE"],
  },
];

function normalizeCatalogText(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}

function buildResidentialCard(project) {
  const card = document.createElement("a");
  const zone = project.zone || "por-anunciar";
  const zoneLabel = catalogZoneLabels[zone] || "Por anunciar";
  const statusLabel = catalogStatusLabels[project.status] || "Proyecto residencial";
  const id = "residential-" + project.id;
  const location = project.location || "Ubicación por anunciar";
  const rooms = project.rooms || (project.status === "upcoming" ? "Tipologías por anunciar" : "Consulta tipologías");
  const area = project.area || (project.status === "upcoming" ? "Área por anunciar" : "Consulta áreas");
  const price = project.price || (project.status === "sold" ? "No disponible" : "Consultar");
  const hasPriceSection = project.status !== "delivered";
  const facts = project.facts || [rooms, area];
  const searchText = normalizeCatalogText([project.name, location, zoneLabel, statusLabel, ...facts].join(" "));
  const descriptions = [id + "-status", id + "-location", id + "-facts"];
  if (hasPriceSection) descriptions.push(id + "-price");

  card.className = "residential-card";
  card.href = project.href;
  card.dataset.status = project.status;
  card.dataset.zone = zone;
  card.dataset.search = searchText;
  card.setAttribute("data-interior-reveal", "");
  card.setAttribute("aria-labelledby", id + "-title");
  card.setAttribute("aria-describedby", descriptions.join(" "));

  card.innerHTML = `
    <span class="residential-card-image">
      <img src="./assets/${project.image}" alt="${project.name} · imagen referencial" loading="lazy" decoding="async">
    </span>
    <span class="residential-card-body">
      <span class="residential-card-status" id="${id}-status">${statusLabel}</span>
      <strong class="residential-card-title" id="${id}-title">${project.name}</strong>
      <span class="residential-card-location" id="${id}-location">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
        <span>${location}</span>
      </span>
      <span class="residential-card-facts" id="${id}-facts">
        ${project.facts ? facts.map((fact) => `<span>${fact}</span>`).join("") : `
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7M2 19v2m20-2v2M2 19v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5ZM6 12V9a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3m2 0V9a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3"/></svg><span>${rooms}</span></span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h12a2 2 0 0 1 2 2v12M3 7v12a2 2 0 0 0 2 2h12M1 7l2-3 2 3m12 12 3 2-3 2"/></svg><span>${area}</span></span>
        `}
      </span>
      ${hasPriceSection ? `<span class="residential-card-price" id="${id}-price"><small>${project.price ? "Desde" : "Precio"}</small><strong>${price}</strong></span>` : ""}
      <span class="residential-card-cta">Ver proyecto<span class="interior-pill-icon" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13 13 3M5 3h8v8"/></svg></span></span>
    </span>`;

  return card;
}

function renderProjectCatalog() {
  const status = statusFilter.value;
  const zone = zoneFilter.value;
  const query = normalizeCatalogText(projectSearch.value.trim());
  let visibleCount = 0;

  for (const card of projectCatalog.children) {
    const visible = (status === "all" || card.dataset.status === status)
      && (zone === "all" || card.dataset.zone === zone)
      && (!query || card.dataset.search.includes(query));
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  }

  resultsLabel.textContent = visibleCount + (visibleCount === 1 ? " proyecto" : " proyectos");
  emptyResults.hidden = visibleCount > 0;
  projectCatalog.hidden = visibleCount === 0;
}

const catalogProjects = [...currentProjects, ...featuredDeliveredProjects];
projectCatalog.replaceChildren(...catalogProjects.map(buildResidentialCard));
statusFilter.addEventListener("change", renderProjectCatalog);
zoneFilter.addEventListener("change", renderProjectCatalog);
projectSearch.addEventListener("input", renderProjectCatalog);
document.querySelector(".projects-reset").addEventListener("click", () => {
  statusFilter.value = "all";
  zoneFilter.value = "all";
  projectSearch.value = "";
  renderProjectCatalog();
  projectSearch.focus();
});
renderProjectCatalog();
