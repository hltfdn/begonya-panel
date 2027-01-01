// Defterler ve Araçlar giriş ekranı: bordo başlık, grup simgeleri ve renkli kartlar.
const Kapi = (() => {
  const YOL = {
    eksik: 'M4 5h2l1.8 10h9.6l1.800-7H7M9 19.500h.01M16.500 19.500h.01M12 9v4M10 11h4',
    musteri: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM3 20c0-3.500 2.500-6 6-6 1.500 0 2.800.4 3.800 1.200M14.500 17.500l2 2 4-4.500',
    oneri: 'M4 19V5M4 19h16M8 15l3.500-4 3 2.500L20 7M20 7h-4M20 7v4',
    miat: 'M5 6h14v14H5zM5 10h14M9 3.500V7M15 3.500V7M12 13v2.500l1.800 1',
    iade: 'M8 9H4V5M4.500 9A8 8 0 1 1 4 14M12 9v4l2.500 1.500',
    emanet: 'M4 13h3l3 2h4a1.500 1.500 0 0 1 0 3h-4M14 17l5-2.500a1.500 1.500 0 0 1 1.500 2.500L14 21H8l-4-1.500M9 4h6v6H9zM12 4v6',
    kasa: 'M4 10h16v9H4zM6 10V5h8v5M8 7.500h4M12 13.500v2M16.500 14.500h.01',
    veresiye: 'M6 3.500h12v17l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
    gorev: 'M5 5h14v15H5zM9 3.500h6V7H9zM8.500 13l2.500 2.500 4.500-5',
    izin: 'M5 6h14v14H5zM5 10h14M9 3.500V7M15 3.500V7M9.500 15h5',
    vardiya: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4l3 2',
    kilavuz: 'M4 5.500C7 4 10 4.500 12 6.500c2-2 5-2.500 8-1V18c-3-1.500-6-1-8 1-2-2-5-2.500-8-1zM12 6.500V19',
    isi: 'M10 14V5.500a2 2 0 1 1 4 0V14a4 4 0 1 1-4 0ZM12 9v8M17 6h2.500M17 9.500h2.500',
    belge: 'M6 3.500h8l4 4v13H6zM14 3.500v4h4M9 12h6M9 15.500h6',
    cihaz: 'M14.500 5.500a4 4 0 0 0-4 5.500L4 17.500 6.500 20l6.500-6.500a4 4 0 0 0 5.500-4l-2.500 2-2.500-.5-.5-2.500z',
    rehber: 'M6 4h3l1.500 4-2 1.500a11 11 0 0 0 5 5l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 4 6a2 2 0 0 1 2-2Z',
    site: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM4 12h16M12 4c5 5 5 11 0 16-5-5-5-11 0-16',
    iz: 'M4 6v4h4M4.500 10a8 8 0 1 1-.5 4M12 8v4.500l3 1.500',
    hesap: 'M6 3.500h12v17H6zM9 7h6v3H9zM9 13.500h.01M12 13.500h.01M15 13.500h.01M9 17h.01M12 17h.01M15 17h.01',
    mesaj: 'M4 5h16v11H11l-4 4v-4H4zM8 9h8M8 12h5',
    kamp: 'M4 10v4h3l8 4V6l-8 4zM18 9.500a4 4 0 0 1 0 5M8 14.500l1 4.500h2',
    ims: 'M15 4a8.500 8.500 0 1 0 5 12A7 7 0 0 1 15 4ZM18 6l.7 1.500 1.500.7-1.500.7L18 10.400l-.7-1.500-1.500-.7 1.500-.7z',
    afis: 'M5 4h14v16H5zM5 15l4-4 4 4 2-2 4 4M14.500 8.500h.01',
    sayim: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8.500v7M11 8.500v7M13.500 8.500v7M16 8.500v7',
    recete: 'M6 3.500h12v17H6zM9 8h6M9 11.500h3M9.500 16l1.800 1.800 3.700-4',
    satis: 'M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1M9.500 14l2 2 3.500-4',
    liste: 'M8 7h11M8 12h11M8 17h11M4.500 7h.01M4.500 12h.01M4.500 17h.01',
    tik: 'M5 12.500l4.500 4.500L19 7.500',
    unlem: 'M12 9v4.500M12 16.500h.01M12 4 21 19.500H3z',
    kur: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM10.500 7.500v9M8.500 12.500l5-2.500M8.500 14.500l5-2.500M10.500 16.500c3 0 5-1.500 5-4',
    cop: 'M5 7h14M9 7V4.500h6V7M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5',
    geri: 'M15 6l-6 6 6 6',
    not: 'M5 4h14v10l-6 6H5zM13 20v-6h6M8.500 8.500h7M8.500 12h4'
  };
  function simge(k, c) { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', c || 'ks'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', YOL[k]); s.append(p); return s; }
  const rozet = n => n ? el('small', { className: 'kz' }, String(n)) : null;
  // gruplar: [{ k: simge, ad, n, on, renk, git }]
  const bas = (ad, alt, gruplar, dugme) => el('section', { className: 'kb' + (gruplar ? '' : ' tek') + (dugme ? ' dgl' : '') }, el('h1', {}, ad), el('p', {}, alt), gruplar ? el('div', { className: 'kgr', role: 'group', 'aria-label': 'Gruplar' }, ...gruplar.map(g => el('button', { type: 'button', 'aria-pressed': String(!!g.on), className: 'r' + g.renk + (g.on ? ' on' : ''), onclick: g.git }, el('i', {}, simge(g.k)), el('span', {}, g.ad), rozet(g.n)))) : null, dugme);
  const kartlar = l => el('div', { className: 'kkg' }, ...l.map(x => el('button', { type: 'button', className: 'kk r' + x.renk, onclick: x.git }, simge(x.k, 'kf'), el('i', {}, simge(x.k)), rozet(x.n), el('b', {}, x.ad), el('span', {}, x.alt))));
  // Açık bölümün başlığı üst satıra yazılır; geri düğmesi kartlara döner.
  function ust(o) {
    const b = document.body, g = $('#geri'), h = $('#hsim'); b.classList.toggle('kapi', !!o && !o.ad); b.classList.toggle('acik', !!o?.ad); g.hidden = h.hidden = !o?.ad; $('#q').placeholder = o && !o.ad ? 'Bütün defterlerde ara' : !D || D.guest || !['all', 'fav', 'site'].includes(cur) ? D?.mobile ? 'Ara' : 'Ara (Ctrl+F)' : 'Ürün, barkod, kişi, site ara'; if (!o?.ad) return;
    g.title = o.nereye; g.setAttribute('aria-label', o.nereye); g.onclick = o.geri; if (!g.firstChild) g.append(simge('geri')); h.className = 'r' + o.renk; h.replaceChildren(simge(o.k)); $('#title').textContent = o.ad; $('#sub').textContent = o.alt;
  }
  const basa = () => { (D.mobile ? $('#app') : $('#view')).scrollTop = 0; };
  return { simge, bas, kartlar, ust, basa };
})();
