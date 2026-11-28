const trajectoryWorks = [
  {
    title: "Residencial Las Terrazas del Golf",
    detail: "Primer proyecto · Trujillo",
    year: "2005",
    image: "entregados/las-tertazas-del-golf.jpg",
    alt: "Residencial Las Terrazas del Golf",
  },
  {
    title: "Wong Av. Larco",
    detail: "Ampliación comercial · Trujillo",
    year: "2007",
    image: "entregados/wong-av-larco.jpg",
    alt: "Local comercial Wong de la avenida Larco",
  },
  {
    title: "Cinemark · Mall Aventura Plaza",
    detail: "Obra comercial · Trujillo",
    year: "2008",
    image: "entregados/cinemark.jpg",
    alt: "Cinemark en Mall Aventura Plaza",
  },
  {
    title: "Complejo Termal de la Juventud",
    detail: "Obra pública · Churín",
    year: "2009",
    image: "entregados/completo-termal-de-la-juventud.jpg",
    alt: "Complejo Termal de la Juventud",
  },
  {
    title: "Obras comerciales",
    detail: "Construcción y ampliación · Trujillo",
    year: "2017",
    image: "entregados/mall-aventura-plaza.jpg",
    alt: "Proyecto comercial de Constructora Moreno Linch",
  },
  {
    title: "Obras comerciales",
    detail: "Construcción y ampliación · Trujillo",
    year: "2019",
    image: "entregados/wong-california.jpg",
    alt: "Proyecto comercial de Constructora Moreno Linch",
  },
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
    title: "Legend Residencial",
    detail: "Proyecto de la cartera vigente",
    year: "2025—2026",
    image: "proyectos-cml/legend.jpg",
    alt: "Fachada de Legend Residencial",
  },
  {
    title: "Torres del Mall",
    detail: "Proyecto de la cartera vigente",
    year: "2025—2026",
    image: "torres-del-mall/01.jpg",
    alt: "Fachada de Torres del Mall",
  },
  {
    title: "MAM 290 California",
    detail: "Proyecto de la cartera vigente",
    year: "2025—2026",
    image: "proyectos-cml/mam290.jpg",
    alt: "Fachada de MAM 290 California",
  },
  {
    title: "Infinity Apartments",
    detail: "Proyecto de la cartera vigente",
    year: "2025—2026",
    image: "proyectos-cml/infinity.jpg",
    alt: "Fachada de Infinity Apartments",
  },
  {
    title: "Iconic",
    detail: "Nuevo proyecto de Moreno Linch",
    year: "2025—2026",
    image: "proyectos-cml/iconic-manta-cml.jpg",
    alt: "Proyecto Iconic cubierto con una manta de Moreno Linch",
  },
  {
    title: "Live",
    detail: "Nuevo proyecto de Moreno Linch",
    year: "2025—2026",
    image: "proyectos-cml/live-manta-cml.jpg",
    alt: "Proyecto Live cubierto con una manta de Moreno Linch",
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
