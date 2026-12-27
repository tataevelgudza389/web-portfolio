const stages = {
  new: "Новые",
  proposal: "Предложение",
  talk: "Переговоры",
  won: "Выиграно",
};
const owners = {
  anna: { name: "Анна Морозова", initials: "АМ", color: "#eedcc9" },
  ivan: { name: "Иван Зорин", initials: "ИЗ", color: "#d4e5f7" },
  lera: { name: "Лера Белова", initials: "ЛБ", color: "#e5dcf5" },
};
const seed = [
  ["Лендинг для коллекции", "AURE Studio", "Вера Новикова", 180000, "anna", "new", 3],
  ["Каталог новой линейки", "Рельеф", "Илья Данилов", 260000, "lera", "new", 8],
  ["Редизайн сайта", "Forma Bureau", "Марк Волков", 420000, "ivan", "proposal", 2],
  ["Брендинг отеля", "Sera Hotels", "Элина Громова", 560000, "anna", "proposal", 6],
  ["Цифровой журнал", "Белый шум", "Алёна Орлова", 310000, "lera", "proposal", 11],
  ["Сайт сети кофеен", "Зёрна", "Денис Климов", 370000, "lera", "talk", 4],
  ["Кампания запуска", "VÈSPER", "Алиса Лебедева", 285000, "ivan", "talk", 7],
  ["Меню и сайт ресторана", "Щавель", "Тимур Беляев", 240000, "anna", "won", -3],
  ["Айдентика галереи", "Седьмая линия", "Мила Соколова", 490000, "ivan", "won", -6],
].map(([title, company, person, amount, owner, stage, offset], index) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  const due = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())).toISOString().slice(0, 10);
  return { id: String(index + 1), title, company, person, amount, owner, stage, due, note: "" };
});

const storageKey = "kontur-studio-deals-v1";
let deals = seed;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) deals = saved;
} catch {
  // The demo can run in memory when browser storage is unavailable.
}

const currency = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", timeZone: "UTC" });
const money = (amount) => currency.format(amount);
const dueDate = (due) => due ? dateFormat.format(new Date(due)) : "Без срока";
const sum = (items) => items.reduce((total, deal) => total + deal.amount, 0);
const escapeText = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);

const results = document.querySelector("#results");
const metrics = document.querySelector("#metrics");
const search = document.querySelector("#search");
const ownerFilter = document.querySelector("#owner-filter");
const views = document.querySelector(".views");
const notice = document.querySelector("#notice");
const editor = document.querySelector("#editor");
const form = document.querySelector("#deal-form");
const fields = form.elements;
let view = "board";
let page = "";
let editingId = null;
let dragId = null;

for (const [id, owner] of Object.entries(owners)) {
  fields.owner.add(new Option(owner.name, id));
  ownerFilter.add(new Option(owner.name, id));
}
for (const [id, label] of Object.entries(stages)) {
  fields.stage.add(new Option(label, id));
}

function save(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(deals));
    notice.textContent = message;
  } catch {
    notice.textContent = "Изменение принято. Хранилище браузера недоступно, поэтому оно действует до закрытия страницы.";
  }
  render();
}

function renderMetrics() {
  const active = deals.filter((deal) => deal.stage !== "won");
  metrics.innerHTML = [
    ["Сумма в работе", money(sum(active))],
    ["Активные сделки", active.length],
    ["На переговорах", deals.filter((deal) => deal.stage === "talk").length],
    ["Выиграно", money(sum(deals.filter((deal) => deal.stage === "won")))],
  ].map(([label, value]) => `<article class="metric"><p>${label}</p><strong>${value}</strong></article>`).join("");
}

function dealButton(deal) {
  return `<button class="deal-title" type="button" data-edit="${escapeText(deal.id)}">${escapeText(deal.title)}</button>`;
}

function renderBoard(items) {
  return `<div class="board">${Object.entries(stages).map(([id, stage]) => {
    const columnDeals = items.filter((deal) => deal.stage === id);
    return `<section class="column" data-stage="${id}" aria-label="${stage}">
      <header class="column-head"><h3>${stage}</h3><span>${columnDeals.length}</span></header>
      <p>${money(sum(columnDeals))}</p>
      <div class="cards">${columnDeals.map((deal) => {
        const owner = owners[deal.owner];
        return `<article class="deal" draggable="true" data-id="${escapeText(deal.id)}">
          ${dealButton(deal)}<p class="deal-company">${escapeText(deal.company)}</p>
          <p class="deal-amount">${money(deal.amount)}</p>
          <div class="deal-foot"><span>${dueDate(deal.due)}</span><span class="avatar" aria-label="${owner.name}" title="${owner.name}" style="--avatar-bg:${owner.color}">${owner.initials}</span></div>
        </article>`;
      }).join("")}</div>
      <button class="add-stage" type="button" data-add="${id}">+ Добавить сделку</button>
    </section>`;
  }).join("")}</div>`;
}

function table(headers, rows) {
  if (!rows.length) return '<p class="empty">По этому запросу ничего не найдено.</p>';
  return `<div class="table-wrap"><table><thead><tr>${headers.map((header) => `<th scope="col">${header}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

function renderContacts(query) {
  const contacts = new Map();
  for (const deal of deals) {
    const key = JSON.stringify([deal.person.toLocaleLowerCase("ru"), deal.company.toLocaleLowerCase("ru")]);
    if (!contacts.has(key)) contacts.set(key, { person: deal.person, company: deal.company, count: 0 });
    contacts.get(key).count += 1;
  }
  const rows = [...contacts.values()]
    .filter((contact) => `${contact.person} ${contact.company}`.toLocaleLowerCase("ru").includes(query))
    .sort((left, right) => left.person.localeCompare(right.person, "ru"));
  return table(["Контакт", "Компания", "Сделок"], rows.map(({ person, company, count }) => [
    escapeText(person), escapeText(company), count,
  ]));
}

function render(animate = false) {
  const query = search.value.trim().toLocaleLowerCase("ru");
  if (page === "contacts") {
    results.innerHTML = renderContacts(query);
  } else {
    renderMetrics();
    const items = deals.filter((deal) => (!ownerFilter.value || deal.owner === ownerFilter.value) &&
      `${deal.title} ${deal.company} ${deal.person}`.toLocaleLowerCase("ru").includes(query));
    results.innerHTML = view === "board" ? renderBoard(items) : table(
      ["Сделка", "Компания", "Этап", "Сумма", "Ответственный", "Срок"],
      items.map((deal) => [
        dealButton(deal), escapeText(deal.company), `<span class="badge" data-stage="${deal.stage}">${stages[deal.stage]}</span>`,
        money(deal.amount), owners[deal.owner].name, dueDate(deal.due),
      ]),
    );
  }
  if (animate) {
    results.classList.remove("pipeline-update");
    requestAnimationFrame(() => results.classList.add("pipeline-update"));
  }
}

function route() {
  const next = location.hash === "#contacts" ? "contacts" : "deals";
  if (next === page) return;
  page = next;
  const contacts = page === "contacts";
  search.value = "";
  notice.textContent = "";
  metrics.hidden = contacts;
  views.hidden = contacts;
  ownerFilter.hidden = contacts;
  document.querySelector("#new-deal").hidden = contacts;
  document.querySelector("#breadcrumb").textContent = contacts ? "Контакты" : "Сделки";
  document.querySelector("#page-title").textContent = contacts ? "Контакты" : "Воронка сделок";
  document.querySelector("#page-description").textContent = contacts ? "Люди и компании из ваших сделок." : "Следите за переговорами и сроками в одном месте.";
  const searchLabel = contacts ? "Поиск по контактам" : "Поиск по сделкам";
  search.placeholder = searchLabel;
  search.setAttribute("aria-label", searchLabel);
  for (const link of document.querySelectorAll("[data-page]")) {
    if (link.dataset.page === page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  render(true);
}

function openEditor(deal, stage = "new") {
  editingId = deal?.id ?? null;
  form.reset();
  document.querySelector("#editor-title").textContent = deal ? "Редактировать сделку" : "Новая сделка";
  fields.stage.value = stage;
  if (deal) {
    for (const key of ["title", "company", "person", "amount", "owner", "stage", "due", "note"]) {
      fields.namedItem(key).value = deal[key];
    }
  }
  editor.showModal();
}

addEventListener("hashchange", route);
search.addEventListener("input", () => render());
ownerFilter.addEventListener("change", () => render());
views.addEventListener("click", (event) => {
  const button = event.target.closest("[data-view]");
  if (!button || button.dataset.view === view) return;
  view = button.dataset.view;
  for (const option of views.querySelectorAll("button")) {
    option.setAttribute("aria-pressed", String(option === button));
  }
  render(true);
});
document.querySelector("#new-deal").addEventListener("click", () => openEditor());
results.addEventListener("click", (event) => {
  const edit = event.target.closest("[data-edit]");
  const add = event.target.closest("[data-add]");
  if (edit) openEditor(deals.find((deal) => deal.id === edit.dataset.edit));
  if (add) openEditor(null, add.dataset.add);
});
editor.querySelector(".close").addEventListener("click", () => editor.close());
editor.querySelector(".cancel").addEventListener("click", () => editor.close());
form.addEventListener("submit", (event) => {
  event.preventDefault();
  for (const field of [fields.title, fields.company, fields.person]) {
    field.value = field.value.trim();
  }
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form));
  const deal = { ...data, id: editingId ?? Date.now().toString(36), amount: Number(data.amount), note: data.note.trim() };
  deals = editingId ? deals.map((item) => item.id === deal.id ? deal : item) : [deal, ...deals];
  editor.close();
  save(editingId ? "Сделка обновлена." : "Сделка добавлена.");
});

function clearDrag() {
  results.querySelector(".drag-over")?.classList.remove("drag-over");
}

results.addEventListener("dragstart", (event) => {
  const card = event.target.closest(".deal");
  if (!card) return;
  dragId = card.dataset.id;
  event.dataTransfer.setData("text/plain", dragId);
  event.dataTransfer.effectAllowed = "move";
});
results.addEventListener("dragover", (event) => {
  const column = event.target.closest(".column");
  if (!column || !dragId) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  clearDrag();
  column.classList.add("drag-over");
});
results.addEventListener("dragleave", (event) => {
  const column = event.target.closest(".column");
  if (column && !column.contains(event.relatedTarget)) column.classList.remove("drag-over");
});
results.addEventListener("dragend", () => { dragId = null; clearDrag(); });
results.addEventListener("drop", (event) => {
  const column = event.target.closest(".column");
  if (!column || !dragId) return;
  event.preventDefault();
  const deal = deals.find((item) => item.id === dragId);
  dragId = null;
  clearDrag();
  if (deal.stage === column.dataset.stage) return;
  deal.stage = column.dataset.stage;
  save("Этап сделки обновлён.");
});

route();
