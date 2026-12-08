document.querySelectorAll(".team-page-card").forEach((card) => {
  const frontButton = card.querySelector(".team-page-toggle");
  const frontPhoto = card.querySelector(".team-page-photo");
  const details = card.querySelector(".team-page-copy");
  const title = details?.querySelector("h3")?.textContent.trim();

  if (!frontButton || !frontPhoto || !details || !title) return;

  const frontName = document.createElement("span");
  frontName.className = "team-page-front-name";
  frontName.textContent = title;
  frontName.setAttribute("aria-hidden", "true");

  const flip = document.createElement("div");
  flip.className = "team-page-flip";

  const front = document.createElement("div");
  front.className = "team-page-face team-page-front";
  front.setAttribute("aria-hidden", "false");

  const back = document.createElement("div");
  back.className = "team-page-face team-page-back";
  back.setAttribute("aria-hidden", "true");
  back.inert = true;

  const backButton = frontButton.cloneNode(true);
  backButton.setAttribute("aria-expanded", "false");
  backButton.setAttribute("aria-label", `Volver a la foto de ${title}`);

  const backPhoto = frontPhoto.cloneNode(true);
  backPhoto.classList.remove("team-page-photo");
  backPhoto.classList.add("team-page-back-photo");
  backPhoto.querySelector("img")?.setAttribute("alt", "");

  frontButton.setAttribute("aria-expanded", "false");
  frontButton.setAttribute("aria-label", `Mostrar detalles de ${title}`);
  details.setAttribute("aria-hidden", "true");

  front.append(frontPhoto, frontName, frontButton);
  back.append(backButton, backPhoto, details);
  flip.append(front, back);
  card.replaceChildren(flip);

  const setFlipped = (isFlipped, focusTarget) => {
    card.classList.toggle("is-flipped", isFlipped);
    front.setAttribute("aria-hidden", String(isFlipped));
    back.setAttribute("aria-hidden", String(!isFlipped));
    front.inert = isFlipped;
    back.inert = !isFlipped;
    details.setAttribute("aria-hidden", String(!isFlipped));
    frontButton.setAttribute("aria-expanded", String(isFlipped));
    backButton.setAttribute("aria-expanded", String(isFlipped));
    focusTarget?.focus({ preventScroll: true });
  };

  frontButton.addEventListener("click", () => setFlipped(true, backButton));
  backButton.addEventListener("click", () => setFlipped(false, frontButton));
});
