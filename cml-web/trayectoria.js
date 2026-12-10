const trajectoryWorks = [
  {
    title: "Legend Residencial",
    detail: "Urb. El Recreo · Trujillo",
    year: "2027",
    image: "home-hero/legend.jpg?v=hero-order-4",
    alt: "Fachada de Legend Residencial",
  },
  {
    title: "Torres del Mall",
    detail: "Junto a Mallplaza Trujillo",
    year: "2027",
    image: "home-hero/torres-del-mall.jpg?v=hero-order-4",
    alt: "Fachada del condominio Torres del Mall",
  },
  {
    title: "MAM 290 California",
    detail: "Urb. California · Trujillo",
    year: "2026",
    image: "home-hero/mam-290.jpg?v=hero-order-4",
    alt: "Fachada de MAM 290 California",
  },
  {
    title: "Infinity Apartments",
    detail: "Urb. El Golf · Trujillo",
    year: "2024—2025",
    image: "home-hero/infinity.jpg?v=hero-order-4",
    alt: "Fachada de Infinity Apartments",
  },
  {
    title: "Residencial COMP 475",
    detail: "Certificación EDGE · Trujillo",
    year: "2019—2023",
    image: "home-hero/comp-475.jpg?v=comp475-20261208",
    alt: "Fachada de Residencial COMP 475",
  },
  {
    title: "Condominio Bicentenario",
    detail: "250 departamentos · Trujillo",
    year: "2020",
    image: "home-hero/bicentenario.jpg?v=hero-order-4",
    alt: "Fachada del Condominio Bicentenario",
  },
];

const trajectoryCards = document.querySelector("#trajectory-cards");

if (trajectoryCards) {
  trajectoryWorks.forEach((work, index) => {
    const card = document.createElement("article");
    card.className = "trajectory-card";
    card.dataset.startYear = work.year.split("—")[0];
    card.dataset.motionSide = index % 2 === 0 ? "left" : "right";
    card.style.setProperty("--trajectory-delay", `${(index % 2) * 120}ms`);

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
  });

  const cards = [...trajectoryCards.children];
  const canvas = trajectoryCards.closest(".trajectory-canvas");
  const watermark = canvas?.querySelector(".trajectory-watermark");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    cards.forEach((card) => card.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-in-view", entry.isIntersecting);
        if (entry.isIntersecting) entry.target.classList.add("is-visible");
      });

      const visibleCards = cards.filter((card) => card.classList.contains("is-in-view"));
      const activeCard = visibleCards
        .sort((a, b) => {
          const aRect = a.getBoundingClientRect();
          const bRect = b.getBoundingClientRect();
          const viewportCenter = window.innerHeight / 2;
          return Math.abs(aRect.top + aRect.height / 2 - viewportCenter)
            - Math.abs(bRect.top + bRect.height / 2 - viewportCenter);
        })[0];

      canvas?.classList.toggle("is-in-view", Boolean(activeCard));
      cards.forEach((card) => card.classList.toggle("is-current", card === activeCard));

      if (activeCard && watermark && watermark.textContent !== activeCard.dataset.startYear) {
        watermark.textContent = activeCard.dataset.startYear;
        watermark.classList.remove("is-changing");
        requestAnimationFrame(() => watermark.classList.add("is-changing"));
      }
    }, { threshold: [0, 0.2, 0.45, 0.7], rootMargin: "-14% 0px -14% 0px" });

    cards.forEach((card) => observer.observe(card));
  }
}
