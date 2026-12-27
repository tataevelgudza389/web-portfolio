const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
const mobileScreen = window.matchMedia("(max-width: 720px)");

function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
}

menu.hidden = false;
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") === "false"));
});
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
mobileScreen.addEventListener("change", closeMenu);
document.querySelector(".masthead").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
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

const projects = {
  pines: "Одноэтажный дом среди сосен. Гостиная выходит на крытую террасу, а бетон, дуб и травертин связывают интерьер с ландшафтом.",
  apartment: "Квартира на Петроградской стороне с проходом между гостиной и кабинетом. Дубовые панели объединяют комнаты, а рассеянный свет подчёркивает фактуру штукатурки.",
};
const dialog = document.querySelector(".project-dialog");
const dialogImage = dialog.querySelector(".dialog-image");
const dialogTitle = dialog.querySelector("h2");
const dialogDescription = dialog.querySelector("p");

document.querySelector(".project-grid").addEventListener("click", (event) => {
  const link = event.target.closest("[data-project]");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;

  event.preventDefault();
  dialogImage.src = link.href;
  dialogImage.alt = link.querySelector("img").alt;
  dialogTitle.textContent = link.querySelector("h3").textContent;
  dialogDescription.textContent = projects[link.dataset.project];
  dialog.showModal();
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
