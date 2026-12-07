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
function visualClass(category) { return EventCatalog.categoryInfo(category).className; }
function visualIcon(category) { return EventCatalog.categoryIcon(category); }

const photoCache = new Map();

function eventVisual(event, detail = false) {
  const candidates = EventCatalog.photoCandidates(event);
  const alt = (typeof event.imageAlt === "string" && event.imageAlt.trim()) || `Imagem de divulgação de ${event.title}`;
  return `<div class="event-visual ${detail ? "detail-visual " : ""}${visualClass(event.category)}">
    <span class="visual-icon" aria-hidden="true">${visualIcon(event.category)}</span>
    ${candidates.length ? `<img class="event-photo" data-event-photo="${esc(JSON.stringify(candidates))}" alt="${esc(alt)}" aria-hidden="true" width="1200" height="675" loading="${detail ? "eager" : "lazy"}" decoding="async">` : ""}
  </div>`;
}

function initEventPhotos(root) {
  root.querySelectorAll("img[data-event-photo]").forEach(photo => {
    if (photo.dataset.photoBound) return;
    photo.dataset.photoBound = "true";
    const key = photo.dataset.eventPhoto;
    const candidates = JSON.parse(key);
    let index = 0;
    const show = () => {
      photoCache.set(key, photo.getAttribute("src"));
      photo.classList.add("photo-ready");
      photo.parentElement.classList.add("has-event-photo");
      photo.removeAttribute("aria-hidden");
    };
    const tryNext = () => {
      if (index < candidates.length) photo.setAttribute("src", candidates[index++]);
      else {
        photoCache.set(key, null);
        photo.remove();
      }
    };
    photo.addEventListener("load", show);
    photo.addEventListener("error", () => {
      // Uma imagem anteriormente encontrada também pode ser removida entre buscas.
      if (photoCache.has(key)) photoCache.delete(key);
      tryNext();
    });
    if (photoCache.has(key)) {
      const cached = photoCache.get(key);
      if (cached) {
        index = candidates.indexOf(cached) + 1;
        photo.setAttribute("src", cached);
      } else photo.remove();
    } else tryNext();
  });
}

async function readDemoEvents() {
  const response = await fetch("data/events.json");
  if (!response.ok) throw new Error("Não foi possível carregar os eventos de demonstração.");
  const items = await response.json();
  if (!Array.isArray(items)) throw new Error("Os dados de demonstração são inválidos.");
  return items.filter(event => event.visibility === "public");
}

async function readCatalog({ demoOnly = false } = {}) {
  if (!demoOnly) {
    try {
      const items = await request("/events");
      if (!Array.isArray(items)) throw new Error("Resposta inválida da agenda.");
      const publicItems = items.filter(event => event.visibility !== "private");
      if (publicItems.length) return { items: publicItems, demo: false };
    } catch (error) {
      // A demonstração local mantém a busca utilizável sem um backend.
    }
  }
  return { items: await readDemoEvents(), demo: true };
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
  const filtered = EventCatalog.filterEvents(events, $("#search").value, $("#category-filter").value);
  $("#result-count").textContent = `${filtered.length} ${filtered.length === 1 ? "evento encontrado" : "eventos encontrados"}`;
  $("#event-list").innerHTML = filtered.length ? filtered.map(event => `
    <article class="event-card">
      ${eventVisual(event)}
      <div class="event-card-body">
        <div class="event-tags"><span class="event-tag">${esc(event.category || "Geral")}</span><time class="event-date" datetime="${esc(event.date)}">${esc(dateLabel(event.date))}</time></div>
        <h2>${esc(event.title)}</h2>
        <p class="description">${esc(event.description || "Mais informações serão divulgadas em breve.")}</p>
        <p class="event-location"><span aria-hidden="true">⌖</span><span>${esc(event.venue || "Local a confirmar")}${event.address ? ` · ${esc(event.address)}` : ""}</span></p>
        <a class="text-link event-detail-link" href="evento.html?id=${encodeURIComponent(event.id)}" aria-label="${esc(`Ver detalhes de ${event.title}`)}">Ver detalhes</a>
      </div>
    </article>`).join("") : `<p class="empty-state">Nenhum evento encontrado. Tente outro termo ou categoria.</p>`;
  initEventPhotos($("#event-list"));
  updateBrowseMarkers(filtered);
}

function populateCategories() {
  const selected = $("#category-filter").value;
  const categories = [...new Set(events.map(event => event.category).filter(Boolean))].sort();
  $("#category-filter").innerHTML = '<option value="">Todas as categorias</option>' + categories.map(category => `<option value="${esc(category)}">${esc(category)}</option>`).join("");
  if (categories.includes(selected)) $("#category-filter").value = selected;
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
    const themeSelect = $(id === "map" ? "#map-theme" : "#pick-map-theme");
    themeSelect?.addEventListener("change", () => {
      map.getContainer().classList.toggle("map-theme-dark", themeSelect.value === "dark");
    });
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
      if (close) {
        close.setAttribute("aria-label", "Fechar detalhes do evento");
        close.addEventListener("click", () => map.getContainer().focus());
      }
    });
    return map;
  };
  if (mapElement) {
    browseMap = createMap("map");
    tiles().addTo(browseMap);
    browseMap.on("zoomend", renderMapMarkers);
    $("#map-legend").innerHTML = Object.keys(EventCatalog.categories).map(category =>
      `<span class="legend-item ${visualClass(category)}" role="listitem"><span class="legend-symbol">${visualIcon(category)}</span>${esc(category)}</span>`).join("");
  }
  if (pickElement) {
    pickMap = createMap("pick-map");
    tiles().addTo(pickMap);
    pickMap.on("click", event => setPickedLocation(event.latlng.lat, event.latlng.lng));
    const extras = $("#event-extras");
    extras?.addEventListener("toggle", () => {
      if (extras.open) pickMap.invalidateSize();
    });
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
let mappedEvents = [];

function eventBalloon(event) {
  return `<div class="event-balloon"><span class="balloon-category">${esc(event.category || "Geral")}</span>
    <strong>${esc(event.title)}</strong><time datetime="${esc(event.date)}">${esc(dateLabel(event.date))}</time>
    <span>${esc(event.venue || "Local a confirmar")}</span><span>${esc(event.address || "")}</span>
    <p>${esc(event.description || "Mais informações em breve.")}</p>
    <a href="evento.html?id=${encodeURIComponent(event.id)}">Ver detalhes de ${esc(event.title)}</a></div>`;
}

function accessibleMarker(marker, label) {
  marker.on("add", () => {
    const element = marker.getElement();
    element.setAttribute("aria-label", label);
    // Leaflet já aciona o marcador com Enter; Espaço oferece a mesma ação.
    element.addEventListener("keydown", event => {
      if (event.key === " ") {
        event.preventDefault();
        marker.fire("click", { originalEvent: event });
      }
    });
    element.addEventListener("focus", () => marker.openPopup());
  });
  // Mantém o balão aberto ao mover o cursor para ler ou acessar seu link.
  marker.on("mouseover", () => marker.openPopup());
  return marker;
}

function renderMapMarkers() {
  if (!browseMap || !window.L) return;
  browseMarkers.forEach(marker => marker.remove());
  const groups = EventCatalog.clusterEvents(mappedEvents, (lat, lng) => browseMap.project([lat, lng], browseMap.getZoom()));
  browseMarkers = groups.map(group => {
    const lat = group.reduce((sum, event) => sum + Number(event.lat), 0) / group.length;
    const lng = group.reduce((sum, event) => sum + Number(event.lng), 0) / group.length;
    if (group.length === 1) {
      const event = group[0];
      const label = `${event.category || "Geral"}: ${event.title}. ${dateLabel(event.date)}. ${event.venue || "Local a confirmar"}`;
      const icon = L.divIcon({ className: `category-marker ${visualClass(event.category)}`,
        html: `<span class="map-event-symbol">${visualIcon(event.category)}</span>`,
        iconSize: [44, 44], iconAnchor: [22, 22], popupAnchor: [0, -24] });
      const marker = L.marker([lat, lng], { icon, keyboard: true, title: label });
      marker.bindPopup(eventBalloon(event), { autoPan: true, maxWidth: 340, maxHeight: 240 });
      marker.on("click", () => marker.openPopup());
      return accessibleMarker(marker, label).addTo(browseMap);
    }
    const label = `${group.length} eventos próximos. Ative para aproximar o mapa ou consulte os links no balão.`;
    const icon = L.divIcon({ className: "event-cluster", html: `<span aria-hidden="true">${group.length}</span>`,
      iconSize: [48, 48], iconAnchor: [24, 24], popupAnchor: [0, -26] });
    const marker = L.marker([lat, lng], { icon, keyboard: true, title: label });
    marker.bindPopup(`<div class="cluster-balloon"><strong>${group.length} eventos próximos</strong><p>Ative o grupo para aproximar o mapa. Você também pode abrir um evento abaixo.</p><ul>${group.map(event =>
      `<li><a href="evento.html?id=${encodeURIComponent(event.id)}">${esc(event.title)}</a> · ${esc(event.category || "Geral")}</li>`).join("")}</ul></div>`, { autoPan: true, maxWidth: 340, maxHeight: 240 });
    marker.on("click", () => {
      if (browseMap.getZoom() < browseMap.getMaxZoom()) {
        browseMap.setView([lat, lng], Math.min(browseMap.getZoom() + 2, browseMap.getMaxZoom()));
        browseMap.getContainer().focus();
      } else marker.openPopup();
    });
    return accessibleMarker(marker, label).addTo(browseMap);
  });
}

function updateBrowseMarkers(items) {
  mappedEvents = items.filter(EventCatalog.hasLocation);
  if (!browseMap || !window.L) return;
  browseMap.closePopup();
  if (mappedEvents.length) browseMap.fitBounds(mappedEvents.map(event => [Number(event.lat), Number(event.lng)]), {
    padding: [40, 40], maxZoom: 14
  });
  renderMapMarkers();
}

async function loadEvents() {
  $("#event-list").setAttribute("aria-busy", "true");
  $("#result-count").textContent = "Carregando eventos…";
  try {
    const catalog = await readCatalog({ demoOnly: new URLSearchParams(window.location.search).get("demo") === "1" });
    events = catalog.items;
    $("#catalog-status").textContent = catalog.demo
      ? `Modo demonstração: ${events.length} eventos fictícios para testar a busca e o mapa. Locais e programação são ilustrativos.`
      : "Agenda de eventos públicos.";
    populateCategories();
    renderEvents();
  } catch (error) {
    $("#catalog-status").textContent = "A API e os dados de demonstração estão indisponíveis.";
    $("#result-count").textContent = "Não foi possível carregar";
    $("#event-list").innerHTML = `<p class="empty-state">Não foi possível carregar a agenda. Tente novamente em instantes.</p><button type="button" class="primary-button" id="retry-events">Tentar novamente</button><p class="sr-only">${esc(error.message)}</p>`;
  } finally {
    $("#event-list").setAttribute("aria-busy", "false");
  }
}

$("#search")?.addEventListener("input", renderEvents);
$("#category-filter")?.addEventListener("change", renderEvents);
function syncPickedLocation() {
  const lat = $("#lat").value;
  const lng = $("#lng").value;
  if (lat.trim() && lng.trim()) setPickedLocation(Number(lat), Number(lng));
  else if (pickMarker) {
    pickMarker.remove();
    pickMarker = null;
  }
}
$("#lat")?.addEventListener("change", syncPickedLocation);
$("#lng")?.addEventListener("change", syncPickedLocation);
// Revele um campo opcional inválido antes de o navegador tentar focalizá-lo.
$("#event-form")?.addEventListener("invalid", event => {
  if (event.target.closest("#event-extras")) $("#event-extras").open = true;
}, true);

function eventPayload(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  data.visibility = "public";
  data.description = data.description || "";
  data.organizerEmail = data.organizerEmail || "";
  data.address = data.address || "";
  const hasLat = String(data.lat ?? "").trim() !== "";
  const hasLng = String(data.lng ?? "").trim() !== "";
  if (hasLat !== hasLng) throw new Error("Para adicionar um ponto no mapa, informe latitude e longitude. Você também pode deixar as duas em branco.");
  if (hasLat) {
    data.lat = Number(data.lat);
    data.lng = Number(data.lng);
    if (!validCoordinates(data.lat, data.lng)) throw new Error("Informe coordenadas válidas para o local do evento.");
  } else {
    delete data.lat;
    delete data.lng;
  }
  data.date = new Date(data.date).toISOString();
  return data;
}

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
  try {
    const data = eventPayload(form);
    const created = await request("/events", { method: "POST", body: JSON.stringify(data) });
    status.textContent = created.visibility === "private"
      ? "Evento privado criado. Esta base ainda não tem autenticação nem área de acesso privado."
      : "Evento publicado! Ele já aparece na agenda pública.";
    form.reset();
    $("#event-extras").open = false;
    if (pickMarker) {
      pickMarker.remove();
      pickMarker = null;
    }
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
  if (browseMap) {
    const insidePopup = event.target.closest(".leaflet-popup");
    browseMap.closePopup();
    if (insidePopup) browseMap.getContainer().focus();
  }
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
    const { items } = await readCatalog({ demoOnly: id.startsWith("demo-") });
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
      ${eventVisual(event, true)}
      <div class="detail-heading">${event.demo ? '<p class="demo-notice">Evento fictício para testes. Local e programação ilustrativos.</p>' : ""}<span class="event-tag">${esc(event.category || "Geral")}</span><h1 id="detail-title" tabindex="-1">${esc(event.title)}</h1></div>
      <div class="detail-grid">
        <article class="detail-copy"><h2>Sobre o evento</h2><p class="event-description">${esc(event.description || "O organizador ainda não adicionou uma descrição.")}</p></article>
        <aside class="info-card" aria-label="Informações do evento"><h2>Planeje seu encontro</h2><dl><dt>Data e horário</dt><dd><time datetime="${esc(event.date)}">${esc(dateLabel(event.date))}</time></dd><dt>Local</dt><dd>${esc(event.venue || "Local a confirmar")}</dd><dt>Endereço</dt><dd>${esc(event.address || "Endereço não informado")}</dd></dl>${locationLink}</aside>
      </div>`;
    initEventPhotos(container);
  } catch (error) {
    document.title = "Evento indisponível — Pista & Fita";
    status.textContent = "Não foi possível carregar o evento. Tente novamente.";
    container.innerHTML = '<h1 id="detail-title" tabindex="-1">Não foi possível carregar o evento</h1><p>Tente novamente em instantes.</p><button type="button" class="primary-button" id="retry-detail">Tentar novamente</button>';
  } finally {
    container.setAttribute("aria-busy", "false");
  }
}
