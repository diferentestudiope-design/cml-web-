document.querySelectorAll(".team-page-toggle").forEach((button) => {
  const card = button.closest(".team-page-card");
  const details = card?.querySelector(".team-page-copy");
  const title = details?.querySelector("h3")?.textContent.trim();
  if (!card || !details || !title) return;

  button.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    button.setAttribute("aria-label", `${expanded ? "Mostrar" : "Ocultar"} detalles de ${title}`);
    details.setAttribute("aria-hidden", String(expanded));
    card.classList.toggle("is-expanded", !expanded);
  });
});
