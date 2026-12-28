(function () {
  'use strict';

  const WHATSAPP_NUMBER = '5511984251713';
  const FIPE_BASE = 'https://parallelum.com.br/fipe/api/v1';

  // Popular Brazilian automakers pinned first for faster selection
  const POPULAR_CAR_MAKES = [
    'Fiat',
    'VW - VolksWagen',
    'GM - Chevrolet',
    'Hyundai',
    'Toyota',
    'Honda',
    'Ford',
    'Renault',
    'Jeep',
    'Nissan',
    'Peugeot',
    'Citroën',
    'BYD',
    'Caoa Chery',
    'Mitsubishi',
    'Kia Motors',
  ];

  // 1. Dynamic footer year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Thin yellow reading progress bar
  const progressBar = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // 3. Performant FIPE Vehicle API (Memory + sessionStorage Cache + AbortController)
  const memCache = new Map();
  let currentMakeController = null;
  let currentModelController = null;
  let currentModels = [];
  let highlightedIndex = -1;

  const quoteForm = document.getElementById('quoteForm');
  const selectorBtns = document.querySelectorAll('.selector-btn[data-vehicle]');
  const makeSelect = document.getElementById('vehicleMake');
  const modelInput = document.getElementById('vehicleModel');
  const suggestionsEl = document.getElementById('modelSuggestions');
  const modelStatusEl = document.getElementById('modelStatus');

  let selectedVehicle = 'Carro';

  function mapVehicleToFipeType(vehicle) {
    if (vehicle === 'Moto') return 'motos';
    if (vehicle === 'Pesado / Van') return 'caminhoes';
    return 'carros';
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  async function fetchCachedJson(cacheKey, url, signal) {
    if (memCache.has(cacheKey)) {
      return memCache.get(cacheKey);
    }
    try {
      const stored = sessionStorage.getItem(cacheKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        memCache.set(cacheKey, parsed);
        return parsed;
      }
    } catch {}

    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    memCache.set(cacheKey, data);
    try {
      sessionStorage.setItem(cacheKey, JSON.stringify(data));
    } catch {}
    return data;
  }

  function setStatus(msg) {
    if (modelStatusEl) modelStatusEl.textContent = msg;
  }

  function closeSuggestions() {
    if (!suggestionsEl || !modelInput) return;
    suggestionsEl.hidden = true;
    suggestionsEl.innerHTML = '';
    modelInput.setAttribute('aria-expanded', 'false');
    highlightedIndex = -1;
  }

  function renderSuggestions(query) {
    if (!suggestionsEl || !modelInput || !currentModels.length) {
      closeSuggestions();
      return;
    }

    const q = normalizeText(query.trim());
    const matches = [];
    for (let i = 0; i < currentModels.length && matches.length < 12; i++) {
      if (!q || currentModels[i].norm.includes(q)) {
        matches.push(currentModels[i]);
      }
    }

    if (!matches.length) {
      closeSuggestions();
      return;
    }

    const frag = document.createDocumentFragment();
    matches.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'model-suggestion-item';
      li.setAttribute('role', 'option');
      li.dataset.index = String(idx);
      li.textContent = item.nome;
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        modelInput.value = item.nome;
        closeSuggestions();
        setStatus('');
      });
      frag.appendChild(li);
    });

    suggestionsEl.innerHTML = '';
    suggestionsEl.appendChild(frag);
    suggestionsEl.hidden = false;
    modelInput.setAttribute('aria-expanded', 'true');
    highlightedIndex = -1;
  }

  async function loadMakes(fipeType) {
    if (!makeSelect) return;

    if (currentMakeController) currentMakeController.abort();
    currentMakeController = new AbortController();

    currentModels = [];
    closeSuggestions();
    makeSelect.innerHTML = '<option value="">Carregando montadoras...</option>';

    try {
      const makes = await fetchCachedJson(
        `fipe_makes_${fipeType}`,
        `${FIPE_BASE}/${fipeType}/marcas`,
        currentMakeController.signal
      );

      const frag = document.createDocumentFragment();
      const defaultOpt = document.createElement('option');
      defaultOpt.value = '';
      defaultOpt.textContent = 'Selecione a montadora (opcional)';
      frag.appendChild(defaultOpt);

      if (fipeType === 'carros') {
        const popularSet = new Set(POPULAR_CAR_MAKES.map(normalizeText));
        const popular = [];
        const others = [];

        makes.forEach((m) => {
          if (popularSet.has(normalizeText(m.nome))) popular.push(m);
          else others.push(m);
        });

        popular.sort(
          (a, b) =>
            POPULAR_CAR_MAKES.findIndex((p) => normalizeText(p) === normalizeText(a.nome)) -
            POPULAR_CAR_MAKES.findIndex((p) => normalizeText(p) === normalizeText(b.nome))
        );

        const popGroup = document.createElement('optgroup');
        popGroup.label = 'Mais populares';
        popular.forEach((m) => {
          const opt = document.createElement('option');
          opt.value = m.codigo;
          opt.textContent = m.nome;
          popGroup.appendChild(opt);
        });
        frag.appendChild(popGroup);

        const allGroup = document.createElement('optgroup');
        allGroup.label = 'Todas as montadoras';
        others.forEach((m) => {
          const opt = document.createElement('option');
          opt.value = m.codigo;
          opt.textContent = m.nome;
          allGroup.appendChild(opt);
        });
        frag.appendChild(allGroup);
      } else {
        makes.forEach((m) => {
          const opt = document.createElement('option');
          opt.value = m.codigo;
          opt.textContent = m.nome;
          frag.appendChild(opt);
        });
      }

      makeSelect.innerHTML = '';
      makeSelect.appendChild(frag);
      setStatus('');
    } catch (err) {
      if (err.name === 'AbortError') return;
      makeSelect.innerHTML = '<option value="">Digite o modelo abaixo</option>';
      setStatus('');
    }
  }

  async function loadModels(fipeType, makeCode) {
    if (!makeCode) {
      currentModels = [];
      closeSuggestions();
      setStatus('');
      return;
    }

    if (currentModelController) currentModelController.abort();
    currentModelController = new AbortController();

    setStatus('Carregando modelos...');
    if (modelInput) modelInput.value = '';
    closeSuggestions();

    try {
      const data = await fetchCachedJson(
        `fipe_models_${fipeType}_${makeCode}`,
        `${FIPE_BASE}/${fipeType}/marcas/${makeCode}/modelos`,
        currentModelController.signal
      );

      const list = Array.isArray(data.modelos) ? data.modelos : [];
      currentModels = list.map((m) => ({
        codigo: m.codigo,
        nome: m.nome,
        norm: normalizeText(m.nome),
      }));

      setStatus(`${currentModels.length} modelos disponíveis — digite para filtrar`);
      if (modelInput) {
        modelInput.placeholder = 'Digite para filtrar o modelo...';
        modelInput.focus();
        renderSuggestions('');
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      currentModels = [];
      setStatus('Digite o modelo livremente (ex.: Onix 2020)');
    }
  }

  // Bind vehicle type buttons
  selectorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectorBtns.forEach((item) => {
        item.classList.remove('is-active');
        item.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      selectedVehicle = btn.getAttribute('data-vehicle') || 'Carro';
      if (modelInput) modelInput.value = '';
      loadMakes(mapVehicleToFipeType(selectedVehicle));
    });
  });

  if (makeSelect) {
    makeSelect.addEventListener('change', () => {
      loadModels(mapVehicleToFipeType(selectedVehicle), makeSelect.value);
    });
  }

  if (modelInput) {
    modelInput.addEventListener('input', () => {
      renderSuggestions(modelInput.value);
    });

    modelInput.addEventListener('focus', () => {
      if (currentModels.length) {
        renderSuggestions(modelInput.value);
      }
    });

    modelInput.addEventListener('keydown', (e) => {
      if (!suggestionsEl || suggestionsEl.hidden) return;
      const items = suggestionsEl.querySelectorAll('.model-suggestion-item');
      if (!items.length) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        highlightedIndex = (highlightedIndex + 1) % items.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        highlightedIndex = highlightedIndex <= 0 ? items.length - 1 : highlightedIndex - 1;
      } else if (e.key === 'Enter' && highlightedIndex >= 0) {
        e.preventDefault();
        modelInput.value = items[highlightedIndex].textContent || '';
        closeSuggestions();
        setStatus('');
        return;
      } else if (e.key === 'Escape') {
        closeSuggestions();
        return;
      } else {
        return;
      }

      items.forEach((el, idx) => el.classList.toggle('is-highlighted', idx === highlightedIndex));
      items[highlightedIndex].scrollIntoView({ block: 'nearest' });
    });

    document.addEventListener('click', (e) => {
      if (!modelInput.contains(e.target) && suggestionsEl && !suggestionsEl.contains(e.target)) {
        closeSuggestions();
      }
    });
  }

  // Initial non-blocking load of car brands
  loadMakes('carros');

  // Quote Form Submit -> WhatsApp
  if (quoteForm) {
    quoteForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const brandSelect = document.getElementById('brandPreference');
      const makeName =
        makeSelect && makeSelect.value
          ? makeSelect.options[makeSelect.selectedIndex]?.text || ''
          : '';
      const model = modelInput ? modelInput.value.trim() : '';
      const brand = brandSelect ? brandSelect.value : 'Melhor indicação';

      const lines = [
        'Olá, Impacto Baterias! Gostaria de cotar uma bateria:',
        `- Veículo: ${selectedVehicle}`,
      ];
      if (makeName) lines.push(`- Montadora: ${makeName}`);
      if (model) lines.push(`- Modelo/Ano: ${model}`);
      if (brand) lines.push(`- Marca da bateria: ${brand}`);
      lines.push('Pode informar o valor já com entrega e instalação?');

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // 4. Accessible FAQ Accordion
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = trigger.nextElementSibling;

      faqTriggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          const otherPanel = other.nextElementSibling;
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) panel.hidden = isExpanded;
    });
  });

  // 5. Native Interactive Map (Leaflet + OpenStreetMap)
  const mapEl = document.getElementById('impactoMap');
  if (mapEl && typeof window.L !== 'undefined') {
    const LAT = -23.5415697;
    const LNG = -46.5140185;

    const map = window.L.map(mapEl, {
      center: [LAT, LNG],
      zoom: 16,
      scrollWheelZoom: false,
    });

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    const pinIcon = window.L.divIcon({
      className: 'impacto-pin',
      html:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 44" width="36" height="44">' +
        '<path d="M18 0C8.06 0 0 8.06 0 18c0 12.4 18 26 18 26s18-13.6 18-26C36 8.06 27.94 0 18 0z" fill="#06254C" stroke="#FFCC00" stroke-width="2.5"/>' +
        '<polygon points="20,8 12,19 17.5,19 15.5,27 24,16 18.5,16" fill="#FFCC00"/>' +
        '</svg>',
      iconSize: [36, 44],
      iconAnchor: [18, 44],
      popupAnchor: [0, -40],
    });

    const marker = window.L.marker([LAT, LNG], { icon: pinIcon }).addTo(map);
    marker
      .bindPopup(
        '<strong>Impacto Baterias</strong>Rua Joaquim Marra, 2094<br>São Paulo - SP'
      )
      .openPopup();

    if ('ResizeObserver' in window) {
      const resizeObs = new ResizeObserver(() => map.invalidateSize());
      resizeObs.observe(mapEl);
    } else {
      window.addEventListener('resize', () => map.invalidateSize());
    }
  }
})();
