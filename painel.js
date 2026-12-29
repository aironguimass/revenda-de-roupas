(() => {
  'use strict';

  const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const CHAVE = 'vitrine:carrinho';
  const bruto = Array.isArray(window.PRODUTOS) ? window.PRODUTOS : [];

  const produtos = bruto.map((p) => {
    const cores = Array.isArray(p.cores)
      ? p.cores.filter((c) => c && Array.isArray(c.fotos) && c.fotos.length)
      : [];
    return {
      ...p,
      cores: cores.length ? cores : [{ nome: 'Padrão', fotos: [{ src: p.capa, papel: 'Frente' }] }],
    };
  });
  const porId = new Map(produtos.map((p) => [p.id, p]));

  const app = document.getElementById('app');
  const painel = document.getElementById('painel');
  const carrinho = document.getElementById('carrinho');
  const favoritos = document.getElementById('favoritos');
  const filtros = document.getElementById('filtros');
  if (!painel || !carrinho) return;

  const botaoSacola = document.getElementById('abrir-carrinho');
  const botaoFavoritos = document.getElementById('abrir-favoritos');
  const botaoFiltros = document.getElementById('abrir-filtros');
  const contador = document.getElementById('carrinho-contador');
  const favContador = document.getElementById('favoritos-contador');

  const nomeEl = document.getElementById('nome');
  const precoEl = document.getElementById('preco');
  const blocoCores = document.getElementById('bloco-cores');
  const coresEl = document.getElementById('cores');
  const fotoBtn = document.getElementById('foto-btn');
  const fotoImg = document.getElementById('foto');
  const fotoSelo = document.getElementById('foto-selo');
  const miniaturasEl = document.getElementById('miniaturas');
  const botaoAdd = document.getElementById('adicionar');
  const botaoVerSacola = document.getElementById('ver-carrinho');

  const resumoEl = document.getElementById('carrinho-resumo');
  const itensEl = document.getElementById('carrinho-itens');
  const vazioEl = document.getElementById('carrinho-vazio');
  const rodapeEl = document.getElementById('carrinho-rodape');
  const totalEl = document.getElementById('carrinho-total');
  const botaoLimpar = document.getElementById('carrinho-limpar');
  const favResumoEl = document.getElementById('favoritos-resumo');
  const favItensEl = document.getElementById('favoritos-itens');
  const favVazioEl = document.getElementById('favoritos-vazio');
  const favRodapeEl = document.getElementById('favoritos-rodape');
  const favLimparBtn = document.getElementById('favoritos-limpar');
  const fecharDetalhes = painel.querySelector('.painel__fechar');
  const botaoVoltarFav = document.getElementById('voltar-favoritos');
  const toastEl = document.getElementById('toast');

  let atual = null;
  let aberto = null;
  let origem = null;
  let retornoProduto = null;
  let timerAdd = 0;
  let timerToast = 0;

  function aplicarRetornoProduto() {
    const deFavoritos = retornoProduto === 'favoritos';
    if (fecharDetalhes) fecharDetalhes.hidden = deFavoritos;
    if (botaoVoltarFav) botaoVoltarFav.hidden = !deFavoritos;
  }

  function criar(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function centavos(valor) {
    return Math.round(Number(valor) * 100) || 0;
  }

  function textoPreco(valorCentavos) {
    return fmt.format(valorCentavos / 100);
  }

  /* ---------- Sacola (localStorage) ---------- */

  function carregar() {
    let arr;
    try {
      const raw = localStorage.getItem(CHAVE);
      if (!raw) return [];
      arr = JSON.parse(raw);
    } catch (_) {
      return [];
    }
    if (!Array.isArray(arr)) return [];
    const saida = [];
    for (const item of arr) {
      if (!item || typeof item.id !== 'string') continue;
      const produto = porId.get(item.id);
      if (!produto) continue;
      const cor = produto.cores.find((c) => c.nome === item.cor) || produto.cores[0];
      let qtd = Math.floor(Number(item.qtd));
      if (!Number.isFinite(qtd) || qtd < 1) continue;
      qtd = Math.min(99, qtd);
      const existente = saida.find((i) => i.id === produto.id && i.cor === cor.nome);
      if (existente) existente.qtd = Math.min(99, existente.qtd + qtd);
      else saida.push({ id: produto.id, cor: cor.nome, qtd });
    }
    return saida;
  }

  function salvar(itens) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch (_) {}
  }

  function resumoItens(itens) {
    let totalQtd = 0;
    let totalCent = 0;
    for (const item of itens) {
      const produto = porId.get(item.id);
      if (!produto) continue;
      totalQtd += item.qtd;
      totalCent += centavos(produto.preco) * item.qtd;
    }
    return { totalQtd, totalCent };
  }

  function atualizarSacola() {
    const itens = carregar();
    const { totalQtd } = resumoItens(itens);

    if (contador) {
      contador.hidden = totalQtd === 0;
      contador.textContent = String(totalQtd);
    }
    if (botaoSacola) {
      botaoSacola.setAttribute(
        'aria-label',
        totalQtd
          ? `Abrir carrinho, ${totalQtd} ${totalQtd === 1 ? 'item' : 'itens'}`
          : 'Abrir carrinho, vazio'
      );
    }
    if (botaoVerSacola) {
      botaoVerSacola.hidden = totalQtd === 0;
      botaoVerSacola.textContent = `Ver carrinho (${totalQtd})`;
    }
    renderCarrinho(itens);
  }

  /* From Uiverse.io by vinodjangid07 - https://uiverse.io/vinodjangid07/light-cobra-86
   * MIT License, Copyright (c) vinodjangid07 (Vinod Jangid), vinodjangid07 (Vinod Jangid)
   */
  let lixeiraSeq = 0;
  function criarBotaoLixeira(idx, nome) {
    const btn = criar('button', 'item__lixeira');
    btn.type = 'button';
    btn.dataset.acao = 'remover';
    btn.dataset.idx = String(idx);
    btn.setAttribute('aria-label', `Remover ${nome} do carrinho`);
    const uid = ++lixeiraSeq;
    const topId = `lixeira-top-${uid}`;
    const botId = `lixeira-bot-${uid}`;
    btn.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 69 14" class="item__lixeira-icone item__lixeira-topo" aria-hidden="true">' +
      `<g clip-path="url(#${topId})">` +
      '<path fill="black" d="M20.8232 2.62734L19.9948 4.21304C19.8224 4.54309 19.4808 4.75 19.1085 4.75H4.92857C2.20246 4.75 0 6.87266 0 9.5C0 12.1273 2.20246 14.25 4.92857 14.25H64.0714C66.7975 14.25 69 12.1273 69 9.5C69 6.87266 66.7975 4.75 64.0714 4.75H49.8915C49.5192 4.75 49.1776 4.54309 49.0052 4.21305L48.1768 2.62734C47.3451 1.00938 45.6355 0 43.7719 0H25.2281C23.3645 0 21.6549 1.00938 20.8232 2.62734ZM64.0023 20.0648C64.0397 19.4882 63.5822 19 63.0044 19H5.99556C5.4178 19 4.96025 19.4882 4.99766 20.0648L8.19375 69.3203C8.44018 73.0758 11.6746 76 15.5712 76H53.4288C57.3254 76 60.5598 73.0758 60.8062 69.3203L64.0023 20.0648Z"></path>' +
      '</g>' +
      `<defs><clipPath id="${topId}"><rect fill="white" height="14" width="69"></rect></clipPath></defs>` +
      '</svg>' +
      '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 69 57" class="item__lixeira-icone item__lixeira-base" aria-hidden="true">' +
      `<g clip-path="url(#${botId})">` +
      '<path fill="black" d="M20.8232 -16.3727L19.9948 -14.787C19.8224 -14.4569 19.4808 -14.25 19.1085 -14.25H4.92857C2.20246 -14.25 0 -12.1273 0 -9.5C0 -6.8727 2.20246 -4.75 4.92857 -4.75H64.0714C66.7975 -4.75 69 -6.8727 69 -9.5C69 -12.1273 66.7975 -14.25 64.0714 -14.25H49.8915C49.5192 -14.25 49.1776 -14.4569 49.0052 -14.787L48.1768 -16.3727C47.3451 -17.9906 45.6355 -19 43.7719 -19H25.2281C23.3645 -19 21.6549 -17.9906 20.8232 -16.3727ZM64.0023 1.0648C64.0397 0.4882 63.5822 0 63.0044 0H5.99556C5.4178 0 4.96025 0.4882 4.99766 1.0648L8.19375 50.3203C8.44018 54.0758 11.6746 57 15.5712 57H53.4288C57.3254 57 60.5598 54.0758 60.8062 50.3203L64.0023 1.0648Z"></path>' +
      '</g>' +
      `<defs><clipPath id="${botId}"><rect fill="white" height="57" width="69"></rect></clipPath></defs>` +
      '</svg>';
    return btn;
  }

  function renderCarrinho(itens) {
    if (!itensEl) return;
    const { totalQtd, totalCent } = resumoItens(itens);
    itensEl.textContent = '';

    itens.forEach((item, idx) => {
      const produto = porId.get(item.id);
      if (!produto) return;
      const cor = produto.cores.find((c) => c.nome === item.cor) || produto.cores[0];
      const foto = (cor.fotos[0] && cor.fotos[0].src) || produto.capa;
      const precoCent = centavos(produto.preco);

      const li = criar('li', 'item');

      const img = criar('img', 'item__foto');
      img.src = foto;
      img.alt = `${produto.nome} — ${cor.nome}`;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.draggable = false;

      const info = criar('div', 'item__info');

      const topo = criar('div', 'item__topo');
      topo.append(
        criar('p', 'item__nome', produto.nome),
        criar('p', 'item__subtotal', textoPreco(precoCent * item.qtd))
      );

      const corEl = criar('p', 'item__cor', `Cor: ${cor.nome} · ${textoPreco(precoCent)} cada`);

      const acoes = criar('div', 'item__acoes');
      const qtd = criar('div', 'qtd');

      const menos = criar('button', '', '−');
      menos.type = 'button';
      menos.dataset.acao = 'menos';
      menos.dataset.idx = String(idx);
      menos.setAttribute('aria-label', `Diminuir quantidade de ${produto.nome}`);

      const num = criar('span', '', String(item.qtd));

      const mais = criar('button', '', '+');
      mais.type = 'button';
      mais.dataset.acao = 'mais';
      mais.dataset.idx = String(idx);
      mais.setAttribute('aria-label', `Aumentar quantidade de ${produto.nome}`);

      qtd.append(menos, num, mais);

      const remover = criarBotaoLixeira(idx, produto.nome);

      acoes.append(qtd, remover);
      info.append(topo, corEl, acoes);
      li.append(img, info);
      itensEl.appendChild(li);
    });

    const vazio = itens.length === 0;
    itensEl.hidden = vazio;
    if (vazioEl) vazioEl.hidden = !vazio;
    if (rodapeEl) rodapeEl.hidden = vazio;
    if (totalEl) totalEl.textContent = textoPreco(totalCent);
    if (resumoEl) {
      resumoEl.textContent = vazio
        ? 'Nenhuma peça ainda'
        : `${totalQtd} ${totalQtd === 1 ? 'item' : 'itens'} no carrinho`;
    }
  }

  function mostrarToast(mensagem) {
    if (!toastEl) return;
    toastEl.textContent = mensagem;
    toastEl.classList.add('toast--visivel');
    clearTimeout(timerToast);
    timerToast = setTimeout(() => toastEl.classList.remove('toast--visivel'), 2400);
  }

  /* ---------- Painel do produto ---------- */

  function preload(produto) {
    for (const cor of produto.cores) {
      for (const foto of cor.fotos) {
        const img = new Image();
        img.decoding = 'async';
        img.src = foto.src;
      }
    }
  }

  function selecionarCor(idx) {
    if (!atual) return;
    const total = atual.produto.cores.length;
    const proximo = ((idx % total) + total) % total;
    atual.corIdx = proximo;
    atual.fotoIdx = 0;
    renderCores();
    renderMiniaturas();
    renderFoto();
    if (coresEl) {
      const selecionado = coresEl.querySelector('[aria-checked="true"]');
      if (selecionado) selecionado.focus({ preventScroll: true });
    }
  }

  function renderCores() {
    if (!blocoCores || !coresEl || !atual) return;
    const { produto, corIdx } = atual;
    coresEl.textContent = '';
    if (produto.cores.length <= 1) {
      blocoCores.hidden = true;
      return;
    }
    blocoCores.hidden = false;
    produto.cores.forEach((cor, i) => {
      const b = criar('button', 'cor', cor.nome);
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(i === corIdx));
      b.tabIndex = i === corIdx ? 0 : -1;
      b.addEventListener('click', () => {
        if (!atual || atual.corIdx === i) return;
        selecionarCor(i);
      });
      b.addEventListener('keydown', (e) => {
        const passo =
          e.key === 'ArrowRight' || e.key === 'ArrowDown'
            ? 1
            : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
              ? -1
              : 0;
        if (!passo) return;
        e.preventDefault();
        selecionarCor(corIdx + passo);
      });
      coresEl.appendChild(b);
    });
  }

  function preencherMiniaturas(container, cor) {
    if (!container) return;
    container.textContent = '';
    container.hidden = cor.fotos.length <= 1;
    if (cor.fotos.length <= 1) return;
    cor.fotos.forEach((foto, i) => {
      const b = criar('button', 'miniatura');
      b.type = 'button';
      b.dataset.idx = String(i);
      b.setAttribute('aria-label', `${foto.papel} — foto ${i + 1} de ${cor.fotos.length}`);
      const img = criar('img');
      img.src = foto.src;
      img.alt = '';
      img.draggable = false;
      img.loading = 'lazy';
      img.decoding = 'async';
      b.appendChild(img);
      b.addEventListener('click', () => {
        if (!atual) return;
        atual.fotoIdx = i;
        renderFoto();
      });
      container.appendChild(b);
    });
  }

  function renderMiniaturas() {
    if (!atual) return;
    const cor = atual.produto.cores[atual.corIdx];
    preencherMiniaturas(miniaturasEl, cor);
    if (zoomThumbsEl) {
      preencherMiniaturas(zoomThumbsEl, cor);
      zoomThumbsEl.hidden = cor.fotos.length <= 1;
    }
  }

  function renderFoto() {
    if (!atual || !fotoImg || !fotoBtn) return;
    const cor = atual.produto.cores[atual.corIdx];
    const fotos = cor.fotos;
    const foto = fotos[atual.fotoIdx] || fotos[0];
    if (!foto) return;
    atual.fotoIdx = Math.max(0, fotos.indexOf(foto));

    if (fotoImg.getAttribute('src') !== foto.src) fotoImg.src = foto.src;
    fotoImg.alt = `${atual.produto.nome} — ${foto.papel}`;

    const iFrente = fotos.findIndex((f) => f.papel === 'Frente');
    const iCostas = fotos.findIndex((f) => f.papel === 'Costas');
    const alternavel = iFrente !== -1 && iCostas !== -1 && iFrente !== iCostas;
    const ehCostas = foto.papel === 'Costas';
    const seloTexto = alternavel
      ? ehCostas
        ? 'Costas · toque para ver a frente'
        : `${foto.papel} · toque para ver as costas`
      : '';

    fotoBtn.classList.toggle('galeria__principal--alternavel', alternavel);
    if (!alternavel) {
      fotoBtn.setAttribute('aria-disabled', 'true');
      fotoBtn.setAttribute('aria-label', `${atual.produto.nome} — ${foto.papel}`);
      if (fotoSelo) fotoSelo.hidden = true;
    } else {
      fotoBtn.removeAttribute('aria-disabled');
      fotoBtn.setAttribute(
        'aria-label',
        ehCostas ? 'Costas. Toque para ver a frente.' : `${foto.papel}. Toque para ver as costas.`
      );
      if (fotoSelo) {
        fotoSelo.hidden = false;
        fotoSelo.textContent = seloTexto;
      }
    }

    atualizarZoomFoto(foto.src, alternavel, seloTexto);

    [miniaturasEl, zoomThumbsEl].forEach((cont) => {
      if (!cont) return;
      cont.querySelectorAll('.miniatura').forEach((t, i) => {
        if (i === atual.fotoIdx) t.setAttribute('aria-current', 'true');
        else t.removeAttribute('aria-current');
      });
    });
  }

  function alternarFrenteCostas() {
    if (!atual) return;
    const fotos = atual.produto.cores[atual.corIdx].fotos;
    const iFrente = fotos.findIndex((f) => f.papel === 'Frente');
    const iCostas = fotos.findIndex((f) => f.papel === 'Costas');
    if (iFrente === -1 || iCostas === -1 || iFrente === iCostas) return;
    const fotoAtual = fotos[atual.fotoIdx] || fotos[0];
    atual.fotoIdx = fotoAtual && fotoAtual.papel === 'Costas' ? iFrente : iCostas;
    renderFoto();
  }

  function abrirProduto(id, origemEl, retorno) {
    const produto = porId.get(id);
    if (!produto) return;

    retornoProduto = retorno === 'favoritos' ? 'favoritos' : null;
    aplicarRetornoProduto();

    atual = { produto, corIdx: 0, fotoIdx: 0 };
    if (nomeEl) nomeEl.textContent = produto.nome;
    if (precoEl) precoEl.textContent = textoPreco(centavos(produto.preco));
    if (botaoAdd) {
      clearTimeout(timerAdd);
      botaoAdd.textContent = 'Adicionar ao carrinho';
    }

    const scroll = painel.querySelector('.painel__scroll');
    if (scroll) scroll.scrollTop = 0;

    preload(produto);
    abrirZoom(origemEl, (produto.cores[0] && produto.cores[0].fotos[0] && produto.cores[0].fotos[0].src) || produto.capa);
    renderCores();
    renderMiniaturas();
    renderFoto();
    abrir('painel', origemEl);
  }

  function adicionar() {
    if (!atual) return;
    const { produto, corIdx } = atual;
    const cor = produto.cores[corIdx];
    const itens = carregar();
    const existente = itens.find((i) => i.id === produto.id && i.cor === cor.nome);
    if (existente) existente.qtd = Math.min(99, existente.qtd + 1);
    else itens.push({ id: produto.id, cor: cor.nome, qtd: 1 });

    salvar(itens);
    atualizarSacola();

    if (botaoAdd) {
      botaoAdd.textContent = 'Adicionado ✓';
      clearTimeout(timerAdd);
      timerAdd = setTimeout(() => {
        botaoAdd.textContent = 'Adicionar ao carrinho';
      }, 1500);
    }
    mostrarToast(`${produto.nome} adicionado ao carrinho`);
  }

  /* ---------- Carrinho: ações ---------- */

  function limparSacola() {
    if (!carregar().length) return;
    salvar([]);
    atualizarSacola();
    mostrarToast('Carrinho limpo');
    const fecharBtn = carrinho.querySelector('.painel__fechar');
    if (fecharBtn) fecharBtn.focus({ preventScroll: true });
  }

  /* ---------- Card Zoom (FLIP) ---------- */

  let zoomEl = null;
  let zoomBtnEl = null;
  let zoomSeloEl = null;
  let zoomThumbsEl = null;
  let zoomOrigem = null;
  let zoomTimer = 0;

  function alvoZoom() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw <= 480;
    const panelW = mobile ? vw : Math.min(460, vw);
    const freeW = vw - panelW;
    const porBaixo = mobile || freeW < 320;
    if (!porBaixo) {
      const maxW = Math.max(180, freeW - 48);
      const maxH = Math.min(vh * 0.68, vh - 160);
      const h = Math.min(maxH, maxW / 0.75);
      const w = h * 0.75;
      const top = Math.max(24, (vh - (h + 96)) / 2);
      return {
        porBaixo: false,
        w,
        h,
        left: (freeW - w) / 2,
        top,
        freeW,
      };
    }
    const w = Math.min(vw * 0.76, vh * 0.7 * 0.75);
    const h = w / 0.75;
    return {
      porBaixo: true,
      w,
      h,
      left: (vw - w) / 2,
      top: (vh - h) / 2,
      freeW,
    };
  }

  function abrirZoom(origemEl, src) {
    clearTimeout(zoomTimer);
    if (zoomEl) {
      zoomEl.remove();
      zoomEl = null;
    }
    if (zoomThumbsEl) {
      zoomThumbsEl.remove();
      zoomThumbsEl = null;
    }
    zoomBtnEl = null;
    zoomSeloEl = null;

    const alvo = alvoZoom();
    painel.classList.toggle('painel--sem-galeria', !alvo.porBaixo);

    const frame = origemEl && origemEl.querySelector ? origemEl.querySelector('.card__frame') : null;
    if (!frame || !src) {
      painel.classList.remove('painel--sem-galeria');
      return;
    }
    const from = frame.getBoundingClientRect();
    if (!from.width || !from.height) {
      painel.classList.remove('painel--sem-galeria');
      return;
    }

    zoomOrigem = frame;
    const el = document.createElement('div');
    el.className = 'card-zoom';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card-zoom__btn';
    btn.addEventListener('click', alternarFrenteCostas);

    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.draggable = false;

    const selo = document.createElement('span');
    selo.className = 'galeria__selo';
    selo.hidden = true;

    btn.append(img, selo);
    el.appendChild(btn);
    zoomBtnEl = btn;
    zoomSeloEl = selo;

    if (alvo.porBaixo) {
      el.classList.add('card-zoom--por-baixo');
      el.setAttribute('aria-hidden', 'true');
    }

    el.style.left = `${from.left}px`;
    el.style.top = `${from.top}px`;
    el.style.width = `${from.width}px`;
    el.style.height = `${from.height}px`;
    document.body.appendChild(el);
    zoomEl = el;

    if (!alvo.porBaixo) {
      const thumbs = document.createElement('div');
      thumbs.className = 'card-zoom-miniaturas';
      thumbs.setAttribute('role', 'group');
      thumbs.setAttribute('aria-label', 'Fotos da peça');
      thumbs.style.left = `${alvo.freeW / 2}px`;
      thumbs.style.top = `${alvo.top + alvo.h + 14}px`;
      thumbs.style.maxWidth = `${Math.max(200, alvo.freeW - 48)}px`;
      thumbs.hidden = true;
      document.body.appendChild(thumbs);
      zoomThumbsEl = thumbs;
      requestAnimationFrame(() => thumbs.classList.add('aberto'));
    }

    void el.offsetWidth;
    el.classList.add('aberto');
    el.style.left = `${alvo.left}px`;
    el.style.top = `${alvo.top}px`;
    el.style.width = `${alvo.w}px`;
    el.style.height = `${alvo.h}px`;
  }

  function atualizarZoomFoto(src, alternavel, seloTexto) {
    if (!zoomEl || !src) return;
    const img = zoomEl.querySelector('img');
    if (img && img.getAttribute('src') !== src) img.src = src;
    if (zoomBtnEl) zoomBtnEl.classList.toggle('card-zoom__btn--alternavel', !!alternavel);
    if (zoomSeloEl) {
      zoomSeloEl.hidden = !alternavel;
      if (alternavel) zoomSeloEl.textContent = seloTexto;
    }
  }

  function fecharZoom() {
    painel.classList.remove('painel--sem-galeria');
    if (zoomThumbsEl) {
      zoomThumbsEl.remove();
      zoomThumbsEl = null;
    }
    zoomBtnEl = null;
    zoomSeloEl = null;
    if (!zoomEl) return;
    const el = zoomEl;
    zoomEl = null;
    const frame = zoomOrigem;
    zoomOrigem = null;

    if (frame && frame.isConnected) {
      const to = frame.getBoundingClientRect();
      if (to.width > 0 && to.height > 0) {
        el.style.left = `${to.left}px`;
        el.style.top = `${to.top}px`;
        el.style.width = `${to.width}px`;
        el.style.height = `${to.height}px`;
      }
    }
    el.classList.remove('aberto');
    clearTimeout(zoomTimer);
    zoomTimer = setTimeout(() => el.remove(), 440);
  }

  /* ---------- Abrir / fechar painéis ---------- */

  /* ---------- Favoritos ---------- */

  const FAV_CHAVE = 'vitrine:favoritos';

  function carregarFavoritos() {
    try {
      const arr = JSON.parse(localStorage.getItem(FAV_CHAVE) || '[]');
      if (!Array.isArray(arr)) return [];
      return arr.filter((id) => typeof id === 'string' && porId.has(id));
    } catch (_) {
      return [];
    }
  }

  function salvarFavoritos(ids) {
    try {
      localStorage.setItem(FAV_CHAVE, JSON.stringify(ids));
    } catch (_) {}
    document.dispatchEvent(new CustomEvent('vitrine:favoritos-sync'));
  }

  function atualizarFavoritos() {
    const ids = carregarFavoritos();
    const total = ids.length;

    if (favContador) {
      favContador.hidden = total === 0;
      favContador.textContent = String(total);
    }
    if (botaoFavoritos) {
      botaoFavoritos.setAttribute(
        'aria-label',
        total ? `Abrir favoritos, ${total} ${total === 1 ? 'peça' : 'peças'}` : 'Abrir favoritos, vazio'
      );
    }

    if (!favItensEl) return;
    favItensEl.textContent = '';

    ids.forEach((id, idx) => {
      const produto = porId.get(id);
      if (!produto) return;

      const li = criar('li', 'item item--fav');
      const abrirBtn = criar('button', 'fav-item__abrir');
      abrirBtn.type = 'button';
      abrirBtn.setAttribute('aria-label', `Ver ${produto.nome}`);
      abrirBtn.addEventListener('click', () => {
        const cardOrigem = document.querySelector(`#stage .card:not([data-clone])[data-id="${CSS.escape(produto.id)}"]`);
        abrirProduto(produto.id, cardOrigem || botaoFavoritos, 'favoritos');
      });

      const img = criar('img', 'item__foto');
      img.src = produto.capa;
      img.alt = produto.nome;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.draggable = false;

      const info = criar('div', 'item__info');
      info.append(
        criar('p', 'item__nome', produto.nome),
        criar('p', 'item__cor', textoPreco(centavos(produto.preco)))
      );

      abrirBtn.append(img, info);

      const remover = criarBotaoLixeira(idx, produto.nome);
      remover.dataset.acao = 'remover-fav';
      remover.dataset.id = produto.id;
      remover.setAttribute('aria-label', `Remover ${produto.nome} dos favoritos`);

      li.append(abrirBtn, remover);
      favItensEl.appendChild(li);
    });

    const vazio = ids.length === 0;
    favItensEl.hidden = vazio;
    if (favVazioEl) favVazioEl.hidden = !vazio;
    if (favRodapeEl) favRodapeEl.hidden = vazio;
    if (favResumoEl) {
      favResumoEl.textContent = vazio
        ? 'Nenhuma peça ainda'
        : `${total} ${total === 1 ? 'peça favoritada' : 'peças favoritadas'}`;
    }
  }

  function painelDe(nome) {
    if (nome === 'painel') return painel;
    if (nome === 'filtros') return filtros;
    if (nome === 'favoritos') return favoritos;
    return carrinho;
  }

  function esconder(el) {
    if (!el) return;
    el.classList.remove('aberto');
    el.inert = true;
    el.setAttribute('aria-hidden', 'true');
  }

  function abrir(nome, origemEl) {
    if (origemEl) origem = origemEl;
    const alvo = painelDe(nome);
    if (!alvo) return;
    [painel, carrinho, favoritos, filtros].forEach((p) => {
      if (p && p !== alvo && p.classList.contains('aberto')) esconder(p);
    });
    if (nome !== 'painel') {
      fecharZoom();
      retornoProduto = null;
      aplicarRetornoProduto();
    }
    if (aberto === nome && alvo.classList.contains('aberto')) return;

    aberto = nome;
    alvo.inert = false;
    alvo.removeAttribute('inert');
    alvo.setAttribute('aria-hidden', 'false');
    alvo.classList.add('aberto');
    if (app) app.inert = true;
    document.dispatchEvent(
      new CustomEvent('vitrine:overlay', { detail: { aberta: true, painel: nome } })
    );

    requestAnimationFrame(() => {
      const fecharBtn = alvo.querySelector('.painel__fechar:not([hidden]), .btn-voltar:not([hidden])');
      if (fecharBtn && alvo.classList.contains('aberto')) fecharBtn.focus({ preventScroll: true });
    });
  }

  function restaurarFoco() {
    const el = origem;
    origem = null;
    if (el && el.isConnected && typeof el.focus === 'function') {
      if (el.classList.contains('card') && el.style.visibility === 'hidden') {
        const ticker = document.getElementById('ticker');
        if (ticker) ticker.focus({ preventScroll: true });
        return;
      }
      el.focus({ preventScroll: true });
      return;
    }
    const ticker = document.getElementById('ticker');
    if (ticker) ticker.focus({ preventScroll: true });
  }

  function voltarParaFavoritos() {
    retornoProduto = null;
    aplicarRetornoProduto();
    fecharZoom();
    atualizarFavoritos();
    abrir('favoritos', botaoFavoritos);
  }

  function fechar() {
    if (!aberto) return;
    if (aberto === 'painel' && retornoProduto === 'favoritos') {
      voltarParaFavoritos();
      return;
    }
    fecharZoom();
    esconder(painelDe(aberto));
    retornoProduto = null;
    aplicarRetornoProduto();
    aberto = null;
    if (app) app.inert = false;
    document.dispatchEvent(new CustomEvent('vitrine:overlay', { detail: { aberta: false } }));
    restaurarFoco();
  }

  function abrirCarrinho(origemEl) {
    atualizarSacola();
    abrir('carrinho', origemEl);
  }

  function abrirFavoritos(origemEl) {
    atualizarFavoritos();
    abrir('favoritos', origemEl);
  }

  function abrirFiltros(origemEl) {
    abrir('filtros', origemEl);
  }

  function focaveis(container) {
    return Array.from(
      container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.disabled && el.getClientRects().length > 0);
  }

  /* ---------- Eventos ---------- */

  document.querySelectorAll('[data-fechar]').forEach((el) => {
    el.addEventListener('click', fechar);
  });

  if (botaoVoltarFav) {
    botaoVoltarFav.addEventListener('click', voltarParaFavoritos);
  }

  if (botaoSacola) botaoSacola.addEventListener('click', () => abrirCarrinho(botaoSacola));
  if (botaoFavoritos) botaoFavoritos.addEventListener('click', () => abrirFavoritos(botaoFavoritos));
  if (botaoFiltros) botaoFiltros.addEventListener('click', () => abrirFiltros(botaoFiltros));
  if (favLimparBtn) {
    favLimparBtn.addEventListener('click', () => {
      if (!carregarFavoritos().length) return;
      salvarFavoritos([]);
      atualizarFavoritos();
      mostrarToast('Favoritos limpos');
      const fecharBtn = favoritos && favoritos.querySelector('.painel__fechar');
      if (fecharBtn) fecharBtn.focus({ preventScroll: true });
    });
  }
  if (favItensEl) {
    favItensEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-acao="remover-fav"]');
      if (!btn) return;
      const id = btn.dataset.id;
      const proximos = carregarFavoritos().filter((x) => x !== id);
      salvarFavoritos(proximos);
      atualizarFavoritos();
      const proxBtn = favItensEl.querySelector('button[data-acao="remover-fav"]') || (favoritos && favoritos.querySelector('.painel__fechar'));
      if (proxBtn) proxBtn.focus({ preventScroll: true });
    });
  }
  document.addEventListener('vitrine:favoritos', atualizarFavoritos);
  if (botaoVerSacola) botaoVerSacola.addEventListener('click', () => abrir('carrinho'));
  if (botaoAdd) botaoAdd.addEventListener('click', adicionar);
  if (botaoLimpar) botaoLimpar.addEventListener('click', limparSacola);

  if (fotoBtn) {
    fotoBtn.addEventListener('click', alternarFrenteCostas);
  }

  if (itensEl) {
    itensEl.addEventListener('click', (e) => {
      const botao = e.target.closest('button[data-acao]');
      if (!botao) return;
      const idx = Number(botao.dataset.idx);
      const acao = botao.dataset.acao;
      const itens = carregar();
      if (!itens[idx]) return;

      if (acao === 'mais') {
        itens[idx].qtd = Math.min(99, itens[idx].qtd + 1);
      } else if (acao === 'menos') {
        itens[idx].qtd -= 1;
        if (itens[idx].qtd <= 0) itens.splice(idx, 1);
      } else if (acao === 'remover') {
        itens.splice(idx, 1);
      }

      salvar(itens);
      atualizarSacola();

      let alvo = itensEl.querySelector(`button[data-acao="${acao}"][data-idx="${idx}"]`);
      if (!alvo) {
        const restantes = itensEl.querySelectorAll('button[data-acao="remover"]');
        alvo = restantes[Math.min(idx, restantes.length - 1)] || carrinho.querySelector('.painel__fechar');
      }
      if (alvo) alvo.focus({ preventScroll: true });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (aberto) {
        e.preventDefault();
        fechar();
      }
      return;
    }
    if (e.key !== 'Tab' || !aberto) return;

    const alvo = painelDe(aberto);
    const lista = focaveis(alvo);
    if (!lista.length) return;
    const primeiro = lista[0];
    const ultimo = lista[lista.length - 1];
    const ativo = document.activeElement;

    if (e.shiftKey) {
      if (ativo === primeiro || !alvo.contains(ativo)) {
        e.preventDefault();
        ultimo.focus();
      }
    } else if (ativo === ultimo || !alvo.contains(ativo)) {
      e.preventDefault();
      primeiro.focus();
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === CHAVE || e.key === null) atualizarSacola();
    if (e.key === FAV_CHAVE || e.key === null) {
      atualizarFavoritos();
      document.dispatchEvent(new CustomEvent('vitrine:favoritos-sync'));
    }
  });

  window.VitrineUI = { abrirProduto, abrirCarrinho, abrirFavoritos, abrirFiltros, fechar };

  atualizarSacola();
  atualizarFavoritos();
})();
