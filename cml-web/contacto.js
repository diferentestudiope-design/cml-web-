(() => {
  const gallery = document.querySelector("[data-contact-gallery]");
  if (!gallery) return;

  const tabList = gallery.querySelector("[data-contact-tabs]");
  const tabs = [...gallery.querySelectorAll("[data-contact-tab]")];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  if (!tabList || !tabs.length || panels.some((panel) => !gallery.contains(panel))) return;

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const visiblePanels = new Set();
  const autoplayButtons = [...gallery.querySelectorAll("[data-contact-autoplay]")];
  const canAutoplay = "IntersectionObserver" in window && autoplayButtons.length > 0;
  const slideGroups = panels.map((panel) => {
    const images = [...panel.querySelectorAll("[data-contact-slide]")];
    return {
      images,
      index: Math.max(0, images.findIndex((image) => image.classList.contains("is-active"))),
      status: panel.querySelector("[data-contact-slide-status]"),
    };
  });
  let activeTab = Math.max(0, tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true"));
  let hoveredPanel = null;
  let autoplayPaused = false;
  let autoplayTimer;

  function restartAnimation(panel) {
    if (reduceMotion.matches) return;
    panel.classList.remove("is-changing");
    // Resolve the previous animation before starting the entrance again.
    void panel.offsetWidth;
    panel.classList.add("is-changing");
  }

  function changePhoto(panelIndex, direction, announce) {
    const panel = panels[panelIndex];
    const group = slideGroups[panelIndex];
    if (group.images.length < 2) return;

    const previous = group.index;
    group.index = (previous + direction + group.images.length) % group.images.length;
    panel.dataset.direction = direction > 0 ? "next" : "previous";

    group.images.forEach((image, index) => {
      const isActive = index === group.index;
      image.classList.toggle("is-active", isActive);
      image.classList.toggle("is-leaving", index === previous);
      if (isActive) image.removeAttribute("aria-hidden");
      else image.setAttribute("aria-hidden", "true");
    });

    if (group.status) {
      group.status.textContent = announce ? `Foto ${group.index + 1} de ${group.images.length}.` : "";
    }
    restartAnimation(panel);
  }

  function scheduleAutoplay() {
    clearTimeout(autoplayTimer);
    const panel = panels[activeTab];
    if (!canAutoplay || autoplayPaused || reduceMotion.matches || document.hidden ||
        !visiblePanels.has(panel) || hoveredPanel === panel || gallery.contains(document.activeElement)) return;

    autoplayTimer = setTimeout(() => {
      changePhoto(activeTab, 1, false);
      scheduleAutoplay();
    }, 3500);
  }

  function selectTab(index, moveFocus = false) {
    const hasChanged = activeTab !== index;
    activeTab = index;

    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[tabIndex].hidden = !selected;
    });

    if (hasChanged) {
      const panel = panels[index];
      delete panel.dataset.direction;
      for (const image of slideGroups[index].images) image.classList.remove("is-leaving");
      restartAnimation(panel);
    }
    if (moveFocus) tabs[index].focus();
    scheduleAutoplay();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(index));
    tab.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      let nextIndex;
      switch (event.key) {
        case "ArrowLeft": nextIndex = (index + tabs.length - 1) % tabs.length; break;
        case "ArrowRight": nextIndex = (index + 1) % tabs.length; break;
        case "Home": nextIndex = 0; break;
        case "End": nextIndex = tabs.length - 1; break;
        default: return;
      }

      event.preventDefault();
      selectTab(nextIndex, true);
    });
  });

  panels.forEach((panel, index) => {
    if (slideGroups[index].images.length < 2) return;
    const controls = panel.querySelector("[data-contact-controls]");
    if (controls) controls.hidden = false;

    for (const button of panel.querySelectorAll("[data-contact-step]")) {
      button.addEventListener("click", () => {
        changePhoto(index, Number(button.dataset.contactStep), true);
        scheduleAutoplay();
      });
    }

    panel.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hoveredPanel = panel;
      scheduleAutoplay();
    });
    panel.addEventListener("pointerleave", () => {
      if (hoveredPanel === panel) hoveredPanel = null;
      scheduleAutoplay();
    });
  });

  function updateAutoplayControls() {
    for (const button of autoplayButtons) {
      button.hidden = !canAutoplay || reduceMotion.matches;
      button.setAttribute("aria-pressed", String(autoplayPaused));
    }
    scheduleAutoplay();
  }

  if (canAutoplay) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.3) visiblePanels.add(entry.target);
        else visiblePanels.delete(entry.target);
      }
      scheduleAutoplay();
    }, { threshold: 0.3 });
    for (const panel of panels) observer.observe(panel);

    for (const button of autoplayButtons) {
      button.addEventListener("click", () => {
        autoplayPaused = !autoplayPaused;
        updateAutoplayControls();
      });
    }
    document.addEventListener("visibilitychange", scheduleAutoplay);
    gallery.addEventListener("focusin", scheduleAutoplay);
    gallery.addEventListener("focusout", () => queueMicrotask(scheduleAutoplay));
    reduceMotion.addEventListener("change", updateAutoplayControls);
  }

  selectTab(activeTab);
  tabList.hidden = false;
  updateAutoplayControls();
})();
