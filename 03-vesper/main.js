const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".navigation");
const mobileScreen = window.matchMedia("(max-width: 740px)");

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
}

menuButton.hidden = false;
menuButton.addEventListener("click", () => {
  menuButton.setAttribute("aria-expanded", String(menuButton.getAttribute("aria-expanded") === "false"));
});
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
mobileScreen.addEventListener("change", closeMenu);
document.querySelector(".masthead").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove("waiting");
        observer.unobserve(entry.target);
      }
    }
  });
  for (const section of document.querySelectorAll(".reveal")) {
    if (section.getBoundingClientRect().top > window.innerHeight) {
      section.classList.add("waiting");
      observer.observe(section);
    }
  }
}

const scents = {
  iris: {
    description: "Прохладная фиалка и розовый перец переходят в сухую пудровую ноту ириса. Через несколько часов остаётся мягкий мускус.",
    notes: ["Фиалка, розовый перец", "Корень ириса", "Белый мускус"],
  },
  cedar: {
    description: "Свежий запах кедровой стружки постепенно теплеет. В базе выступает густой бальзамический оттенок бензоина.",
    notes: ["Можжевельник", "Кедр, лабданум", "Бензоин"],
  },
  tea: {
    description: "Бергамот в первой минуте напоминает о свежезаваренном чае. Сухой ветивер подчёркивает его терпкость.",
    notes: ["Бергамот", "Чёрный чай", "Ветивер"],
  },
};

const dialog = document.querySelector(".scent-dialog");
const dialogPhoto = dialog.querySelector(".dialog-photo");
const dialogTitle = dialog.querySelector("h2");
const dialogDescription = dialog.querySelector(".dialog-description");
const dialogNotes = dialog.querySelectorAll("dd");
const setDetails = document.querySelector(".set-details");

document.querySelector(".product-grid").addEventListener("click", (event) => {
  const link = event.target.closest("[data-scent]");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;

  event.preventDefault();
  const scent = scents[link.dataset.scent];
  dialogPhoto.src = link.href;
  dialogPhoto.alt = link.querySelector("img").alt;
  dialogTitle.textContent = link.querySelector("h3").textContent;
  dialogDescription.textContent = scent.description;
  dialogNotes.forEach((note, index) => {
    note.textContent = scent.notes[index];
  });
  dialog.showModal();
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.querySelector(".dialog-set").addEventListener("click", (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  dialog.close();
  setDetails.open = true;
  setDetails.querySelector("summary").focus({ preventScroll: true });
});
