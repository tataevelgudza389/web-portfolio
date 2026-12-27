const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".site-nav");
const mobileScreen = window.matchMedia("(max-width: 760px)");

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

const booking = document.querySelector(".booking-form");
const arrival = booking.elements.namedItem("arrival");
const departure = booking.elements.namedItem("departure");
const guests = booking.elements.namedItem("guests");
const status = document.querySelector(".booking-note");
const defaultStatus = status.textContent;
const day = 86_400_000;
const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const today = new Date();
const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
arrival.min = new Date(todayUtc).toISOString().slice(0, 10);

function updateDeparture() {
  const firstNight = Number.isFinite(arrival.valueAsNumber) && arrival.valueAsNumber >= todayUtc
    ? arrival.valueAsNumber
    : todayUtc;
  const nextDay = new Date(firstNight + day);
  const month = String(nextDay.getUTCMonth() + 1).padStart(2, "0");
  const date = String(nextDay.getUTCDate()).padStart(2, "0");
  departure.min = `${nextDay.getUTCFullYear()}-${month}-${date}`;
  departure.setCustomValidity(departure.validity.rangeUnderflow ? "Выберите дату выезда после даты заезда." : "");
}

updateDeparture();
booking.addEventListener("input", () => {
  updateDeparture();
  status.textContent = defaultStatus;
});
booking.addEventListener("submit", (event) => {
  event.preventDefault();
  const dates = dateFormat.formatRange(arrival.valueAsDate, departure.valueAsDate);
  const count = Number(guests.value);
  const guestLabel = count === 1 ? "1 гость" : `${count} гостя`;
  status.textContent = `Выбрано: ${dates}, ${guestLabel}. Это демонстрационная форма.`;
});
