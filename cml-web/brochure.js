(() => {
  const trigger = document.querySelector("[data-brochure-open]");
  const dialog = document.querySelector("#brochure-dialog");
  const frame = dialog.querySelector("[data-brochure-frame]");
  const canvas = dialog.querySelector("canvas");
  const status = dialog.querySelector("[data-brochure-status]");
  const pagePicker = dialog.querySelector("[data-brochure-page]");
  const pageTotal = dialog.querySelector("[data-brochure-total]");
  const previous = dialog.querySelector("[data-brochure-previous]");
  const next = dialog.querySelector("[data-brochure-next]");
  const zoom = dialog.querySelector("[data-brochure-zoom]");

  let documentPromise;
  let pageNumber = 1;
  let pageCount = 0;
  let isZoomed = false;
  let renderTask;
  let renderRevision = 0;
  let resizeTimer;

  function loadBrochure() {
    if (!documentPromise) {
      documentPromise = import("./assets/vendor/pdfjs/pdf.min.mjs?v=4.10.38-legacy")
        .then((pdfjs) => {
          pdfjs.GlobalWorkerOptions.workerSrc = new URL(
            "./assets/vendor/pdfjs/pdf.worker.min.mjs?v=4.10.38-legacy",
            document.baseURI
          ).href;
          return pdfjs.getDocument({
            url: "./assets/brochure-corporativo-cml.pdf",
            isEvalSupported: false,
          }).promise;
        })
        .catch((error) => {
          documentPromise = undefined;
          throw error;
        });
    }
    return documentPromise;
  }

  function updateControls() {
    pagePicker.value = String(pageNumber);
    pagePicker.disabled = pageCount === 0;
    previous.disabled = pageNumber <= 1;
    next.disabled = pageNumber >= pageCount;
    zoom.disabled = pageCount === 0;
  }

  async function renderPage() {
    const revision = ++renderRevision;
    const isCurrent = () => dialog.open && revision === renderRevision;
    renderTask?.cancel();
    frame.setAttribute("aria-busy", "true");
    status.textContent = pageCount ? "Cargando página…" : "Cargando brochure…";
    canvas.hidden = true;

    try {
      const pdf = await loadBrochure();
      if (!isCurrent()) return;

      if (pageCount === 0) {
        pageCount = pdf.numPages;
        for (let index = 1; index <= pageCount; index += 1) {
          pagePicker.add(new Option(String(index), String(index)));
        }
        pageTotal.textContent = "de " + pageCount;
        updateControls();
      }

      const page = await pdf.getPage(pageNumber);
      if (!isCurrent()) return;

      const original = page.getViewport({ scale: 1 });
      const fit = Math.min(
        (frame.clientWidth - 24) / original.width,
        (frame.clientHeight - 24) / original.height,
        1.6
      );
      const scale = isZoomed ? Math.max(1.5, fit * 1.7) : Math.max(.05, fit);
      const view = page.getViewport({ scale });
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2, 3600 / Math.max(view.width, view.height));
      const viewport = page.getViewport({ scale: scale * pixelRatio });

      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.style.width = Math.ceil(view.width) + "px";
      canvas.style.height = Math.ceil(view.height) + "px";
      canvas.setAttribute("aria-label", "Página " + pageNumber + " de " + pageCount + " del brochure corporativo");

      renderTask = page.render({ canvasContext: canvas.getContext("2d", { alpha: false }), viewport });
      await renderTask.promise;
      if (!isCurrent()) return;
      canvas.hidden = false;
      status.textContent = "";
    } catch (error) {
      if (isCurrent() && error.name !== "RenderingCancelledException") {
        console.error("No se pudo mostrar el brochure corporativo.", error);
        status.textContent = "No se pudo cargar la página. Cierra y vuelve a abrir el brochure para intentar de nuevo.";
      }
    } finally {
      if (isCurrent()) {
        renderTask = undefined;
        frame.setAttribute("aria-busy", "false");
      }
    }
  }

  function showPage(number) {
    if (number < 1 || number > pageCount) return;
    pageNumber = number;
    frame.scrollTo(0, 0);
    updateControls();
    void renderPage();
  }

  trigger.addEventListener("click", () => {
    dialog.showModal();
    void renderPage();
  });
  previous.addEventListener("click", () => showPage(pageNumber - 1));
  next.addEventListener("click", () => showPage(pageNumber + 1));
  pagePicker.addEventListener("change", () => showPage(Number(pagePicker.value)));
  zoom.addEventListener("click", () => {
    isZoomed = !isZoomed;
    zoom.textContent = isZoomed ? "Ajustar" : "Ampliar";
    frame.scrollTo(0, 0);
    void renderPage();
  });

  window.addEventListener("resize", () => {
    if (!dialog.open) return;
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (dialog.open) void renderPage();
    }, 150);
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    clearTimeout(resizeTimer);
    renderRevision += 1;
    renderTask?.cancel();
    renderTask = undefined;
  });
})();
