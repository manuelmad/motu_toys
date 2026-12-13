const grid = document.querySelector("#toy-grid");
const statusMessage = document.querySelector("#catalog-status");
const waveFilter = document.querySelector("#wave-filter");
const categoryFilter = document.querySelector("#category-filter");
const ownedFilter = document.querySelector("#owned-filter");
const searchInput = document.querySelector("#search-input");
const collectionCount = document.querySelector("#collection-count");
const ownedCount = document.querySelector("#owned-count");
const missingCount = document.querySelector("#missing-count");
const progressFill = document.querySelector("#progress-fill");

const categories = [
  "Figures",
  "Exclusive Figures",
  "Accessories",
  "Creatures",
  "Playsets",
  "Vehicles",
];
const categoryLabels = {
  Figures: "Figuras",
  "Exclusive Figures": "Figuras exclusivas",
  Accessories: "Accesorios",
  Creatures: "Criaturas",
  Playsets: "Playsets",
  Vehicles: "Vehículos",
};

let toys = [];
let selectedWave = "all";

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createField(label, value, className = "") {
  const field = createElement("div", `toy-field ${className}`.trim());
  field.append(createElement("span", "field-label", label));
  field.append(
    createElement("p", "field-value", value || "No detallado en la fuente"),
  );
  return field;
}

function createCard(toy) {
  const card = createElement("article", "toy-card");
  const imageFrame = createElement("div", "toy-image-frame");
  const image = document.createElement("img");
  image.src = toy.Image;
  image.alt = `${toy.Name}, ${toy.Year}`;
  image.loading = "lazy";
  image.decoding = "async";
  const placeholder = createElement("div", "image-placeholder", "MOTU");
  placeholder.hidden = true;
  image.addEventListener("error", () => {
    image.hidden = true;
    placeholder.hidden = false;
  });
  imageFrame.append(image, placeholder);

  const content = createElement("div", "toy-content");
  const topLine = createElement("div", "toy-topline");
  topLine.append(
    createElement("span", "category-tag", categoryLabels[toy.Category] ?? toy.Category),
    createElement(
      "span",
      `owned-tag ${toy.Owned === "Yes" ? "is-owned" : ""}`,
      toy.Owned === "Yes" ? "La tengo" : "Por encontrar",
    ),
  );
  content.append(topLine);

  const title = createElement("h3", "toy-name", toy.Name);
  content.append(title);
  content.append(
    createElement("p", "toy-edition", `WAVE ${toy.Wave}  ·  ${toy.Year}`),
  );
  content.append(createField("ACCESORIOS", toy.Accessories, "accessories-field"));
  content.append(createField("DIFICULTAD", toy["Difficulty to Find"], "difficulty-field"));
  content.append(createField("NOTAS", toy.Notes, "notes-field"));

  const source = document.createElement("a");
  source.className = "source-link";
  source.href = toy.Source;
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  source.textContent = "Ver guía de referencia ↗";
  content.append(source);
  card.append(imageFrame, content);
  return card;
}

function populateFilters() {
  const waves = [...new Set(toys.map((toy) => toy.Wave))].sort((a, b) => a - b);
  const allButton = createElement("button", "wave-button is-active", "Todas");
  allButton.type = "button";
  allButton.dataset.wave = "all";
  allButton.setAttribute("aria-pressed", "true");
  waveFilter.append(allButton);

  for (const wave of waves) {
    const year = toys.find((toy) => toy.Wave === wave).Year;
    const button = createElement("button", "wave-button", String(year));
    button.type = "button";
    button.dataset.wave = String(wave);
    button.setAttribute("aria-pressed", "false");
    waveFilter.append(button);
  }

  for (const category of categories) {
    if (!toys.some((toy) => toy.Category === category)) continue;
    const option = document.createElement("option");
    option.value = category;
    option.textContent = categoryLabels[category];
    categoryFilter.append(option);
  }
}

function updateSummary() {
  const owned = toys.filter((toy) => toy.Owned === "Yes").length;
  const missing = toys.length - owned;
  ownedCount.textContent = String(owned).padStart(2, "0");
  missingCount.textContent = String(missing).padStart(2, "0");
  progressFill.style.width = toys.length ? `${(owned / toys.length) * 100}%` : "0%";
  progressFill.parentElement.setAttribute("aria-valuemin", "0");
  progressFill.parentElement.setAttribute("aria-valuemax", String(toys.length));
  progressFill.parentElement.setAttribute("aria-valuenow", String(owned));
}

function renderCatalog() {
  const query = normalize(searchInput.value.trim());
  const category = categoryFilter.value;
  const owned = ownedFilter.value;
  const visible = toys.filter((toy) => {
    const matchesWave = selectedWave === "all" || toy.Wave === Number(selectedWave);
    const matchesCategory = category === "all" || toy.Category === category;
    const matchesOwned = owned === "all" || toy.Owned === owned;
    const searchable = normalize(
      `${toy.Name} ${toy.Accessories} ${toy.Notes} ${toy.Category} ${toy.Year}`,
    );
    return matchesWave && matchesCategory && matchesOwned && searchable.includes(query);
  });

  grid.replaceChildren(...visible.map(createCard));
  collectionCount.textContent = `${visible.length} ${visible.length === 1 ? "pieza" : "piezas"} mostradas`;
  statusMessage.textContent = visible.length
    ? ""
    : "No hay piezas que coincidan con estos filtros. Prueba con otra búsqueda.";
}

function setSelectedWave(wave) {
  selectedWave = wave;
  for (const button of waveFilter.querySelectorAll(".wave-button")) {
    const isActive = button.dataset.wave === wave;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  }
  renderCatalog();
}

async function loadCollection() {
  try {
    const response = await fetch("./src/database.json");
    if (!response.ok) {
      throw new Error(`No se pudo cargar el catálogo (${response.status}).`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("El formato del catálogo no es válido.");
    }
    toys = data;
    populateFilters();
    updateSummary();
    renderCatalog();
  } catch (error) {
    console.error("Error al cargar la colección:", error);
    statusMessage.textContent =
      "No se pudo cargar la colección. Inicia la app desde un servidor local y vuelve a intentarlo.";
    collectionCount.textContent = "Catálogo no disponible";
  }
}

waveFilter.addEventListener("click", (event) => {
  const button = event.target.closest(".wave-button");
  if (button) setSelectedWave(button.dataset.wave);
});
categoryFilter.addEventListener("change", renderCatalog);
ownedFilter.addEventListener("change", renderCatalog);
searchInput.addEventListener("input", renderCatalog);

loadCollection();