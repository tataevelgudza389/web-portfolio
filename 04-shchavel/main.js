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

const dishPhotos = {
  beet: "Печёная свёкла в керамической тарелке",
  fish: "Судак в сывороточном соусе с каплями укропного масла",
  pear: "Запечённая груша с мороженым и медовым хрустящим декором",
};
const dishList = document.querySelector(".dish-list");
const dishPhoto = document.querySelector(".dish-photo");
let selection = 0;
let photoTransition;

dishList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-photo]");
  if (!button) return;

  const request = ++selection;
  const key = button.dataset.photo;
  const photo = new Image();
  photo.src = `assets/${key}.jpg`;
  photo.alt = dishPhotos[key];
  try {
    await photo.decode();
  } catch {
    return;
  }
  if (request !== selection || button.getAttribute("aria-pressed") === "true") return;

  const previous = dishList.querySelector('[aria-pressed="true"]');
  previous.setAttribute("aria-pressed", "false");
  previous.closest(".dish").classList.remove("is-active");
  button.setAttribute("aria-pressed", "true");
  button.closest(".dish").classList.add("is-active");

  photoTransition?.cancel();
  const current = dishPhoto.lastElementChild;
  dishPhoto.replaceChildren(current, photo);
  if (reducedMotion.matches || !photo.animate) {
    current.remove();
    return;
  }
  photoTransition = photo.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 540,
    easing: "ease-out",
  });
  photoTransition.onfinish = () => current.remove();
});

const booking = document.querySelector(".booking");
const date = booking.elements.namedItem("date");
const time = booking.elements.namedItem("time");
const guests = booking.elements.namedItem("guests");
const status = document.querySelector(".booking-status");
const defaultStatus = status.textContent;
const today = new Date();
const month = String(today.getMonth() + 1).padStart(2, "0");
const day = String(today.getDate()).padStart(2, "0");
date.min = `${today.getFullYear()}-${month}-${day}`;
const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric", month: "long", timeZone: "UTC",
});

booking.addEventListener("input", () => {
  const weekday = date.valueAsDate?.getUTCDay();
  date.setCustomValidity(weekday === 1 || weekday === 2 ? "Выберите день со среды по воскресенье." : "");
  status.textContent = defaultStatus;
});
booking.addEventListener("submit", (event) => {
  event.preventDefault();
  status.textContent = `${dateFormat.format(date.valueAsDate)} в ${time.value}, ${guests.value}. Это демонстрационная заявка.`;
});
