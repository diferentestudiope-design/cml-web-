const trajectoryWorks = [
  {
    title: "Residencial COMP 475",
    detail: "Desarrollo residencial · Trujillo",
    year: "2020—2024",
    image: "entregados/residencial-comp.jpg",
    alt: "Edificio residencial COMP 475",
  },
  {
    title: "Condominio Bicentenario",
    detail: "Proyecto residencial · Trujillo",
    year: "2020—2024",
    image: "entregados/condominio-bicentenario.jpg",
    alt: "Condominio Bicentenario",
  },
  {
    title: "Infinity Apartments",
    detail: "Proyecto de la cartera vigente",
    year: "2025—2026",
    image: "proyectos-cml/infinity.jpg",
    alt: "Fachada de Infinity Apartments",
  },
  {
    title: "MAM 290 California",
    detail: "Proyecto de la cartera vigente",
    year: "2025—2026",
    image: "proyectos-cml/mam290.jpg",
    alt: "Fachada de MAM 290 California",
  },
  {
    title: "Torres del Mall",
    detail: "Proyecto de la cartera vigente",
    year: "2025—2026",
    image: "torres-del-mall/01.jpg",
    alt: "Fachada de Torres del Mall",
  },
  {
    title: "Legend Residencial",
    detail: "Proyecto de la cartera vigente",
    year: "2025—2026",
    image: "proyectos-cml/legend.jpg",
    alt: "Fachada de Legend Residencial",
  },
];

const trajectoryCards = document.querySelector("#trajectory-cards");

if (trajectoryCards) {
  for (const work of trajectoryWorks) {
    const card = document.createElement("article");
    card.className = "trajectory-card";

    const image = document.createElement("img");
    image.src = "./assets/" + work.image;
    image.alt = work.alt;
    image.loading = "lazy";
    image.decoding = "async";

    const photo = document.createElement("div");
    photo.className = "trajectory-card-photo";
    photo.append(image);

    const footer = document.createElement("div");
    footer.className = "trajectory-card-footer";

    const copy = document.createElement("div");
    copy.className = "trajectory-card-copy";

    const title = document.createElement("h3");
    title.textContent = work.title;

    const detail = document.createElement("p");
    detail.textContent = work.detail;
    copy.append(title, detail);

    const year = document.createElement("span");
    year.className = "trajectory-card-year";
    year.textContent = work.year;

    footer.append(copy, year);
    card.append(photo, footer);
    trajectoryCards.append(card);
  }
}
