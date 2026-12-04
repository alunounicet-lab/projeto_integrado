const API = "/api";
let events = [];
let browseMap;
let pickMap;
let pickMarker;
let toastTimer;

const $ = (selector) => document.querySelector(selector);
const esc = (value = "") => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function dateLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Data a confirmar";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
}
function visualClass(category = "") {
  const value = category.toLowerCase();
  if (value.includes("mús") || value.includes("music")) return "music";
  if (value.includes("comun")) return "community";
  if (value.includes("educ")) return "education";
  if (value.includes("esport")) return "sports";
  if (value.includes("negóc")) return "business";
  return "";
}
function visualIcon(category = "") {
  const value = category.toLowerCase();
  if (value.includes("mús")) return "♫";
  if (value.includes("educ")) return "✎";
  if (value.includes("esport")) return "⌁";
  if (value.includes("negóc")) return "↗";
  if (value.includes("comun")) return "✳";
  return "✦";
}
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.textContent = ""; }, 6000);
}

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Falha na solicitação (${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
}

function renderEvents() {
  if (!$("#event-list")) return;
  const query = $("#search").value.trim().toLocaleLowerCase("pt-BR");
  const category = $("#category-filter").value;
  const filtered = events.filter(event => {
    const haystack = `${event.title} ${event.description} ${event.venue} ${event.address} ${event.category}`.toLocaleLowerCase("pt-BR");
    return (!query || haystack.includes(query)) && (!category || event.category === category);
  });
  $("#result-count").textContent = `${filtered.length} ${filtered.length === 1 ? "evento encontrado" : "eventos encontrados"}`;
  $("#event-list").innerHTML = filtered.length ? filtered.map(event => `
    <article class="event-card">
      <div class="event-visual ${visualClass(event.category)}"><span class="visual-icon" aria-hidden="true">${visualIcon(event.category)}</span></div>
      <div class="event-card-body">
        <div class="event-tags"><span class="event-tag">${esc(event.category || "Geral")}</span><time class="event-date" datetime="${esc(event.date)}">${esc(dateLabel(event.date))}</time></div>
        <h2>${esc(event.title)}</h2>
        <p class="description">${esc(event.description || "Mais informações serão divulgadas em breve.")}</p>
        <p class="event-location"><span aria-hidden="true">⌖</span><span>${esc(event.venue || "Local a confirmar")}${event.address ? ` · ${esc(event.address)}` : ""}</span></p>
        <a class="text-link event-detail-link" href="evento.html?id=${encodeURIComponent(event.id)}" aria-label="${esc(`Ver detalhes de ${event.title}`)}">Ver detalhes</a>
      </div>
    </article>`).join("") : `<p class="empty-state">Nenhum evento encontrado. Tente outro termo ou categoria.</p>`;
  updateBrowseMarkers(filtered);
}

function populateCategories() {
  const categories = [...new Set(events.map(event => event.category).filter(Boolean))].sort();
  $("#category-filter").innerHTML = '<option value="">Todas as categorias</option>' + categories.map(category => `<option value="${esc(category)}">${esc(category)}</option>`).join("");
}

function initMaps() {
  const mapElement = $("#map");
  const pickElement = $("#pick-map");
  if (!mapElement && !pickElement) return;
  if (!window.L) {
    if (mapElement) mapElement.innerHTML = '<p class="muted">Não foi possível carregar o mapa. Os eventos continuam disponíveis na lista.</p>';
    if (pickElement) pickElement.innerHTML = '<p class="muted">O mapa não carregou; informe as coordenadas manualmente.</p>';
    return;
  }
  const tiles = () => L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  });
  const createMap = id => {
    const map = L.map(id, { scrollWheelZoom: false, zoomControl: false }).setView([-5.0892, -42.8016], 12);
    const zoom = L.control.zoom({
      zoomInTitle: "Ampliar mapa", zoomOutTitle: "Reduzir mapa",
      zoomInText: '<span aria-hidden="true">+</span>',
      zoomOutText: '<span aria-hidden="true">−</span>'
    }).addTo(map);
    zoom.getContainer().querySelectorAll("a").forEach(control => {
      control.setAttribute("aria-label", control.title);
    });
    map.on("popupopen", ({ popup }) => {
      const close = popup.getElement().querySelector(".leaflet-popup-close-button");
      if (close) close.setAttribute("aria-label", "Fechar detalhes do evento");
    });
    return map;
  };
  if (mapElement) {
    browseMap = createMap("map");
    tiles().addTo(browseMap);
  }
  if (pickElement) {
    pickMap = createMap("pick-map");
    tiles().addTo(pickMap);
    pickMap.on("click", event => setPickedLocation(event.latlng.lat, event.latlng.lng));
    setPickedLocation(Number($("#lat").value), Number($("#lng").value));
  }
}

function validCoordinates(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function setPickedLocation(lat, lng) {
  if (!validCoordinates(lat, lng)) return;
  $("#lat").value = Number(lat).toFixed(6);
  $("#lng").value = Number(lng).toFixed(6);
  if (!pickMap || !window.L) return;
  const point = [Number(lat), Number(lng)];
  if (!pickMarker) pickMarker = L.marker(point, { keyboard: true, title: "Local selecionado", alt: "Local selecionado para o evento" }).addTo(pickMap);
  else pickMarker.setLatLng(point);
  pickMap.setView(point, Math.max(pickMap.getZoom(), 13));
}

let browseMarkers = [];
function updateBrowseMarkers(items) {
  if (!browseMap || !window.L) return;
  browseMarkers.forEach(marker => marker.remove());
  browseMarkers = items.filter(event => validCoordinates(Number(event.lat), Number(event.lng))).map(event => {
    const marker = L.marker([event.lat, event.lng], { keyboard: true, title: event.title, alt: event.title }).addTo(browseMap);
    marker.bindPopup(`<strong>${esc(event.title)}</strong><br>${esc(dateLabel(event.date))}<br>${esc(event.venue || event.address || "Local a confirmar")}<br><a href="evento.html?id=${encodeURIComponent(event.id)}">Ver detalhes</a>`);
    marker.on("click", () => marker.openPopup());
    return marker;
  });
}

async function loadEvents() {
  $("#event-list").setAttribute("aria-busy", "true");
  $("#result-count").textContent = "Carregando eventos…";
  try {
    const items = await request("/events");
    if (!Array.isArray(items)) throw new Error("A agenda está indisponível no momento.");
    events = items.filter(event => event.visibility !== "private");
    populateCategories();
    renderEvents();
  } catch (error) {
    $("#result-count").textContent = "Não foi possível carregar";
    $("#event-list").innerHTML = `<p class="empty-state">Não foi possível carregar a agenda. Tente novamente em instantes.</p><button type="button" class="primary-button" id="retry-events">Tentar novamente</button><p class="sr-only">${esc(error.message)}</p>`;
  } finally {
    $("#event-list").setAttribute("aria-busy", "false");
  }
}

$("#search")?.addEventListener("input", renderEvents);
$("#category-filter")?.addEventListener("change", renderEvents);
$("#lat")?.addEventListener("change", () => setPickedLocation(Number($("#lat").value), Number($("#lng").value)));
$("#lng")?.addEventListener("change", () => setPickedLocation(Number($("#lat").value), Number($("#lng").value)));

$("#event-form")?.addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  if (submit.getAttribute("aria-disabled") === "true") return;
  const status = $("#form-status");
  const errorMessage = $("#form-error");
  errorMessage.textContent = "";
  status.textContent = "Publicando evento…";
  submit.setAttribute("aria-disabled", "true");
  const data = Object.fromEntries(new FormData(form).entries());
  data.lat = Number(data.lat);
  data.lng = Number(data.lng);
  try {
    data.date = new Date(data.date).toISOString();
    const created = await request("/events", { method: "POST", body: JSON.stringify(data) });
    status.textContent = created.visibility === "private"
      ? "Evento privado criado. Esta base ainda não tem autenticação nem área de acesso privado."
      : "Evento publicado! Ele já aparece na agenda pública.";
    form.reset();
    $("#lat").value = "-5.089200";
    $("#lng").value = "-42.801600";
    setPickedLocation(-5.0892, -42.8016);
    if (created.visibility !== "private") {
      const link = document.createElement("a");
      link.className = "text-link";
      link.href = created.id != null ? `evento.html?id=${encodeURIComponent(created.id)}` : "eventos.html";
      link.textContent = created.id != null ? "Ver evento publicado" : "Ver agenda de eventos";
      status.append(document.createElement("br"), link);
    }
    showToast("Evento criado com sucesso.");
  } catch (error) {
    status.textContent = "";
    errorMessage.textContent = `Não foi possível publicar o evento. ${error.message}`;
  } finally {
    submit.setAttribute("aria-disabled", "false");
  }
});

$("#subscribe-form")?.addEventListener("submit", async event => {
  event.preventDefault();
  const submit = event.currentTarget.querySelector('button[type="submit"]');
  if (submit.getAttribute("aria-disabled") === "true") return;
  const status = $("#subscribe-status");
  const errorMessage = $("#subscribe-error");
  errorMessage.textContent = "";
  submit.setAttribute("aria-disabled", "true");
  status.textContent = "Registrando…";
  try {
    const result = await request("/subscriptions", {
      method: "POST",
      body: JSON.stringify({ email: $("#subscriber-email").value })
    });
    status.textContent = `${result.message} Notificações por e-mail ainda precisam de um provedor de entrega.`;
    $("#subscriber-email").value = "";
  } catch (error) {
    status.textContent = "";
    errorMessage.textContent = `Não foi possível registrar seu e-mail. ${error.message}`;
  } finally {
    submit.setAttribute("aria-disabled", "false");
  }
});

$("#year").textContent = new Date().getFullYear();
initMaps();
if ($("#event-list")) loadEvents();
if ($("#event-detail")) loadEventDetail();
document.addEventListener("click", async event => {
  if (event.target.closest("#retry-events")) {
    await loadEvents();
    $("#events-heading").focus();
  }
  if (event.target.closest("#retry-detail")) {
    await loadEventDetail();
    $("#detail-title").focus();
  }
});

// Details/summary conserva os comandos nativos Enter/Espaço; Esc recolhe a resposta.
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const details = event.target.closest("details[open]");
  if (details) {
    details.open = false;
    details.querySelector("summary").focus();
  }
  if ($("#toast")) $("#toast").textContent = "";
});


async function loadEventDetail() {
  const container = $("#event-detail");
  const status = $("#detail-status");
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    document.title = "Escolha um evento — Pista & Fita";
    container.innerHTML = '<h1 id="detail-title" tabindex="-1">Escolha um evento</h1><p>Abra um evento na agenda para consultar seus detalhes.</p>';
    status.textContent = "Selecione um evento na agenda.";
    container.setAttribute("aria-busy", "false");
    return;
  }
  container.setAttribute("aria-busy", "true");
  status.textContent = "Carregando evento…";
  container.innerHTML = '<h1 id="detail-title" tabindex="-1">Detalhes do evento</h1>';
  try {
    // Usa a listagem já prevista na API, sem exigir um novo endpoint.
    const items = await request("/events");
    if (!Array.isArray(items)) throw new Error("Resposta inválida da agenda.");
    const event = items.find(item => String(item.id) === id && item.visibility !== "private");
    if (!event) {
      container.innerHTML = '<h1 id="detail-title" tabindex="-1">Evento não encontrado</h1><p>Este evento não está disponível na agenda pública. Explore outros encontros.</p>';
      document.title = "Evento não encontrado — Pista & Fita";
      status.textContent = "Evento não encontrado na agenda pública.";
      return;
    }
    status.textContent = "Informações do evento carregadas.";
    document.title = `${event.title} — Pista & Fita`;
    const lat = Number(event.lat);
    const lng = Number(event.lng);
    const locationLink = event.lat != null && event.lng != null && validCoordinates(lat, lng)
      ? `<a class="primary-button" href="https://www.openstreetmap.org/?mlat=${lat}&amp;mlon=${lng}#map=16/${lat}/${lng}" target="_blank" rel="noreferrer">Abrir localização no mapa <span class="sr-only">(nova aba)</span></a>` : "";
    container.innerHTML = `
      <div class="event-visual detail-visual ${visualClass(event.category)}"><span class="visual-icon" aria-hidden="true">${visualIcon(event.category)}</span></div>
      <div class="detail-heading"><span class="event-tag">${esc(event.category || "Geral")}</span><h1 id="detail-title" tabindex="-1">${esc(event.title)}</h1></div>
      <div class="detail-grid">
        <article class="detail-copy"><h2>Sobre o evento</h2><p class="event-description">${esc(event.description || "O organizador ainda não adicionou uma descrição.")}</p></article>
        <aside class="info-card" aria-label="Informações do evento"><h2>Planeje seu encontro</h2><dl><dt>Data e horário</dt><dd><time datetime="${esc(event.date)}">${esc(dateLabel(event.date))}</time></dd><dt>Local</dt><dd>${esc(event.venue || "Local a confirmar")}</dd><dt>Endereço</dt><dd>${esc(event.address || "Endereço não informado")}</dd></dl>${locationLink}</aside>
      </div>`;
  } catch (error) {
    document.title = "Evento indisponível — Pista & Fita";
    status.textContent = "Não foi possível carregar o evento. Tente novamente.";
    container.innerHTML = '<h1 id="detail-title" tabindex="-1">Não foi possível carregar o evento</h1><p>Tente novamente em instantes.</p><button type="button" class="primary-button" id="retry-detail">Tentar novamente</button>';
  } finally {
    container.setAttribute("aria-busy", "false");
  }
}
