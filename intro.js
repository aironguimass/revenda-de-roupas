(() => {
  'use strict';

  const html = document.documentElement;
  const intro = document.getElementById('intro');
  const video = document.getElementById('intro-video');
  const marca = document.getElementById('intro-marca');
  const logo = document.querySelector('.logo-topo');
  const app = document.getElementById('app');

  if (!intro || !marca) {
    html.classList.remove('intro-ativo');
    return;
  }

  const CORTE = 1.5;
  const FLY_MS = 1050;
  const RAZAO = 360 / 96;
  let params = null;
  try {
    params = new URLSearchParams(location.search);
  } catch (_) {}
  const skip = !!(params && (params.get('intro') === '0' || params.get('intro') === 'false'));

  let revelado = false;
  let uiMostrada = false;
  let iniciado = false;
  let voando = false;
  let vooFeito = false;
  let videoFim = false;
  let timers = [];
  let forcaTimer = 0;
  let cancelarRelogio = null;
  let sincronizarVideo = null;

  function atraso(ms, fn) {
    timers.push(setTimeout(fn, ms));
  }

  function limparTimers() {
    timers.forEach(clearTimeout);
    timers = [];
    clearTimeout(forcaTimer);
    if (cancelarRelogio) {
      cancelarRelogio();
      cancelarRelogio = null;
    }
  }

  function pular() {
    limparTimers();
    revelado = true;
    html.classList.remove('intro-ativo');
    if (app) app.inert = false;
    window.removeEventListener('resize', onResize);
    if (intro.parentNode) intro.remove();
  }

  if (skip) {
    pular();
    return;
  }

  if (app) app.inert = true;

  const geo = {
    endW: 135,
    endH: 36,
    endX: 0,
    endY: 0,
    startW: 520,
    startH: 520 / RAZAO,
    startX: 0,
    startY: 0,
  };

  function medir() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const lr = logo ? logo.getBoundingClientRect() : null;
    if (lr && lr.height > 0) {
      geo.endH = lr.height;
      geo.endW = lr.width > 0 ? lr.width : lr.height * RAZAO;
      geo.endY = lr.top;
      geo.endX = lr.width > 0 ? lr.left : (vw - geo.endW) / 2;
    } else {
      const mobile = vw <= 600;
      geo.endH = mobile ? 28 : 36;
      geo.endW = geo.endH * RAZAO;
      geo.endX = (vw - geo.endW) / 2;
      geo.endY = mobile ? 16 : 18;
    }
    geo.startW = Math.max(180, Math.min(vw * 0.7, 560, vh * 0.34 * RAZAO));
    geo.startH = geo.startW / RAZAO;
    geo.startX = (vw - geo.startW) / 2;
    geo.startY = (vh - geo.startH) / 2;
  }

  function posicionarInicio() {
    if (!geo.endW || !geo.endH) return;
    marca.style.width = `${geo.endW}px`;
    marca.style.height = `${geo.endH}px`;
    marca.style.transition = 'none';
    marca.style.transform = `translate(${geo.startX}px, ${geo.startY}px) scale(${geo.startW / geo.endW})`;
  }

  const FONTE_W = 848;
  const FONTE_H = 480;
  const RECORTE = { x0: 0.06, x1: 0.8, y0: 0.103, y1: 0.92 };

  function posicionarVideo() {
    if (!video) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cw = (RECORTE.x1 - RECORTE.x0) * FONTE_W;
    const ch = (RECORTE.y1 - RECORTE.y0) * FONTE_H;
    const s = Math.max(vw / cw, vh / ch);
    const visW = vw / (FONTE_W * s);
    const visLeft = Math.min(RECORTE.x1 - visW, Math.max(RECORTE.x0, 0.5 - visW / 2));
    const visH = vh / (FONTE_H * s);
    const visTop = Math.min(RECORTE.y1 - visH, Math.max(RECORTE.y0, 0.5 - visH / 2));
    video.style.width = `${FONTE_W * s}px`;
    video.style.height = `${FONTE_H * s}px`;
    video.style.left = `${vw / 2 - (visLeft + visW / 2) * FONTE_W * s}px`;
    video.style.top = `${vh / 2 - (visTop + visH / 2) * FONTE_H * s}px`;
    video.classList.add('intro__video--pronto');
  }

  function onResize() {
    if (revelado || voando) return;
    medir();
    posicionarInicio();
    posicionarVideo();
  }

  medir();
  posicionarInicio();
  posicionarVideo();
  window.addEventListener('resize', onResize);
  if (logo && !logo.complete) {
    logo.addEventListener(
      'load',
      () => {
        if (!revelado && !voando) {
          medir();
          posicionarInicio();
        }
      },
      { once: true }
    );
  }

  function mostrarUi() {
    if (uiMostrada || revelado) return;
    uiMostrada = true;
    html.classList.remove('intro-ativo');
    html.classList.add('intro-revelar');
    if (app) app.inert = false;
  }

  function voar() {
    if (revelado || voando) return;
    voando = true;
    mostrarUi();
    medir();
    marca.style.transition = `transform ${FLY_MS}ms cubic-bezier(0.72, 0.02, 0.2, 1)`;
    void marca.offsetWidth;
    marca.style.transform = `translate(${geo.endX}px, ${geo.endY}px) scale(1)`;
    atraso(FLY_MS + 20, () => {
      vooFeito = true;
      talvezRevelar();
    });
  }

  function revelar() {
    if (revelado) return;
    revelado = true;
    limparTimers();
    window.removeEventListener('resize', onResize);
    mostrarUi();
    intro.classList.add('intro--revelar');
    setTimeout(() => {
      if (intro && intro.parentNode) intro.remove();
    }, 700);
  }

  function talvezRevelar() {
    if (revelado) return;
    if (vooFeito && (videoFim || !video)) revelar();
  }

  function monitorarVideo() {
    const dur = video.duration;
    const alvoVoo = Math.max(CORTE + 0.6, dur - FLY_MS / 1000);
    const partida = Math.min(video.currentTime || CORTE, dur);
    const t0 = performance.now();
    let ativo = true;
    let raf = 0;
    let intervalo = 0;

    const relogio = () => Math.min(dur, partida + (performance.now() - t0) / 1000);

    const tick = () => {
      if (!ativo || revelado) return;
      const ct = document.hidden ? Math.max(video.currentTime || 0, relogio()) : video.currentTime;
      if (!voando && ct >= alvoVoo) {
        intro.classList.add('intro--fim');
        voar();
      }
      if (vooFeito && !videoFim && (video.ended || ct >= dur - 0.02)) {
        videoFim = true;
        talvezRevelar();
      }
    };

    const animar = () => {
      if (!ativo || revelado) return;
      tick();
      if (!revelado) raf = requestAnimationFrame(animar);
    };

    sincronizarVideo = () => {
      if (!ativo || revelado) return;
      const v = relogio();
      if (v >= dur - 0.02) {
        if (!voando) {
          intro.classList.add('intro--fim');
          voar();
        }
        vooFeito = true;
        videoFim = true;
        revelar();
        return;
      }
      if (!video.ended && Math.abs(video.currentTime - v) > 0.25) {
        try {
          video.currentTime = Math.max(0, v);
        } catch (_) {}
      }
      if (video.paused && !video.ended) {
        try {
          const p = video.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_) {}
      }
      tick();
    };

    cancelarRelogio = () => {
      ativo = false;
      cancelAnimationFrame(raf);
      clearInterval(intervalo);
      video.removeEventListener('timeupdate', tick);
      sincronizarVideo = null;
    };

    video.addEventListener('timeupdate', tick);
    intervalo = setInterval(tick, 120);
    raf = requestAnimationFrame(animar);

    forcaTimer = setTimeout(
      () => {
        if (revelado) return;
        vooFeito = true;
        videoFim = true;
        revelar();
      },
      Math.max(1800, (dur - CORTE) * 1000) + 2500
    );
  }

  function agendarVoo() {
    const totalMs = 3540;
    const vooInicio = totalMs - FLY_MS;
    atraso(vooInicio, () => {
      intro.classList.add('intro--fim');
      voar();
    });
    forcaTimer = setTimeout(() => {
      if (revelado) return;
      vooFeito = true;
      videoFim = true;
      revelar();
    }, totalMs + 1400);
  }

  function iniciar() {
    if (iniciado || revelado) return;
    iniciado = true;
    atraso(60, () => intro.classList.add('intro--letras'));
    if (
      video &&
      !videoFalhou &&
      video.readyState >= 1 &&
      Number.isFinite(video.duration) &&
      video.duration > CORTE + 0.5
    ) {
      monitorarVideo();
    } else {
      agendarVoo();
    }
  }

  let videoFalhou = false;

  if (!video) {
    videoFalhou = true;
    videoFim = true;
    iniciar();
    return;
  }

  let arrancou = false;

  function arrancar() {
    if (arrancou || revelado) return;
    arrancou = true;
    iniciar();
  }

  function falharVideo() {
    if (revelado) return;
    videoFalhou = true;
    video.style.display = 'none';
    intro.classList.remove('intro--video');
    videoFim = true;
    arrancar();
    talvezRevelar();
  }

  function tentarTocar() {
    if (revelado || arrancou) return;
    const comecar = () => {
      if (revelado || arrancou) return;
      intro.classList.add('intro--video');
      let p;
      try {
        p = video.play();
      } catch (_) {
        falharVideo();
        return;
      }
      if (p && typeof p.catch === 'function') {
        p.catch(() => falharVideo());
      }
      setTimeout(() => {
        if (!arrancou && !revelado) arrancar();
      }, 600);
    };

    if (video.readyState >= 1) {
      if (Math.abs(video.currentTime - CORTE) > 0.06) {
        let feito = false;
        const onSeek = () => {
          if (feito) return;
          feito = true;
          comecar();
        };
        video.addEventListener('seeked', onSeek, { once: true });
        try {
          video.currentTime = CORTE;
        } catch (_) {
          onSeek();
          return;
        }
        setTimeout(() => {
          if (!feito && !revelado) onSeek();
        }, 500);
      } else {
        comecar();
      }
    }
  }

  function retomarAoVoltar() {
    if (document.visibilityState !== 'visible') return;
    if (revelado || videoFalhou || !video || !iniciado) return;
    if (sincronizarVideo) {
      sincronizarVideo();
      return;
    }
    if (video.paused && !video.ended && video.readyState >= 2) {
      try {
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {}
    }
  }

  document.addEventListener('visibilitychange', retomarAoVoltar);
  window.addEventListener('pageshow', retomarAoVoltar);

  video.addEventListener('playing', arrancar, { once: true });
  video.addEventListener('ended', () => {
    videoFim = true;
    talvezRevelar();
  });
  video.addEventListener('error', falharVideo, { once: true });

  if (video.readyState >= 1) tentarTocar();
  else video.addEventListener('loadedmetadata', tentarTocar, { once: true });

  setTimeout(() => {
    if (!arrancou && !revelado) falharVideo();
  }, 3000);
})();
