// Ramazan imsakiyesi. Vakitler Diyanet İşleri Başkanlığı, Bursa merkez. Sütunlar: imsak, güneş, öğle, ikindi, akşam, yatsı.
const IMS = { yil: 2027, hicri: 1448, ilk: '2027-02-08', kadir: '2027-03-05', arefe: '2027-03-08', bayram: '9-11 Mart', adres: 'Güzelyalı Siteler Mah. Orhangazi Cad. No:19 Mudanya / Bursa', tel: '0224 234 66 92', vakit: `
06:34 07:59 13:23 16:10 18:37 19:57
06:33 07:58 13:23 16:11 18:38 19:58
06:32 07:57 13:23 16:12 18:39 19:59
06:31 07:56 13:23 16:13 18:40 20:00
06:30 07:54 13:23 16:14 18:42 20:01
06:29 07:53 13:23 16:15 18:43 20:02
06:28 07:52 13:23 16:16 18:44 20:03
06:27 07:51 13:23 16:17 18:45 20:04
06:25 07:49 13:23 16:18 18:46 20:05
06:24 07:48 13:23 16:19 18:47 20:06
06:23 07:47 13:23 16:20 18:49 20:07
06:22 07:45 13:23 16:21 18:50 20:08
06:20 07:44 13:23 16:21 18:51 20:09
06:19 07:43 13:22 16:22 18:52 20:11
06:18 07:41 13:22 16:23 18:53 20:12
06:16 07:40 13:22 16:24 18:54 20:13
06:15 07:39 13:22 16:25 18:56 20:14
06:14 07:37 13:22 16:25 18:57 20:15
06:12 07:36 13:22 16:26 18:58 20:16
06:11 07:34 13:22 16:27 18:59 20:17
06:10 07:33 13:21 16:28 19:00 20:18
06:08 07:31 13:21 16:29 19:01 20:19
06:07 07:30 13:21 16:29 19:02 20:20
06:05 07:28 13:21 16:30 19:03 20:21
06:04 07:27 13:21 16:31 19:05 20:22
06:02 07:25 13:20 16:31 19:06 20:24
06:00 07:24 13:20 16:32 19:07 20:25
05:59 07:22 13:20 16:33 19:08 20:26
05:57 07:21 13:20 16:33 19:09 20:27`.trim().split('\n').map(x => x.split(' ')) };
const Imsakiye = (() => {
  const G = IMS.vakit.map((v, i) => { const d = new Date(Date.parse(IMS.ilk + 'T12:00:00Z') + i * 864e5), t = d.toISOString().slice(0, 10), f = o => d.toLocaleDateString('tr-TR', { timeZone: 'UTC', ...o }); return { n: i + 1, t, v, gun: f({ weekday: 'long' }), kisa: d.getUTCDate() + ' ' + f({ month: 'short' }), uzun: d.getUTCDate() + ' ' + f({ month: 'long' }), ozel: t === IMS.kadir ? 'Kadir Gecesi' : t === IMS.arefe ? 'Arefe' : '' }; });
  const ARA = G[0].uzun + ' – ' + G.at(-1).uzun, OZEL = G.find(g => g.t === IMS.kadir).uzun + ' Kadir Gecesi  •  ' + G.at(-1).uzun + ' Arefe  •  ' + IMS.bayram + ' Ramazan Bayramı', DUA = 'Ramazan ayının sağlık, huzur ve bereket getirmesini dileriz.', KAY = 'Vakitler: Diyanet İşleri Başkanlığı, Bursa merkez', BAS = ['İmsak', 'Güneş', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];
  // --- süsler
  const hilal = (x, a, b, R, r, d, renk, aci = 0) => { const k = (R * R - r * r + d * d) / (2 * d), y = Math.sqrt(R * R - k * k), t = Math.atan2(y, k), f = Math.atan2(y, k - d); x.save(); x.translate(a, b); x.rotate(aci); x.fillStyle = renk; x.beginPath(); x.arc(0, 0, R, t, 2 * Math.PI - t); x.arc(d, 0, r, 2 * Math.PI - f, f, true); x.closePath(); x.fill(); x.restore(); };
  const yildiz = (x, a, b, R, renk, uc = 5, ic = .42, aci = 0, cizgi = 0) => { x.beginPath(); for (let i = 0; i < uc * 2; i++) { const q = -Math.PI / 2 + aci + i * Math.PI / uc, r = i % 2 ? R * ic : R; x.lineTo(a + Math.cos(q) * r, b + Math.sin(q) * r); } x.closePath(); if (cizgi) { x.strokeStyle = renk; x.lineWidth = cizgi; x.lineJoin = 'round'; x.stroke(); } else { x.fillStyle = renk; x.fill(); } };
  // Fener: (a, b) zincirin üst ucu, boy zincirle birlikte uzunluk.
  const fener = (x, a, b, zincir, k, renk, isik) => { x.save(); x.translate(a, b); x.strokeStyle = renk; x.lineWidth = 4; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, zincir); x.stroke(); x.translate(0, zincir); x.scale(k, k); x.lineWidth = 4 / k;
    if (isik) { const g = x.createRadialGradient(0, 80, 4, 0, 80, 110); g.addColorStop(0, isik); g.addColorStop(1, 'rgba(255,210,120,0)'); x.fillStyle = g; x.fillRect(-120, -40, 240, 240); }
    x.beginPath(); x.arc(0, 9, 9, 0, 7); x.stroke(); x.beginPath(); x.moveTo(-30, 46); x.quadraticCurveTo(-22, 24, 0, 18); x.quadraticCurveTo(22, 24, 30, 46); x.closePath(); x.moveTo(-38, 46); x.lineTo(38, 46); x.lineTo(27, 122); x.lineTo(-27, 122); x.closePath(); x.moveTo(-13, 46); x.lineTo(-9, 122); x.moveTo(13, 46); x.lineTo(9, 122); x.moveTo(-20, 122); x.lineTo(-12, 136); x.lineTo(12, 136); x.lineTo(20, 122); x.moveTo(0, 136); x.lineTo(0, 150); x.stroke(); x.beginPath(); x.arc(0, 156, 5, 0, 7); x.stroke(); x.restore(); };
  // Cami silüeti: (a, b) orta alt nokta.
  const cami = (x, a, b, k, renk, isik) => { x.save(); x.translate(a, b); x.scale(k, k); x.fillStyle = renk; const kub = (m, y, r) => { x.beginPath(); x.moveTo(m - r, y); x.bezierCurveTo(m - r, y - r * .75, m - r * .35, y - r * .98, m, y - r * 1.14); x.bezierCurveTo(m + r * .35, y - r * .98, m + r, y - r * .75, m + r, y); x.closePath(); x.fill(); x.fillRect(m - 2, y - r * 1.14 - 22, 4, 26); x.beginPath(); x.arc(m, y - r * 1.14 - 24, 5, 0, 7); x.fill(); };
    const min = (m, h) => { x.fillRect(m - 9, -h, 18, h); x.fillRect(m - 15, -h * .72, 30, 9); x.fillRect(m - 15, -h * .9, 30, 9); x.beginPath(); x.moveTo(m - 11, -h); x.lineTo(m, -h - 62); x.lineTo(m + 11, -h); x.closePath(); x.fill(); };
    min(-262, 250); min(262, 250); min(-196, 210); min(196, 210); x.fillRect(-180, -84, 360, 84); x.fillRect(-250, -52, 500, 52); kub(0, -128, 98); x.fillRect(-104, -132, 208, 50); kub(-128, -82, 46); kub(128, -82, 46); kub(-212, -50, 27); kub(212, -50, 27);
    if (isik) { x.fillStyle = isik; const pen = (m, y, w, h) => { x.beginPath(); x.moveTo(m - w / 2, y); x.lineTo(m - w / 2, y - h + w / 2); x.arc(m, y - h + w / 2, w / 2, Math.PI, 0); x.lineTo(m + w / 2, y); x.closePath(); x.fill(); }; for (let i = -3; i <= 3; i++) pen(i * 27, -98, 11, 24); for (const i of [-3, -2, -1, 1, 2, 3]) pen(i * 48, -24, 18, 42); pen(0, 0, 40, 66); } x.restore(); };
  const logoKart = (s, a, b, w, h, zemin, kenar) => { const { x } = s; s.oval(zemin, a, b, w, h, 44); if (kenar) { x.strokeStyle = kenar; x.lineWidth = 4; x.beginPath(); x.roundRect(a + 13, b + 13, w - 26, h - 26, 33); x.stroke(); } logo(x, a + w / 2, b + h / 2, Math.min(h * .74, w * .72 * logoR.naturalHeight / (logoR.naturalWidth || 1))); };
  const logo = (x, a, b, h) => { if (!logoR.complete || !logoR.naturalWidth) return; const w = h * logoR.naturalWidth / logoR.naturalHeight; x.drawImage(logoR, a - w / 2, b - h / 2, w, h); };
  // Vakit tablosu. r: renkler, l: günler.
  function tablo(s, a, y, w, l, bh, sh, r, boy, yaricap = 24) {
    const { x, yaz } = s, pay = [.72, 2.5, 1.2, 1.05, 1.05, 1.05, 1.2, 1.05], tp = pay.reduce((p, q) => p + q), h = bh + sh * l.length; let q = a; const kol = pay.map(p => { const o = [q, p / tp * w]; q += o[1]; return o; });
    x.save(); x.beginPath(); x.roundRect(a, y, w, h, yaricap); x.clip(); x.fillStyle = r.kagit; x.fillRect(a, y, w, h); x.fillStyle = r.bas; x.fillRect(a, y, w, bh); x.fillStyle = r.bas2; for (const i of [2, 6]) x.fillRect(kol[i][0], y, kol[i][1], bh);
    ['Gün', 'Tarih', ...BAS].forEach((t, i) => { const m = kol[i][0] + kol[i][1] / 2, alt = i === 2 ? 'Sahur sonu' : i === 6 ? 'İftar' : ''; yaz(t, i === 1 ? kol[1][0] + 18 : m, y + bh * (alt ? .36 : .5), kol[i][1] - 8, bh, boy, r.basY, { hiza: i === 1 ? 'left' : 'center' }); if (alt) yaz(alt, m, y + bh * .77, kol[i][1] - 8, bh * .4, boy * .62, r.alt, { kalin: 600 }); });
    l.forEach((g, i) => { const t = y + bh + i * sh, m = t + sh / 2 + 2; x.fillStyle = g.ozel ? r.ozel : i % 2 ? r.serit : r.kagit; x.fillRect(a, t, w, sh + 1); x.fillStyle = g.ozel ? r.ozel2 : r.vurgu; for (const k of [2, 6]) x.fillRect(kol[k][0], t, kol[k][1], sh + 1);
      yaz(g.n, kol[0][0] + kol[0][1] / 2, m, kol[0][1], sh, boy, r.no, { kalin: 600 }); yaz(g.kisa + ' ' + g.gun, kol[1][0] + 18, m, kol[1][1] - 20, sh, boy, r.yazi, { hiza: 'left', kalin: g.ozel ? 700 : 500 }); g.v.forEach((v, k) => yaz(v, kol[k + 2][0] + kol[k + 2][1] / 2, m, kol[k + 2][1], sh, k % 4 ? boy : boy * 1.12, k % 4 ? r.yazi : r.koyu, { kalin: k % 4 ? 500 : 700 })); });
    x.restore(); return y + h;
  }
  const YESIL = { kagit: '#ffffff', serit: '#f4f5ee', bas: '#2f4f43', bas2: '#213f34', basY: '#ffffff', alt: '#e9cf9a', vurgu: 'rgba(47,102,78,.14)', ozel: '#f8efdc', ozel2: '#eadfc0', no: '#4f6b5f', yazi: '#26302b', koyu: '#1d3b30' };
  const CIZ = {
    // Eczanenin kendi imsakiyesi
    klasik() {
      const s = tuval(1754, 2480), { x, W, H, yaz } = s, A = '#a88a4d', Y = '#2a4a3e'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); s.oval('#fdfbf5', 42, 42, W - 84, H - 84, 34); for (const [k, q, r] of [[42, 4, 34], [56, 2, 26]]) { x.strokeStyle = A; x.lineWidth = q; x.beginPath(); x.roundRect(k, k, W - 2 * k, H - 2 * k, r); x.stroke(); }
      hilal(x, W / 2 - 12, 124, 52, 43, 24, A, -.5); yildiz(x, W / 2 + 46, 90, 22, A); for (const m of [-1, 1]) { fener(x, W / 2 + m * 700, 80, 84, 1.05, A); yildiz(x, W / 2 + m * 580, 170, 20, A, 4, .34, 0, 3); }
      yaz('BEGONYA ECZANESİ', W / 2, 224, 1000, 90, 74, Y); yaz(IMS.yil + ' Ramazan İmsakiyesi', W / 2, 322, 1120, 120, 98, Y, { serif: 1 }); yaz('BURSA MERKEZ  •  ' + IMS.hicri + '  •  ' + ARA, W / 2, 414, 1200, 60, 40, '#4b675b', { kalin: 600 });
      const son = tablo(s, 84, 476, W - 168, G, 80, 49.5, YESIL, 36, 0); x.strokeStyle = '#b9c2b4'; x.lineWidth = 2; x.strokeRect(84, 476, W - 168, son - 476);
      yaz(OZEL, W / 2, son + 52, W - 240, 50, 36, Y, { kalin: 600 }); x.fillStyle = '#c9a56a'; x.fillRect(180, son + 94, W - 360, 3); yaz(DUA, W / 2, son + 168, 1000, 120, 48, Y, { serif: 1, kalin: 'italic 500' }); yaz(IMS.adres, W / 2, son + 262, 1200, 50, 38, Y, { kalin: 600 }); yaz(IMS.tel, W / 2, son + 326, 800, 70, 54, Y); yaz(KAY, W / 2, H - 82, 1000, 40, 28, '#5e7468', { kalin: 500 }); return s;
    },
    // Lacivert gece, ışıklı cami
    gece() {
      const s = tuval(1754, 2480), { x, W, H, yaz } = s, A = '#f0c97a', K = '#fff8e9'; const z = x.createLinearGradient(0, 0, 0, H); z.addColorStop(0, '#0a1433'); z.addColorStop(.25, '#26407c'); z.addColorStop(.3, '#152550'); z.addColorStop(1, '#0a1433'); x.fillStyle = z; x.fillRect(0, 0, W, H);
      const ay = x.createRadialGradient(1560, 370, 20, 1560, 370, 380); ay.addColorStop(0, 'rgba(255,226,160,.36)'); ay.addColorStop(1, 'rgba(255,226,160,0)'); x.fillStyle = ay; x.fillRect(1100, 0, 654, 620);
      let q = 7; const rs = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 150; i++) { const a = rs() * W, b = rs() * 520, r = 1.2 + rs() * 2.6, o = .35 + rs() * .6; if (b > 40 && b < 262 && a > 290 && a < 1464) continue; x.fillStyle = `rgba(255,244,214,${o})`; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
      for (const [a, b, r] of [[620, 330, 15], [1380, 300, 13], [1660, 210, 12], [90, 90, 14]]) yildiz(x, a, b, r, A, 4, .28);
      hilal(x, 1570, 370, 74, 60, 35, '#ffe3a6', -.45); x.fillStyle = '#081027'; x.beginPath(); x.moveTo(0, 640); x.lineTo(0, 606); x.quadraticCurveTo(500, 560, 1050, 584); x.quadraticCurveTo(1420, 560, W, 604); x.lineTo(W, 640); x.closePath(); x.fill(); const alt = x.createLinearGradient(0, 640, 0, H); alt.addColorStop(0, '#081027'); alt.addColorStop(1, '#13224c'); x.fillStyle = alt; x.fillRect(0, 639, W, H - 639); cami(x, 1030, 590, .94, '#081027', '#ffd27a');
      yaz('Ramazan İmsakiyesi', W / 2, 118, 1500, 150, 132, K, { serif: 1 }); yaz(IMS.yil + '  •  ' + ARA + '  •  Bursa merkez', W / 2, 222, 1400, 60, 46, A, { kalin: 600 }); logoKart(s, 70, 288, 420, 270, '#fffaf0', '#c99a45');
      const r = { ...YESIL, kagit: '#fffdf7', serit: '#f1f3f9', bas: '#16295c', bas2: '#0c1a42', alt: '#f0c97a', vurgu: 'rgba(38,66,140,.13)', no: '#5a678c', yazi: '#1c2440', koyu: '#142660', ozel: '#fdebc4', ozel2: '#f5d791' }, son = tablo(s, 70, 640, W - 140, G, 86, 50.5, r, 38);
      yaz(OZEL, W / 2, son + 48, W - 200, 50, 36, A, { kalin: 600 }); yaz(DUA, W / 2, son + 112, W - 240, 60, 44, K, { serif: 1, kalin: 'italic 500' }); yaz(IMS.adres + '  •  ' + IMS.tel, W / 2, son + 178, W - 200, 50, 36, '#fff', { kalin: 600 }); yaz(KAY, W / 2, son + 228, W - 200, 40, 26, '#c9d2ee', { kalin: 500 }); return s;
    },
    // Uygulamanın Vitrin görünümünde takvim: imsak ve iftar büyük
    vitrin() {
      const s = tuval(1754, 2480), { x, W, H, yaz, oval } = s, B = '#82252e', YE = '#3d5a4d', AL = '#d9a35b', KR = '#fffaf2', z = x.createLinearGradient(0, 0, W, H); z.addColorStop(0, '#5c1420'); z.addColorStop(.55, '#8a2331'); z.addColorStop(1, '#6a1825'); x.fillStyle = z; x.fillRect(0, 0, W, H);
      logoKart(s, 60, 54, 380, 280, KR, AL); yaz('Ramazan', 500, 122, 900, 130, 128, KR, { hiza: 'left', serif: 1 }); yaz('İmsakiyesi', 500, 236, 900, 130, 116, KR, { hiza: 'left', serif: 1 }); yaz(IMS.yil + ', ' + ARA + ', Bursa merkez', 500, 324, 1190, 60, 44, '#f3c9b4', { hiza: 'left', kalin: 600 }); fener(x, 1360, 0, 60, 1.25, AL, 'rgba(255,210,120,.4)'); fener(x, 1500, 0, 24, 1, AL, 'rgba(255,210,120,.4)'); hilal(x, 1622, 150, 62, 51, 30, AL, -.45); yildiz(x, 1676, 112, 19, AL);
      const ar = 12, w = (W - 120 - 6 * ar) / 7, y0 = 392, ilk = (new Date(IMS.ilk + 'T12:00:00Z').getUTCDay() + 6) % 7, n = Math.ceil((ilk + G.length) / 7), h = (2150 - y0 - 56 - (n - 1) * ar) / n, yer = i => [60 + i % 7 * (w + ar), y0 + 56 + Math.floor(i / 7) * (h + ar)];
      ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].forEach((t, i) => yaz(t, 60 + i * (w + ar) + w / 2, y0 + 24, w, 46, 34, i > 4 ? '#f8d692' : KR, { serif: 1 }));
      G.forEach((g, i) => { const [a, b] = yer(ilk + i), o = a + w / 2; oval(g.ozel ? '#f8d692' : KR, a, b, w, h, 20); x.save(); x.beginPath(); x.roundRect(a, b, w, h, 20); x.clip(); x.fillStyle = g.ozel ? '#a8691f' : YE; x.fillRect(a, b, w, 56); x.restore(); yaz(g.uzun, o, b + 30, w - 20, 50, 36, '#fff'); yaz(g.ozel || g.n + '. gün', o, b + 80, w - 16, 36, 26, g.ozel ? '#7a4508' : '#7a6258', { kalin: 600 });
        const sh = (h - 104) / 2; [['İmsak', g.v[0], YE], ['İftar', g.v[4], B]].forEach(([t, v, c], j) => { const k = b + 100 + sh * j; if (j) { x.fillStyle = g.ozel ? '#e3bb6c' : '#e6d6c3'; x.fillRect(a + 20, k, w - 40, 2); } yaz(t, o, k + sh * .2, w - 20, 36, 27, '#5a443c', { kalin: 600 }); yaz(v, o, k + sh * .65, w - 24, 90, 66, c, { serif: 1 }); }); });
      const bos = n * 7 - ilk - G.length; if (bos >= 3) { const [a, b] = yer(ilk + G.length), w2 = bos * w + (bos - 1) * ar; x.strokeStyle = AL; x.lineWidth = 4; x.beginPath(); x.roundRect(a + 2, b + 2, w2 - 4, h - 4, 20); x.stroke(); yaz(IMS.bayram, a + w2 / 2, b + h * .24, w2 - 80, 90, 78, '#f8d692', { serif: 1 }); yaz('Ramazan Bayramı', a + w2 / 2, b + h * .48, w2 - 80, 90, 78, '#f8d692', { serif: 1 }); yaz(DUA, a + w2 / 2, b + h * .78, w2 - 160, 100, 40, KR, { kalin: 500 }); }
      [['kavanoz', 150], ['damla', 262], ['havan', 396], ['sise', 536]].forEach(([k, a]) => { const [d, i] = RAF[k]; x.save(); x.translate(a, 2404); x.scale(1.15, 1.15); x.lineCap = x.lineJoin = 'round'; x.fillStyle = 'rgba(255,243,226,.1)'; x.strokeStyle = '#f3cf9d'; x.lineWidth = 3.5; const p = new Path2D(d); x.fill(p); x.stroke(p); x.lineWidth = 2.4; x.stroke(new Path2D(i)); x.restore(); }); x.fillStyle = AL; x.fillRect(60, 2405, 560, 5);
      yaz('Begonya Eczanesi', 690, 2222, 1000, 80, 64, KR, { hiza: 'left', serif: 1 }); yaz(IMS.tel, 690, 2300, 1000, 80, 60, '#f8d692', { hiza: 'left' }); yaz(IMS.adres, 690, 2364, 1004, 50, 34, KR, { hiza: 'left', kalin: 600 }); yaz(KAY, 690, 2410, 1000, 40, 26, '#f0c9bb', { hiza: 'left', kalin: 500 }); return s;
    },
    // Turkuaz çini zemin, kemerli sayfa
    cini() {
      const s = tuval(1754, 2480), { x, W, H, yaz } = s, K = '#fffaf0', A = '#d8aa5c', T = '#0c4a5a', m = W / 2; x.fillStyle = T; x.fillRect(0, 0, W, H);
      const b = W / 12; for (let j = 0; j < H / b + 1; j++) for (let i = 0; i < 13; i++) { const a = i * b, c = j * b; yildiz(x, a, c, b * .54, '#12707f', 8, .765); yildiz(x, a, c, b * .54, 'rgba(255,250,240,.6)', 8, .765, 0, 3); yildiz(x, a, c, b * .32, '#1f97a3', 8, .765); yildiz(x, a, c, b * .15, '#c8503f', 8, .765); yildiz(x, a + b / 2, c + b / 2, b * .2, A, 4, .5, 0, 3); }
      const kemer = d => { x.beginPath(); x.moveTo(62 + d, H - 62 - d); x.lineTo(62 + d, 500); x.bezierCurveTo(62 + d, 300 + d, 420, 190 + d, m, 54 + d * 1.15); x.bezierCurveTo(W - 420, 190 + d, W - 62 - d, 300 + d, W - 62 - d, 500); x.lineTo(W - 62 - d, H - 62 - d); x.closePath(); }; x.save(); x.shadowColor = 'rgba(0,20,30,.55)'; x.shadowBlur = 34; x.fillStyle = K; kemer(0); x.fill(); x.restore(); x.strokeStyle = A; x.lineWidth = 5; kemer(18); x.stroke(); x.lineWidth = 2; kemer(30); x.stroke();
      hilal(x, m - 10, 168, 38, 31, 18, A, -.5); yildiz(x, m + 33, 144, 15, A); logo(x, m, 318, 210); yaz('Ramazan İmsakiyesi', m, 490, 1300, 120, 112, '#a63a2c', { serif: 1 }); yaz(IMS.yil + '  •  ' + ARA + '  •  Bursa merkez', m, 580, 1300, 60, 42, T, { kalin: 600 });
      const r = { ...YESIL, serit: '#eef5f4', bas: '#0f5c6c', bas2: '#0a4552', alt: '#f3d193', vurgu: 'rgba(23,140,150,.15)', no: '#4d7a80', yazi: '#1f3034', koyu: '#0b4b59', ozel: '#fdecc8', ozel2: '#f6d998' }, son = tablo(s, 128, 630, W - 256, G, 84, 49, r, 37);
      yaz(OZEL, m, son + 46, W - 300, 50, 35, '#8a5a17'); yaz(DUA, m, son + 106, W - 320, 60, 42, T, { serif: 1, kalin: 'italic 500' }); yaz(IMS.adres + '  •  ' + IMS.tel, m, son + 166, W - 280, 50, 34, '#23383d', { kalin: 600 }); yaz(KAY, m, son + 210, W - 300, 36, 25, '#4d6a70', { kalin: 500 }); return s;
    }
  };
  const AD = [['klasik', 'Klasik (sizin imsakiyeniz)'], ['gece', 'Gece'], ['vitrin', 'Takvim (imsak ve iftar büyük)'], ['cini', 'Çini']]; let sec = 'klasik';
  function sayfa(k = sec) { const c = CIZ[k]().c, ad = AD.find(a => a[0] === k)[1]; c.className = 'czg' + (c.height > c.width ? ' dik' : ''); c.setAttribute('role', 'img'); c.setAttribute('aria-label', IMS.yil + ' Ramazan imsakiyesi, ' + ad); return c; }
  return { IMS, sayfa, ekran(ciz) { if (!logoR.complete) logoR.addEventListener('load', ciz, { once: true }); const t = options(sec, AD), c = sayfa(); t.onchange = () => { sec = t.value; ciz(); }; return el('div', { className: 'ims' }, el('div', { className: 'rk' }, field('Şablon', t), el('div', { className: 'row' }, ...baskiDugme(() => c, 'imsakiye-' + IMS.yil + '-' + sec))), c); } };
})();
