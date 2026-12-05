const homeCurrentProjectGrid = document.querySelector("#home-current-projects");

if (homeCurrentProjectGrid && typeof currentProjects !== "undefined") {
  const availableProjects = currentProjects.filter((project) => project.status === "available");

  for (const project of availableProjects) {
    const card = document.createElement("a");
    const image = document.createElement("img");
    const body = document.createElement("span");
    const status = document.createElement("span");
    const title = document.createElement("strong");
    const location = document.createElement("span");
    const footer = document.createElement("span");
    const price = document.createElement("span");
    const arrow = document.createElement("span");

    card.className = "home-project-card";
    card.href = project.href;
    card.setAttribute("aria-label", `Ver ${project.name}${project.location ? `, ${project.location}` : ""}`);
    card.setAttribute("data-reveal", "");

    image.src = "./assets/" + project.image;
    image.alt = project.name + " · imagen del proyecto";
    image.loading = "lazy";
    image.decoding = "async";

    body.className = "home-project-card-body";
    status.className = "home-project-status";
    status.textContent = "En venta";
    title.className = "home-project-title";
    title.textContent = project.name;
    location.className = "home-project-location";
    location.textContent = project.location || "Trujillo, Perú";
    footer.className = "home-project-card-footer";
    price.className = "home-project-price";
    price.textContent = project.price ? "Desde " + project.price : "Consulta disponibilidad";
    arrow.className = "home-project-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";

    footer.append(price, arrow);
    body.append(status, title, location, footer);
    card.append(image, body);
    homeCurrentProjectGrid.append(card);
  }
}
