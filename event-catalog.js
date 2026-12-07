/* Funções independentes de DOM, compartilhadas pela agenda e seus testes. */
(function (global) {
  const categories = {
    Cultura: { className: 'culture', symbol: '✦', path: '<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 1.5 1.5 0 0 1 .8-2.8H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3Z"/><circle cx="7.5" cy="10" r=".7"/><circle cx="11" cy="7" r=".7"/><circle cx="15.5" cy="8" r=".7"/>' },
    Música: { className: 'music', symbol: '♫', path: '<path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>' },
    Educação: { className: 'education', symbol: '✎', path: '<path d="m2 9 10-5 10 5-10 5-10-5Zm4 2v6c4 3 8 3 12 0v-6M22 9v8"/>' },
    Comunidade: { className: 'community', symbol: '✳', path: '<circle cx="9" cy="8" r="3"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M17 5a3 3 0 0 1 0 6M22 21v-2a7 7 0 0 0-4-6"/>' },
    Esportes: { className: 'sports', symbol: '⌁', path: '<path d="M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v3a4 4 0 0 0 4 4M16 5h4v3a4 4 0 0 1-4 4M12 13v7M7 21h10"/>' },
    Negócios: { className: 'business', symbol: '▣', path: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12c6 3 12 3 18 0M12 12v4"/>' },
    Geral: { className: 'general', symbol: '▦', path: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 11h18M7 15h2M15 15h2"/>' }
  };
  const categoryInfo = category => categories[category] || categories.Geral;
  const categoryIcon = category => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${categoryInfo(category).path}</svg>`;
  const photoExtensions = ['webp', 'avif', 'jpg', 'jpeg', 'png'];
  function photoCandidates(event) {
    if (typeof event.image === 'string' && event.image.trim()) {
      const path = event.image.trim();
      // As fotos desta etapa são recursos locais, sem URLs ou caminhos arbitrários.
      return /^assets\/events\/[a-z0-9_/-]+\.(webp|avif|jpe?g|png)$/i.test(path) ? [path] : [];
    }
    const id = String(event.id ?? '');
    if (!/^[a-z0-9_-]+$/i.test(id)) return [];
    return photoExtensions.map(extension => `assets/events/${id}.${extension}`);
  }
  const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  function filterEvents(items, query = '', category = '') {
    const term = normalize(query.trim());
    return items.filter(event => (!category || event.category === category) &&
      normalize([event.title, event.description, event.venue, event.address, event.category].join(' ')).includes(term));
  }
  function hasLocation(event) {
    if (event.lat == null || event.lng == null || String(event.lat).trim() === '' || String(event.lng).trim() === '') return false;
    const lat = Number(event.lat), lng = Number(event.lng);
    return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  }
  // Agrupa pela distância em pixels no zoom atual, incluindo vizinhos transitivos.
  function clusterEvents(items, project, radius = 52) {
    const points = items.filter(hasLocation).map(event => ({ event, point: project(Number(event.lat), Number(event.lng)) }));
    const parents = points.map((_, i) => i);
    function root(i) { while (parents[i] !== i) { parents[i] = parents[parents[i]]; i = parents[i]; } return i; }
    const grid = new Map();
    points.forEach(({ point }, i) => {
      const x = Math.floor(point.x / radius), y = Math.floor(point.y / radius);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        for (const j of grid.get(`${x + dx},${y + dy}`) || []) {
          const other = points[j].point;
          if (Math.hypot(point.x - other.x, point.y - other.y) <= radius) parents[root(i)] = root(j);
        }
      }
      const key = `${x},${y}`;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push(i);
    });
    const groups = new Map();
    points.forEach(({ event }, i) => {
      const key = root(i);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(event);
    });
    return [...groups.values()];
  }
  global.EventCatalog = { categories, categoryInfo, categoryIcon, photoCandidates, photoExtensions, filterEvents, hasLocation, clusterEvents };
})(globalThis);
