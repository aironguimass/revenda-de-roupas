(() => {
  'use strict';

  const ticker = document.getElementById('ticker');
  const stage = document.getElementById('stage');
  if (!ticker || !stage) return;

  const produtos = Array.isArray(window.PRODUTOS) ? window.PRODUTOS : [];
  const precoFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const precoIntFmt = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });

  const COR_MAP = {
    verde: '#2f7d4f',
    'branco e azul': 'linear-gradient(135deg, #f2f2f2 50%, #2b5fa8 50%)',
    rosa: '#e87fa8',
    vermelho: '#c8282c',
    multicolorido: 'conic-gradient(from 45deg, #e63946, #f4a261, #2a9d8f, #457b9d, #e63946)',
    camuflado: 'linear-gradient(135deg, #4b5d3b 0 33%, #8a7a52 33% 66%, #2a3324 66%)',
    preto: '#141414',
    'azul e preto': 'linear-gradient(135deg, #24518f 50%, #141414 50%)',
    laranja: '#e8772e',
    'preto e amarelo': 'linear-gradient(135deg, #141414 50%, #e5c13a 50%)',
    caramelo: '#b87a49',
    grafite: '#4a4d52',
    'camuflado cinza': 'linear-gradient(135deg, #6f7378 0 33%, #a7a9ab 33% 66%, #3c3f42 66%)',
    vinho: '#6b1f33',
    'azul e vinho': 'linear-gradient(135deg, #2c4a8c 50%, #6b1f33 50%)',
    'preto e branco': 'linear-gradient(135deg, #141414 50%, #f2f2f2 50%)',
    'branco e rosa': 'linear-gradient(135deg, #f5f5f5 50%, #e87fa8 50%)',
    'branco e vermelho': 'linear-gradient(135deg, #f5f5f5 50%, #c8282c 50%)',
    'marrom e branco': 'linear-gradient(135deg, #7a4f34 50%, #f5f5f5 50%)',
    'preto e bege': 'linear-gradient(135deg, #141414 50%, #d8c3a5 50%)',
    branco: '#f2f2f2',
    cinza: '#8e9094',
    xadrez: 'repeating-linear-gradient(45deg, #222 0 3px, #eee 3px 6px)',
    'preto estonado': 'linear-gradient(135deg, #141414 50%, #585858 50%)',
    'preto e vermelho': 'linear-gradient(135deg, #141414 50%, #c8282c 50%)',
  };

  function corParaCss(nome) {
    return COR_MAP[String(nome || '').trim().toLowerCase()] || '#888888';
  }

  const FAV_CHAVE = 'vitrine:favoritos';
  function carregarFavs() {
    try {
      const arr = JSON.parse(localStorage.getItem(FAV_CHAVE) || '[]');
      return new Set(Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []);
    } catch (_) {
      return new Set();
    }
  }
  const favSet = carregarFavs();
  function salvarFavs() {
    try {
      localStorage.setItem(FAV_CHAVE, JSON.stringify(Array.from(favSet)));
    } catch (_) {}
    document.dispatchEvent(new CustomEvent('vitrine:favoritos'));
  }

  document.addEventListener('vitrine:favoritos-sync', () => {
    const atual = carregarFavs();
    favSet.clear();
    atual.forEach((id) => favSet.add(id));
    stage.querySelectorAll('.card').forEach((card) => {
      const cb = card.querySelector('.card__fav-input');
      if (cb) cb.checked = favSet.has(card.dataset.id);
    });
  });

  /* From Uiverse.io by waleedlh10 - https://uiverse.io/waleedlh10/modern-moth-61
   * MIT License, Copyright (c) catraco, catraco (Catraco), waleedlh10
   */
  function criarBotaoFav(produto) {
    const wrap = document.createElement('div');
    wrap.className = 'card__fav';

    const input = document.createElement('input');
    input.className = 'card__fav-input';
    input.type = 'checkbox';
    input.title = 'Favoritar';
    input.setAttribute('aria-label', `Favoritar ${produto.nome}`);
    input.checked = favSet.has(produto.id);

    const mark = document.createElement('div');
    mark.className = 'card__fav-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" class="card__fav-outline" viewBox="0 0 24 24">' +
      '<path d="M17.5,1.917a6.4,6.4,0,0,0-5.5,3.3,6.4,6.4,0,0,0-5.5-3.3A6.8,6.8,0,0,0,0,8.967c0,4.547,4.786,9.513,8.8,12.88a4.974,4.974,0,0,0,6.4,0C19.214,18.48,24,13.514,24,8.967A6.8,6.8,0,0,0,17.5,1.917Zm-3.585,18.4a2.973,2.973,0,0,1-3.83,0C4.947,16.006,2,11.87,2,8.967a4.8,4.8,0,0,1,4.5-5.05A4.8,4.8,0,0,1,11,8.967a1,1,0,0,0,2,0,4.8,4.8,0,0,1,4.5-5.05A4.8,4.8,0,0,1,22,8.967C22,11.87,19.053,16.006,13.915,20.313Z"></path>' +
      '</svg>' +
      '<svg xmlns="http://www.w3.org/2000/svg" class="card__fav-filled" viewBox="0 0 24 24">' +
      '<path d="M17.5,1.917a6.4,6.4,0,0,0-5.5,3.3,6.4,6.4,0,0,0-5.5-3.3A6.8,6.8,0,0,0,0,8.967c0,4.547,4.786,9.513,8.8,12.88a4.974,4.974,0,0,0,6.4,0C19.214,18.48,24,13.514,24,8.967A6.8,6.8,0,0,0,17.5,1.917Z"></path>' +
      '</svg>' +
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="card__fav-celebrate">' +
      '<polygon class="card__fav-poly" points="10,10 20,20"></polygon>' +
      '<polygon class="card__fav-poly" points="10,50 20,50"></polygon>' +
      '<polygon class="card__fav-poly" points="20,80 30,70"></polygon>' +
      '<polygon class="card__fav-poly" points="90,10 80,20"></polygon>' +
      '<polygon class="card__fav-poly" points="90,50 80,50"></polygon>' +
      '<polygon class="card__fav-poly" points="80,80 70,70"></polygon>' +
      '</svg>';

    wrap.append(input, mark);
    return wrap;
  }

  function buildCards() {
    if (!produtos.length) return;
    const frag = document.createDocumentFragment();
    produtos.forEach((p) => {
      const card = document.createElement('article');
      card.className = 'card';
      card.setAttribute('data-card', '');
      card.dataset.id = p.id;
      card.dataset.category = p.categoria || 'outros';
      card.dataset.preco = String(Number(p.preco) || 0);
      card.dataset.estoque = p.estoque === false ? 'false' : 'true';
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.setAttribute('aria-label', `${p.nome} — ${precoFmt.format(p.preco)}. Ver detalhes`);

      const frame = document.createElement('div');
      frame.className = 'card__frame';

      const img = document.createElement('img');
      img.className = 'card__img';
      img.src = p.capa;
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      frame.append(img, criarBotaoFav(p));

      const cores = Array.isArray(p.cores) ? p.cores.filter((c) => c && c.fotos && c.fotos.length) : [];
      if (cores.length > 1) {
        const coresEl = document.createElement('div');
        coresEl.className = 'card__cores';
        coresEl.setAttribute('aria-hidden', 'true');
        cores.forEach((cor) => {
          const dot = document.createElement('span');
          dot.className = 'card__cor-dot';
          dot.style.background = corParaCss(cor.nome);
          coresEl.appendChild(dot);
        });
        frame.appendChild(coresEl);
      }

      const legenda = document.createElement('div');
      legenda.className = 'card__legenda';

      const name = document.createElement('span');
      name.className = 'card__name';
      name.textContent = p.nome;

      const price = document.createElement('span');
      price.className = 'card__price';
      price.textContent = precoFmt.format(p.preco);

      legenda.append(name, price);
      card.append(frame, legenda);
      frag.appendChild(card);
    });
    stage.appendChild(frag);
  }

  buildCards();

  const allCards = Array.from(stage.querySelectorAll('[data-card]'));
  let items = allCards.slice();
  if (!items.length) return;

  const vazioMsg = document.createElement('p');
  vazioMsg.className = 'ticker__vazio';
  vazioMsg.textContent = 'Nenhuma peça encontrada com esses filtros.';
  vazioMsg.hidden = true;
  ticker.appendChild(vazioMsg);

  const root = document.documentElement;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  const AUTO_SPEED_RATIO = 0.1;
  const FRICTION = 0.95;
  const GLIDE_TAU = 95;
  const RESUME_DELAY = 1500;
  const RESUME_AFTER_PANEL = 400;
  const CLICK_SLOP = 6;
  const MAX_FLICK = 3.2;
  const RADIUS_RATIO = 5.15;
  const PERSPECTIVE_RATIO = 4.55;
  const DEG = 180 / Math.PI;
  const PAGINA_TAMANHO = 5;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const wrap = (v, p) => (p > 0 ? (((v + p / 2) % p) + p) % p - p / 2 : 0);

  let cfg = readConfig();
  let period = 0;
  let side = -1;
  let clones = [];

  let offset = 0;
  let velocity = 0;
  let glide = 0;
  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let lastMoveAt = 0;
  let paused = motionQuery.matches;
  let resumeAt = 0;
  let dirty = true;
  let rafId = 0;
  let lastFrame = 0;
  let uiAberta = false;
  let downInfo = null;
  let paginaAtual = 0;
  let totalPaginas = 0;

  function readConfig() {
    const w = window.innerWidth;
    let cardW;
    let cardH;
    let gap;
    if (w < 560) {
      cardW = 190;
      cardH = 258;
      gap = 18;
    } else if (w < 900) {
      cardW = 220;
      cardH = 300;
      gap = 24;
    } else if (w < 1600) {
      cardW = 250;
      cardH = 340;
      gap = 36;
    } else {
      cardW = 280;
      cardH = 381;
      gap = 40;
    }
    const step = cardW + gap;
    return {
      cardW,
      cardH,
      gap,
      step,
      radius: step * RADIUS_RATIO,
      perspective: step * PERSPECTIVE_RATIO,
    };
  }

  function applyConfig() {
    const next = readConfig();
    if (cfg && cfg.step !== next.step) {
      offset *= next.step / cfg.step;
    }
    cfg = next;

    root.style.setProperty('--card-w', `${cfg.cardW}px`);
    root.style.setProperty('--card-h', `${cfg.cardH}px`);
    stage.style.perspective = `${cfg.perspective.toFixed(1)}px`;
    period = items.length * cfg.step;

    const needSide =
      period > 0
        ? Math.max(0, Math.ceil((window.innerWidth / 2 + cfg.cardW + 140 - period / 2) / period))
        : 0;
    if (needSide !== side) {
      side = needSide;
      rebuildClones();
    }
    dirty = true;
  }

  function rebuildClones() {
    for (const c of clones) {
      if (c.copy !== 0) c.el.remove();
    }
    clones = [];
    if (!items.length) return;
    for (let k = -side; k <= side; k++) {
      for (let i = 0; i < items.length; i++) {
        let el = items[i];
        if (k !== 0) {
          el = items[i].cloneNode(true);
          el.setAttribute('aria-hidden', 'true');
          el.setAttribute('data-clone', '');
          el.tabIndex = -1;
          const favIn = el.querySelector('.card__fav-input');
          if (favIn) favIn.tabIndex = -1;
          el.style.visibility = 'hidden';
          stage.appendChild(el);
        }
        clones.push({ el, base: i, copy: k, shown: null });
      }
    }
  }

  function layout() {
    if (!period || !items.length) return;
    const hideAt = window.innerWidth / 2 + cfg.cardW + 140;
    const invR = 1 / cfg.radius;

    for (const c of clones) {
      const x = wrap(c.base * cfg.step - offset, period) + c.copy * period;
      const visible = Math.abs(x) <= hideAt;

      if (c.shown !== visible) {
        c.el.style.visibility = visible ? 'visible' : 'hidden';
        c.shown = visible;
      }
      if (!visible) continue;

      const theta = x * invR;
      const px = cfg.radius * Math.sin(theta);
      const pz = cfg.radius * (Math.cos(theta) - 1);
      const shade = Math.min(0.42, Math.abs(theta) * 0.62);

      c.el.style.transform =
        `translate3d(calc(-50% + ${px.toFixed(2)}px), -50%, ${pz.toFixed(2)}px) ` +
        `rotateY(${(theta * DEG).toFixed(2)}deg)`;
      c.el.style.setProperty('--shade', shade.toFixed(3));
    }
  }

  function tick(now) {
    rafId = 0;
    const dt = lastFrame ? Math.min(64, now - lastFrame) : 0;
    lastFrame = now;
    let moved = false;
    const auto = !paused && !uiAberta && items.length > 0;

    if (!dragging && !uiAberta && items.length > 0) {
      if (velocity !== 0) {
        offset += velocity * dt;
        velocity *= Math.pow(FRICTION, dt / 16.6667);
        if (Math.abs(velocity) < 0.004) velocity = 0;
        moved = true;
      }

      if (glide !== 0) {
        const k = 1 - Math.exp(-dt / GLIDE_TAU);
        const stepMove = glide * k;
        offset += stepMove;
        glide -= stepMove;
        if (Math.abs(glide) < 0.05) {
          offset += glide;
          glide = 0;
        }
        moved = true;
      }

      if (auto && velocity === 0 && glide === 0 && now >= resumeAt) {
        offset += cfg.step * AUTO_SPEED_RATIO * (dt / 1000);
        moved = true;
      }
    }

    if (moved || dirty) {
      dirty = false;
      layout();
      syncPaginaAtiva();
    }

    const active = items.length > 0 && (dragging || velocity !== 0 || glide !== 0 || auto);

    if (active) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastFrame = 0;
    }
  }

  function kick() {
    if (!rafId) {
      lastFrame = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function abrirCard(card) {
    const id = card && card.dataset ? card.dataset.id : null;
    if (!id) return;
    if (!window.VitrineUI || typeof window.VitrineUI.abrirProduto !== 'function') return;
    window.VitrineUI.abrirProduto(id, card);
  }

  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (uiAberta || !items.length) return;
    if (e.target && e.target.closest && e.target.closest('.card__fav')) return;

    const alvo = e.target && e.target.closest ? e.target.closest('.card') : null;
    downInfo =
      alvo && !alvo.hasAttribute('data-clone')
        ? { card: alvo, x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }
        : null;

    dragging = true;
    pointerId = e.pointerId;
    lastX = e.clientX;
    lastMoveAt = performance.now();
    velocity = 0;
    glide = 0;

    try {
      ticker.setPointerCapture(pointerId);
    } catch (_) {}

    ticker.classList.add('is-dragging');
    try {
      ticker.focus({ preventScroll: true });
    } catch (_) {}

    e.preventDefault();
    kick();
  }

  function onPointerMove(e) {
    if (!dragging || e.pointerId !== pointerId) return;

    if (downInfo) {
      const dist = Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y);
      if (dist > downInfo.moved) downInfo.moved = dist;
    }

    const dx = e.clientX - lastX;
    if (dx === 0) return;

    const now = performance.now();
    const dt = Math.max(1, now - lastMoveAt);

    velocity = velocity * 0.5 + (-dx / dt) * 0.5;
    offset -= dx;
    lastX = e.clientX;
    lastMoveAt = now;

    dirty = true;
    kick();
  }

  function endDrag(e) {
    if (!dragging) return;
    if (e && e.pointerId !== undefined && e.pointerId !== pointerId) return;

    dragging = false;
    ticker.classList.remove('is-dragging');

    if (pointerId !== null) {
      try {
        if (ticker.hasPointerCapture(pointerId)) {
          ticker.releasePointerCapture(pointerId);
        }
      } catch (_) {}
    }
    pointerId = null;

    const now = performance.now();
    const info = downInfo;
    downInfo = null;

    const clique =
      e && e.type === 'pointerup' && info && info.moved < CLICK_SLOP && now - info.t < 700;

    if (clique) {
      velocity = 0;
      glide = 0;
      resumeAt = now + RESUME_DELAY;
      abrirCard(info.card);
      kick();
      return;
    }

    if (now - lastMoveAt > 90) velocity = 0;
    velocity = clamp(velocity, -MAX_FLICK, MAX_FLICK);
    resumeAt = now + RESUME_DELAY;
    kick();
  }

  function onKeyDown(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || !items.length) return;
    if (e.target && e.target.closest && e.target.closest('.card__fav')) return;

    const card = e.target && e.target.closest ? e.target.closest('.card') : null;
    if (
      card &&
      !card.hasAttribute('data-clone') &&
      (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar')
    ) {
      e.preventDefault();
      velocity = 0;
      glide = 0;
      resumeAt = performance.now() + RESUME_DELAY;
      abrirCard(card);
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      glide += (e.key === 'ArrowRight' ? 1 : -1) * cfg.step;
      resumeAt = performance.now() + 700;
      kick();
      return;
    }

    if (e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      paused = !paused;
      if (!paused) resumeAt = performance.now();
      kick();
    }
  }

  function onWheel(e) {
    if (e.ctrlKey || uiAberta || !items.length) return;
    if (window.scrollY > 2) return;
    if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
      const tr = ticker.getBoundingClientRect();
      const cy = tr.top + tr.height / 2;
      const half = cfg.cardH / 2 + 28;
      if (e.clientY < cy - half || e.clientY > cy + half) return;
    }

    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!delta) return;

    e.preventDefault();
    offset += delta * unit * 0.9;
    velocity = 0;
    glide = 0;
    resumeAt = performance.now() + RESUME_DELAY;
    dirty = true;
    kick();
  }

  function onOverlay(e) {
    const aberta = !!(e.detail && e.detail.aberta);
    if (aberta === uiAberta) return;
    uiAberta = aberta;
    if (aberta) {
      velocity = 0;
      glide = 0;
      downInfo = null;
      if (e.detail && e.detail.painel === 'filtros') {
        sincronizarDrawer();
      }
    } else {
      resumeAt = performance.now() + RESUME_AFTER_PANEL;
    }
    kick();
  }

  let resizeRaf = 0;
  function onResize() {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      applyConfig();
      kick();
    });
  }

  /* ---------- Paginação (5 peças/página) ---------- */
  /* From Uiverse.io by ilkhoeri - https://uiverse.io/ilkhoeri/splendid-mouse-69
   * MIT License, Copyright (c) ilkhoeri (ilkhoeri)
   */
  const paginacaoEl = document.getElementById('paginacao');
  let pagButtons = [];

  function calcularPaginaAtual() {
    if (!items.length || !cfg.step) return 0;
    const n = items.length;
    const idx = ((Math.round(offset / cfg.step) % n) + n) % n;
    return Math.min(totalPaginas - 1, Math.floor(idx / PAGINA_TAMANHO));
  }

  function irParaPagina(p) {
    if (!items.length || !totalPaginas || !period) return;
    const alvo = ((p % totalPaginas) + totalPaginas) % totalPaginas;
    const targetOffset = alvo * PAGINA_TAMANHO * cfg.step;
    const delta = wrap(targetOffset - offset, period);
    velocity = 0;
    glide += delta;
    resumeAt = performance.now() + RESUME_DELAY;
    paginaAtual = alvo;
    aplicarClassesPaginacao();
    kick();
  }

  function aplicarClassesPaginacao() {
    if (!pagButtons.length) return;
    const n = pagButtons.length;
    pagButtons.forEach((btn, i) => {
      const dist = Math.min(Math.abs(i - paginaAtual), n - Math.abs(i - paginaAtual));
      btn.classList.toggle('paginacao__item--ativo', i === paginaAtual);
      btn.classList.toggle('paginacao__item--vizinho', i !== paginaAtual && dist === 1);
      if (i === paginaAtual) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
  }

  function syncPaginaAtiva() {
    if (!totalPaginas) return;
    const p = calcularPaginaAtual();
    if (p !== paginaAtual) {
      paginaAtual = p;
      aplicarClassesPaginacao();
    }
  }

  function renderPaginacao() {
    if (!paginacaoEl) return;
    paginacaoEl.textContent = '';
    pagButtons = [];
    totalPaginas = items.length ? Math.ceil(items.length / PAGINA_TAMANHO) : 0;

    if (!totalPaginas) {
      paginacaoEl.hidden = true;
      return;
    }
    paginacaoEl.hidden = false;
    paginaAtual = 0;

    const ant = document.createElement('button');
    ant.type = 'button';
    ant.className = 'paginacao__seta';
    ant.setAttribute('aria-label', 'Página anterior');
    ant.textContent = '‹';
    ant.addEventListener('click', () => irParaPagina(paginaAtual - 1));

    const lista = document.createElement('div');
    lista.className = 'paginacao__lista';

    for (let i = 0; i < totalPaginas; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'paginacao__item';
      b.textContent = String(i + 1);
      b.setAttribute('aria-label', `Ir para página ${i + 1}`);
      b.addEventListener('click', () => irParaPagina(i));
      lista.appendChild(b);
      pagButtons.push(b);
    }

    const prox = document.createElement('button');
    prox.type = 'button';
    prox.className = 'paginacao__seta';
    prox.setAttribute('aria-label', 'Próxima página');
    prox.textContent = '›';
    prox.addEventListener('click', () => irParaPagina(paginaAtual + 1));

    paginacaoEl.append(ant, lista, prox);
    aplicarClassesPaginacao();
  }

  /* ---------- Dock & Drawer de Filtros ---------- */
  const MAX_PRECO = Math.max(
    100,
    Math.ceil(Math.max(...produtos.map((p) => Number(p.preco) || 0)) / 10) * 10
  );

  const filtroAtivo = {
    categorias: new Set(),
    precoMin: 0,
    precoMax: MAX_PRECO,
    estoque: false,
  };
  let draftFiltro = {
    categorias: new Set(),
    precoMin: 0,
    precoMax: MAX_PRECO,
    estoque: false,
  };

  const dockButtons = document.querySelectorAll('.dock-btn');
  const filtrosDrawer = document.getElementById('filtros');
  const filtroChecks = filtrosDrawer
    ? Array.from(filtrosDrawer.querySelectorAll('input[name="filtro-cat"]'))
    : [];
  const precoMinInput = document.getElementById('filtro-preco-min');
  const precoMaxInput = document.getElementById('filtro-preco-max');
  const precoValorEl = document.getElementById('filtro-preco-valor');
  const precoProgressoEl = document.getElementById('filtro-progresso');
  const estoqueInput = document.getElementById('filtro-estoque');
  const filtrosLimparBtn = document.getElementById('filtros-limpar');
  const filtrosAplicarBtn = document.getElementById('filtros-aplicar');
  const filtrosContadorEl = document.getElementById('filtros-contador');

  if (precoMinInput) {
    precoMinInput.min = '0';
    precoMinInput.max = String(MAX_PRECO);
    precoMinInput.value = '0';
  }
  if (precoMaxInput) {
    precoMaxInput.min = '0';
    precoMaxInput.max = String(MAX_PRECO);
    precoMaxInput.value = String(MAX_PRECO);
  }

  function cardCorresponde(card, f) {
    if (f.categorias.size > 0 && !f.categorias.has(card.dataset.category)) return false;
    const preco = Number(card.dataset.preco) || 0;
    if (preco < f.precoMin || preco > f.precoMax) return false;
    if (f.estoque && card.dataset.estoque === 'false') return false;
    return true;
  }

  function contarComFiltro(f) {
    let total = 0;
    for (const card of allCards) {
      if (cardCorresponde(card, f)) total += 1;
    }
    return total;
  }

  function atualizarDockAtivo() {
    const cats = filtroAtivo.categorias;
    let alvo = null;
    if (cats.size === 0) alvo = 'todos';
    else if (cats.size === 1) alvo = Array.from(cats)[0];
    dockButtons.forEach((b) => {
      b.classList.toggle('active', alvo !== null && b.dataset.category === alvo);
    });
  }

  function atualizarBadgeFiltros() {
    if (!filtrosContadorEl) return;
    let facetas = 0;
    if (filtroAtivo.categorias.size > 0) facetas += 1;
    if (filtroAtivo.precoMin > 0 || filtroAtivo.precoMax < MAX_PRECO) facetas += 1;
    if (filtroAtivo.estoque) facetas += 1;
    filtrosContadorEl.hidden = facetas === 0;
    filtrosContadorEl.textContent = String(facetas);
  }

  function atualizarSliderVisual(f) {
    if (precoValorEl) {
      precoValorEl.textContent = `${precoIntFmt.format(f.precoMin)} – ${precoIntFmt.format(f.precoMax)}`;
    }
    if (precoProgressoEl) {
      const esq = (f.precoMin / MAX_PRECO) * 100;
      const dir = 100 - (f.precoMax / MAX_PRECO) * 100;
      precoProgressoEl.style.left = `${esq}%`;
      precoProgressoEl.style.right = `${dir}%`;
    }
  }

  function atualizarBotaoAplicar(f) {
    if (!filtrosAplicarBtn) return;
    const n = contarComFiltro(f);
    filtrosAplicarBtn.textContent = `Ver ${n} ${n === 1 ? 'resultado' : 'resultados'}`;
  }

  function sincronizarDrawer() {
    draftFiltro = {
      categorias: new Set(filtroAtivo.categorias),
      precoMin: filtroAtivo.precoMin,
      precoMax: filtroAtivo.precoMax,
      estoque: filtroAtivo.estoque,
    };
    filtroChecks.forEach((cb) => {
      cb.checked = draftFiltro.categorias.has(cb.value);
    });
    if (precoMinInput) precoMinInput.value = String(draftFiltro.precoMin);
    if (precoMaxInput) precoMaxInput.value = String(draftFiltro.precoMax);
    if (estoqueInput) estoqueInput.checked = draftFiltro.estoque;
    atualizarSliderVisual(draftFiltro);
    atualizarBotaoAplicar(draftFiltro);
  }

  function filtrarProdutos(f) {
    for (const c of clones) {
      if (c.copy !== 0) c.el.remove();
    }
    clones = [];
    side = -1;

    items = allCards.filter((card) => cardCorresponde(card, f));

    const frag = document.createDocumentFragment();
    items.forEach((card) => {
      card.style.visibility = 'visible';
      frag.appendChild(card);
    });
    stage.textContent = '';
    stage.appendChild(frag);
    vazioMsg.hidden = items.length > 0;

    offset = 0;
    velocity = 0;
    glide = 0;
    resumeAt = performance.now() + RESUME_AFTER_PANEL;
    applyConfig();
    layout();
    renderPaginacao();
    atualizarDockAtivo();
    atualizarBadgeFiltros();
    kick();
  }

  dockButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.category || 'todos';
      filtroAtivo.categorias.clear();
      if (cat !== 'todos') filtroAtivo.categorias.add(cat);
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      filtrarProdutos(filtroAtivo);
    });
  });

  filtroChecks.forEach((cb) => {
    cb.addEventListener('change', () => {
      if (cb.checked) draftFiltro.categorias.add(cb.value);
      else draftFiltro.categorias.delete(cb.value);
      atualizarBotaoAplicar(draftFiltro);
    });
  });

  if (precoMinInput) {
    precoMinInput.addEventListener('input', () => {
      let val = Number(precoMinInput.value);
      if (val > draftFiltro.precoMax) {
        val = draftFiltro.precoMax;
        precoMinInput.value = String(val);
      }
      draftFiltro.precoMin = val;
      atualizarSliderVisual(draftFiltro);
      atualizarBotaoAplicar(draftFiltro);
    });
  }

  if (precoMaxInput) {
    precoMaxInput.addEventListener('input', () => {
      let val = Number(precoMaxInput.value);
      if (val < draftFiltro.precoMin) {
        val = draftFiltro.precoMin;
        precoMaxInput.value = String(val);
      }
      draftFiltro.precoMax = val;
      atualizarSliderVisual(draftFiltro);
      atualizarBotaoAplicar(draftFiltro);
    });
  }

  if (estoqueInput) {
    estoqueInput.addEventListener('change', () => {
      draftFiltro.estoque = estoqueInput.checked;
      atualizarBotaoAplicar(draftFiltro);
    });
  }

  if (filtrosLimparBtn) {
    filtrosLimparBtn.addEventListener('click', () => {
      filtroAtivo.categorias.clear();
      filtroAtivo.precoMin = 0;
      filtroAtivo.precoMax = MAX_PRECO;
      filtroAtivo.estoque = false;
      sincronizarDrawer();
      filtrarProdutos(filtroAtivo);
    });
  }

  if (filtrosAplicarBtn) {
    filtrosAplicarBtn.addEventListener('click', () => {
      filtroAtivo.categorias = new Set(draftFiltro.categorias);
      filtroAtivo.precoMin = draftFiltro.precoMin;
      filtroAtivo.precoMax = draftFiltro.precoMax;
      filtroAtivo.estoque = draftFiltro.estoque;
      filtrarProdutos(filtroAtivo);
      if (window.VitrineUI && typeof window.VitrineUI.fechar === 'function') {
        window.VitrineUI.fechar();
      }
    });
  }

  applyConfig();
  layout();
  renderPaginacao();
  sincronizarDrawer();

  ticker.addEventListener('change', (e) => {
    const input = e.target;
    if (!input || !input.classList || !input.classList.contains('card__fav-input')) return;
    const card = input.closest('.card');
    const id = card && card.dataset ? card.dataset.id : null;
    if (!id) return;
    const marcado = input.checked;
    if (marcado) favSet.add(id);
    else favSet.delete(id);
    salvarFavs();
    stage.querySelectorAll(`.card[data-id="${CSS.escape(id)}"] .card__fav-input`).forEach((cb) => {
      if (cb !== input) cb.checked = marcado;
    });
  });

  ticker.addEventListener('pointerdown', onPointerDown);
  ticker.addEventListener('pointermove', onPointerMove);
  ticker.addEventListener('pointerup', endDrag);
  ticker.addEventListener('pointercancel', endDrag);
  ticker.addEventListener('lostpointercapture', endDrag);
  ticker.addEventListener('dragstart', (e) => e.preventDefault());
  ticker.addEventListener('keydown', onKeyDown);
  ticker.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('resize', onResize);
  document.addEventListener('vitrine:overlay', onOverlay);

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', (e) => {
      if (e.matches) paused = true;
      kick();
    });
  }

  requestAnimationFrame(() => {
    ticker.classList.add('is-ready');
    dirty = true;
    kick();
  });
})();
