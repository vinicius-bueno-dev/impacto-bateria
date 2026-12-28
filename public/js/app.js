(function () {
  'use strict';

  const WHATSAPP_NUMBER = '5511984251713';

  // 1. Dynamic footer year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Thin flat yellow reading progress bar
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

  // 3. Work-order WhatsApp quote builder
  const quoteForm = document.getElementById('quoteForm');
  const selectorBtns = document.querySelectorAll('.selector-btn[data-vehicle]');
  let selectedVehicle = 'Carro';

  selectorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectorBtns.forEach((item) => {
        item.classList.remove('is-active');
        item.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      selectedVehicle = btn.getAttribute('data-vehicle') || 'Carro';
    });
  });

  if (quoteForm) {
    quoteForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const modelInput = document.getElementById('vehicleModel');
      const brandSelect = document.getElementById('brandPreference');

      const model = modelInput ? modelInput.value.trim() : '';
      const brand = brandSelect ? brandSelect.value : 'Quero a melhor recomendação';

      const lines = [
        'Olá, Impacto Baterias! Gostaria de cotar uma bateria:',
        `- Veículo: ${selectedVehicle}`,
      ];
      if (model) lines.push(`- Modelo/Ano: ${model}`);
      if (brand) lines.push(`- Marca: ${brand}`);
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

  // 5. Crisp scroll reveal
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  // 6. Native Interactive Map (Leaflet + OpenStreetMap — Zero iframe DPR bugs)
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
        '<path d="M18 0C8.06 0 0 8.06 0 18c0 12.4 18 26 18 26s18-13.6 18-26C36 8.06 27.94 0 18 0z" fill="#002F6C" stroke="#FFD100" stroke-width="2.5"/>' +
        '<polygon points="20,8 12,19 17.5,19 15.5,27 24,16 18.5,16" fill="#FFD100"/>' +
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

    // Ensure map always fills container cleanly on mobile/desktop resize
    if ('ResizeObserver' in window) {
      const resizeObs = new ResizeObserver(() => map.invalidateSize());
      resizeObs.observe(mapEl);
    } else {
      window.addEventListener('resize', () => map.invalidateSize());
    }
  }
})();
