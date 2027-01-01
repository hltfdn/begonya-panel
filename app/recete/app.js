// Panelin içinde mi açıldı? Panel kişi, renk ve ortak kayıtları iletir (ortak.js).
const K = Kurallar, O = Ornek, $ = (s, e = document) => e.querySelector(s);
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const P = { liste: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', canli: 'M3 12h4l3-8 4 16 3-8h4', soru: 'M4 5h16v11H9l-5 4z', hasta: 'M4 4h10l6 6-10 10-6-6zM8.5 8.5h.01', diger: 'M4 7h16M4 12h16M4 17h16', hata: 'M6 6l12 12M18 6L6 18', elle: 'M12 6v7M12 17.5v.01', temiz: 'M5 12.5l4.5 4.5L19 7.5', bekler: 'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z', sol: 'M15 5l-7 7 7 7' };
const ik = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
if (PANEL) document.documentElement.classList.add('panel');
const AD = { hata: 'Hatalı', elle: 'Elle bak', temiz: 'Temiz', bekler: 'Bekliyor' }, EKIP = ['Eczacı', 'Teknisyen 1', 'Teknisyen 2'];
const BOLUM = PANEL ? { diger: ['Kontrol', 'temiz'], asistan: ['Asistan', 'soru'], hasta: ['Hasta için', 'hasta'], recete: ['Örnek reçeteler', 'liste'], takip: ['Örnek takip', 'canli'] } : { recete: ['Reçeteler', 'liste'], takip: ['Takip', 'canli'], asistan: ['Asistan', 'soru'], hasta: ['Hasta için', 'hasta'], diger: ['Diğer', 'diger'] };
const ALT = { asistan: { sut: 'SUT', ilac: 'İlaç', takviye: 'Takviye' }, hasta: { etiket: 'Etiket', fis: 'Bilgi fişi', takvim: 'İlaç takvimi' }, diger: PANEL ? { rapor: 'Rapor kontrol', takip: 'Rapor takibi', kesinti: 'Kesintiler', kural: 'Kurallar', mesaj: 'Mesajlar', deneme: 'Deneme', gorev: 'Görevler', ayar: 'Bağlantı' } : { gorev: 'Görevler', mesaj: 'Mesajlar', rapor: 'Tek rapor', takip: 'Rapor takibi', kesinti: 'Kesintiler', kural: 'Kurallar', deneme: 'Deneme', ayar: 'Bağlantı' } };

// Yalnız bu cihazda durur. Kayıt bozuksa ya da kapalıysa örnek başlangıçla açılır.
const ANAHTAR = PANEL ? 'begonya-recete-panel' : 'begonya-recete-2';
const ILK = { ekran: 'recete', alt: { asistan: 'sut', hasta: 'etiket', diger: 'gorev' }, bakildi: O.LISTE.filter((r, i) => i > 7).map(r => r.no), elden: {}, not: { '3ORN12M': [{ kim: 'Teknisyen 1', saat: '11:20', yazi: 'Hekim arandı, öğleden sonra dönecek.' }] }, gorev: { '3ORN12M': { kime: 'Eczacı', is: 'Doktor aranacak' } }, mesaj: [{ id: 'm1', kimden: 'Teknisyen 1', kime: 'Herkes', yazi: 'Akşam siparişinden önce apiksaban raporlarına bakalım.', zaman: '28.12 11:05', okuyan: ['Teknisyen 1'] }, { id: 'm2', kimden: 'Teknisyen 1', kime: 'Eczacı', yazi: 'Kurulda üçüncü branş eksik, hekim öğleden sonra dönecek.', no: '3ORN12M', zaman: '28.12 11:21', okuyan: ['Teknisyen 1'] }], kanal: 'Herkes', uts: [], yanlis: [], gelen: 0, kapali: {}, onay: {}, vaka: [], kesinti: [], ekkural: [], takip: [], arandi: [], ses: true, kim: 'Eczacı', donem: '2026-12', grup: '', soz: '', durum: '', hastaNo: '3ORN04D', buyuk: false, tk: { yas: '65+', cins: 'Erkek', sec: ['Hipertansiyon', 'Kalp hastalığı', 'Statin', 'Yorgunluk', 'Uykusuzluk', 'Eklem ağrısı'] }, sut: ['LDL 80, başka hastalığı yok, statin raporu çıkar mı?'], ilac: ['Apiksaban nasıl kullanılır?'] };
if (PANEL) { Object.assign(ILK, { ekran: 'diger', mesaj: [], not: {}, gorev: {} }); ILK.alt.diger = 'rapor'; }
let S; try { S = { ...structuredClone(ILK), ...JSON.parse(localStorage.getItem(ANAHTAR) || '{}') }; } catch { S = structuredClone(ILK); }
if (!BOLUM[S.ekran]) S.ekran = 'recete';
let secili = null, calisan = null, oto = null, medNo = 0, tek = null, form = null, pdfNot = null, ekNo = null;
const sakla = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch {} Ortak.gonder(); };
const saat = () => new Date().toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' });
let sure; const de = m => { const b = $('#bilgi'); b.textContent = m; b.classList.add('a'); clearTimeout(sure); sure = setTimeout(() => b.classList.remove('a'), 2600); };
const soyle = m => { if (!S.ses) return; try { const u = new SpeechSynthesisUtterance(m); u.lang = 'tr-TR'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} };
const kopyala = async m => { try { await navigator.clipboard.writeText(m); de('Kopyalandı'); } catch { if (PANEL) Ortak.kopyala(m); else de('Kopyalanamadı'); } };

const tum = () => [...O.YENI.slice(0, S.gelen).reverse(), ...O.LISTE], bul = no => tum().find(r => r.no === no);
const kontrolEt = r => K.kontrol(r, S.kapali, S.ekkural), sonuc = kontrolEt, durum = r => S.elden[r.no]?.durum || (S.bakildi.includes(r.no) ? sonuc(r).durum : 'bekler');
const gizle = a => a.replace(/(\p{L})\./gu, '$1***'), et = d => `<span class="et ${d}">${ik(d)}${AD[d]}</span>`;
const sorunlar = r => sonuc(r).ilac.flatMap(x => x.sonuc.filter(y => y.durum !== 'temiz').map(y => ({ ...y, ilac: x.i.ad }))).sort((a, b) => (b.durum === 'hata') - (a.durum === 'hata'));
const ilk = r => S.elden[r.no] ? 'Elle işaretlendi: ' + S.elden[r.no].kim : durum(r) === 'bekler' ? r.ilac.map(i => i.ad.split(',')[0]).join(', ') : sorunlar(r)[0]?.neden || 'Bakılan şartların hepsi uygun.';
const alt = e => `<div class="cip" role="group">${Object.entries(ALT[e]).map(([k, v]) => `<button data-a="alt" data-k="${k}" aria-pressed="${S.alt[e] === k}">${v}</button>`).join('')}</div>`;
const ust = (b, p, sag = '') => `<header class="ust"><div><h1>${b}</h1>${p ? `<p>${p}</p>` : ''}</div>${sag}</header>`;

function menu() {
  const n = tum().filter(r => durum(r) === 'hata' && r.tarih.startsWith(S.donem)).length;
  $('#menu').innerHTML = `<div class="logo"><img src="logo.png" alt="">Begonya<br>Reçete kontrol</div>` + Object.entries(BOLUM).map(([k, [ad, i]]) => `<button data-a="git" data-k="${k}" ${S.ekran === k ? 'aria-current="page"' : ''}>${ik(i)}<span>${ad}</span>${k === 'recete' && n ? `<span class="n" aria-label="${n} hatalı">${n}</span>` : k === 'diger' && okunmadi() ? `<span class="n" aria-label="${okunmadi()} yeni mesaj">${okunmadi()}</span>` : ''}</button>`).join('') + `<label class="kim">Kullanan<select id="kim">${EKIP.map(x => `<option ${x === S.kim ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
}

/* Reçeteler */
function suz() {
  const s = K.tr(S.soz).split(/[\s,;]+/).filter(Boolean);
  return tum().filter(r => r.tarih.startsWith(S.donem) && (!S.grup || (S.grup === 'uts' ? r.uts === false && !S.uts.includes(r.no) : r.grup === S.grup)) && (!s.length || (x => s.length > 1 && s.every(y => /\d/.test(y)) ? s.includes(K.tr(r.no)) : s.every(y => x.includes(y)))(K.tr([r.no, r.hasta, r.brans, ...r.tani, ...r.ilac.map(i => i.ad)].join(' ')))));
}
function liste() {
  const l = suz(), c = { hata: 0, elle: 0, temiz: 0, bekler: 0 }; l.forEach(r => c[durum(r)]++); const g = S.durum ? l.filter(r => durum(r) === S.durum) : l;
  return `<div class="serit" role="img" aria-label="${c.hata} hatalı, ${c.elle} elle bak, ${c.temiz} temiz, ${c.bekler} bekliyor">${['hata', 'elle', 'temiz'].map(k => `<i class="${k}" style="width:${l.length ? c[k] / l.length * 100 : 0}%"></i>`).join('')}</div>
  <div class="say">${[['', 'Toplam', l.length], ...Object.keys(c).map(k => [k, AD[k], c[k]])].map(([k, a, n]) => `<button class="${k}" data-a="durum" data-k="${k}" aria-pressed="${S.durum === k}"><b>${n}</b>${a}</button>`).join('')}</div>@@
  <ul class="liste">${g.map(r => `<li><button data-a="sec" data-k="${r.no}" ${secili === r.no ? 'aria-current="true"' : ''}><b>${r.no}</b>${et(durum(r))}<small>${r.grup} grubu · ${K.goster(r.tarih)} · ${h(gizle(r.hasta))}${r.uts === false && !S.uts.includes(r.no) ? ' · ÜTS bekliyor' : ''}${S.gorev[r.no] ? ' · ' + h(S.gorev[r.no].is) : ''}</small><span class="ne">${h(ilk(r))}</span></button></li>`).join('') || '<li class="bos">Bu süzgeçte reçete yok.</li>'}</ul>`;
}
function recete() {
  const b = suz().filter(r => durum(r) === 'bekler').length, [a, z] = liste().split('@@'), r = secili && bul(secili);
  return `<div class="recete ${r ? 'secili' : ''}"><section class="sol">${ust('Reçeteler', 'Örnek reçeteler. Gerçek hasta bilgisi yok.', `<button class="dug ana" data-a="toplu" id="toplu" ${b && !calisan ? '' : 'disabled'}>${calisan ? 'Kontrol ediliyor…' : b ? b + ' reçeteyi kontrol et' : 'Hepsi kontrol edildi'}</button>`)}
  <div class="ic" style="padding-bottom:0"><div id="ozet">${a}</div><div class="ara"><input id="soz" type="search" value="${h(S.soz)}" placeholder="Reçete no, ilaç, tanı" aria-label="Ara ya da numara listesi yapıştır"><select id="donem" aria-label="Dönem"><option value="2026-12">Aralık 2026</option><option value="2026-11" ${S.donem === '2026-11' ? 'selected' : ''}>Kasım 2026</option></select></div>
  <div class="cip" role="group" aria-label="Grup">${[['', 'Tümü'], ['A', 'A'], ['B', 'B'], ['C', 'C'], ['uts', 'ÜTS bekleyen']].map(([k, v]) => `<button data-a="grup" data-k="${k}" aria-pressed="${S.grup === k}">${v}</button>`).join('')}<button data-a="ozetkop">Özeti kopyala</button></div></div><div id="satir">${z}</div></section>
  <section class="sag" aria-label="Reçete sonucu">${r ? detay(r) : '<div class="bos"><h2>Bir reçete seçin</h2><p>Neden hatalı olduğu ve ne yapılacağı burada görünür.</p></div>'}</section></div>`;
}
const sartlar = x => `<ul class="sart">${x.sonuc.map(y => `<li class="${y.durum}">${ik(y.durum)}<span>${y.ad}</span><span>${h(y.neden)}</span></li>`).join('')}</ul>`;
const ilacKut = (x, acik) => { const k = x.sonuc.filter(y => y.durum !== 'temiz'); return `<article class="kut"><div class="bas sira"><h3>${h(x.i.ad)}</h3>${et(x.durum)}</div><p class="k">${x.i.kutu} kutu · günde ${x.i.kez} × ${x.i.adet} ${x.i.birim}${x.madde ? ' · SUT ' + x.madde : ''}</p>${k.map(y => `<div class="sorun ${y.durum}"><b>${h(y.neden)}</b><span>${h(y.cozum)}</span></div>`).join('')}<details ${acik ? 'open' : ''}><summary>Bakılan ${x.sonuc.length} şart</summary>${sartlar(x)}</details></article>`; };
function detay(r) {
  const d = durum(r), s = sonuc(r), g = S.gorev[r.no], e = S.elden[r.no];
  return `<div class="det"><div class="bas"><button class="dug geri" data-a="kapat" aria-label="Listeye dön">${ik('sol')}</button><h2>${r.no}</h2>${et(d)}</div>
  <dl><dt>Hasta</dt><dd>${h(gizle(r.hasta))}, ${r.yas}, ${r.cins === 'K' ? 'kadın' : 'erkek'}</dd><dt>Reçete</dt><dd>${K.goster(r.tarih)}, ${r.grup} grubu, ${h(r.brans)}</dd><dt>Tanı</dt><dd>${h(r.tani.join(', '))}</dd></dl>
  ${d === 'bekler' ? `<div class="kut"><p>Bu reçete henüz kontrol edilmedi.</p><button class="dug ana" data-a="bir">Kontrol et</button></div>` : s.ilac.map(x => ilacKut(x)).join('')}
  ${r.rapor ? `<article class="kut"><h3>Rapor ${r.rapor.no}</h3><p class="k">${K.goster(r.rapor.bas)} – ${K.goster(r.rapor.bit)} · ${r.rapor.kurul ? 'Sağlık kurulu' : 'Uzman hekim'}${r.rapor.ilk ? ' · ilk rapor' : ''}</p><blockquote>${h(r.rapor.metin)}</blockquote></article>` : ''}
  <article class="kut"><h3>Kararınız</h3><div class="cip">${['temiz', 'elle', 'hata'].map(k => `<button data-a="elden" data-k="${k}" aria-pressed="${e?.durum === k}">${AD[k]}</button>`).join('')}${e ? '<button data-a="eldensil">Programınkine dön</button>' : ''}</div>
  <div class="sira">${r.uts === false ? `<button class="dug" data-a="uts">${S.uts.includes(r.no) ? 'ÜTS bildirildi, geri al' : 'ÜTS bildirildi'}</button>` : ''}<button class="dug" data-a="yanlis">${S.yanlis.includes(r.no) ? 'Yanlış bildirimi kaldır' : 'Sonuç yanlış'}</button><button class="dug" data-a="ekibe">Ekibe sor</button><button class="dug" data-a="hekim">Hekime mesaj</button><button class="dug" data-a="etikete">Etiket bas</button></div></article>
  <article class="kut"><h3>Not ve görev</h3>${(S.not[r.no] || []).map(n => `<p class="not"><b>${h(n.kim)}</b> <small>${h(n.saat)}</small><br>${h(n.yazi)}</p>`).join('')}<form data-f="not" class="ara" style="margin:0"><input id="notyaz" placeholder="Not yazın, hasta adı yazmayın" aria-label="Not" maxlength="300"><button class="dug">Ekle</button></form>
  ${g ? `<p><b>${h(g.is)}</b>, ${h(g.kime)}</p><button class="dug" data-a="gorevbit" data-k="${r.no}">Görev bitti</button>` : `<div class="cip">${[['Eczacı', 'Eczacı bakacak'], ['Teknisyen 1', 'Doktor aranacak'], ['Teknisyen 2', 'Hasta aranacak']].map(([k, i]) => `<button data-a="gorev" data-k="${k}" data-i="${i}">${i}</button>`).join('')}</div>`}</article></div>`;
}
function toplu() {
  const q = suz().filter(r => durum(r) === 'bekler'); if (!q.length || calisan) return; const top = q.length;
  const adim = () => { const r = q.shift(); if (r) { S.bakildi.push(r.no); if (S.ekran === 'recete') { const [a, z] = liste().split('@@'); $('#ozet').innerHTML = a; $('#satir').innerHTML = z; $('#toplu').textContent = (top - q.length) + ' / ' + top; $('#toplu').disabled = true; } menu(); calisan = setTimeout(adim, 130); return; }
    calisan = null; sakla(); ciz(); const l = suz(), n = k => l.filter(r => durum(r) === k).length; de(`Bitti. ${n('hata')} hatalı, ${n('elle')} elle bakılacak.`); soyle(`Kontrol bitti. ${n('hata')} hatalı, ${n('elle')} elle bakılacak reçete var.`); };
  calisan = setTimeout(adim, 60);
}

/* Canlı takip */
function takip() {
  const r = O.LISTE[medNo % 8], gel = O.YENI.slice(0, S.gelen).reverse(), bitti = S.gelen >= O.YENI.length;
  return ust('Canlı takip', 'Medula bağlanınca yeni reçeteler kendiliğinden gelir. Burada örneklerle deneyin.') + `<div class="ic dar"><section><div class="med"><header>Medula’da açık reçete (örnek)</header><div class="g"><div><small>Reçete no</small><b><mark>${r.no}</mark></b></div><div><small>Tarih</small><b>${K.goster(r.tarih)}</b></div><div><small>Fatura türü</small><b>${r.grup} grubu</b></div><div style="grid-column:1/-1"><small>İlaç</small><b>${r.ilac.map(i => h(i.ad)).join('<br>')}</b></div></div>
  <div class="yuzen"><button data-a="medkon">Bu reçeteyi kontrol et</button><button data-a="medson">Sonraki</button><button data-a="gitalt" data-k="asistan" data-i="sut">Asistan</button><button data-a="medtak">Takviye</button></div></div></section>
  <section class="bol"><h2>Otomatik kontrol</h2><label class="anah"><span>Yeni reçeteyi kendiliğinden kontrol et<small>Örnekte 6 saniyede bir reçete gelir.</small></span><input type="checkbox" id="oto" ${oto ? 'checked' : ''} ${bitti ? 'disabled' : ''}></label><label class="anah"><span>Sesli uyarı<small>Hatalı reçetede nedeni söyler.</small></span><input type="checkbox" id="ses" ${S.ses ? 'checked' : ''}></label>
  <div class="sira" style="margin:8px 0 14px"><button class="dug ana" data-a="yeni" ${bitti ? 'disabled' : ''}>Örnek reçete getir</button>${S.gelen ? '<button class="dug" data-a="yenisil">Baştan al</button>' : ''}</div>
  <ul class="akis">${gel.map(r => `<li><small>${r.grup} grubu</small><span><b>${r.no}</b><br><span class="k">${h(ilk(r))}</span></span>${et(durum(r))}</li>`).join('') || '<li class="bos" style="display:block">Henüz yeni reçete gelmedi.</li>'}</ul></section></div>`;
}
function yeni() {
  if (S.gelen >= O.YENI.length) return; const r = O.YENI[S.gelen++]; if (!S.bakildi.includes(r.no)) S.bakildi.push(r.no); if (S.gelen >= O.YENI.length) { clearInterval(oto); oto = null; }
  const d = durum(r), m = ilk(r); sakla(); if (S.ekran === 'takip') ciz(); else menu(); de(r.no + ': ' + AD[d]); if (d !== 'temiz') soyle((d === 'hata' ? 'Hata bulundu. ' : 'Elle bakın. ') + m);
}
const pencere = ic => { const p = $('#pencere'); p.innerHTML = ic; if (!p.open) p.showModal(); };
const sonucPen = r => { const s = sonuc(r), b = s.ilac.flatMap(x => x.sonuc).find(y => y.durum === s.durum && s.durum !== 'temiz'); pencere(`<div class="det"><div class="bas"><h2 id="pb">${r.no}</h2>${et(s.durum)}</div>${s.ilac.map(x => ilacKut(x)).join('')}<div class="sira"><button class="dug ana" data-a="penac" data-k="${r.no}">Reçeteyi aç</button><button class="dug" data-a="pen">Kapat</button></div></div>`); if (b) soyle((s.durum === 'hata' ? 'Hata bulundu. ' : 'Elle bakın. ') + b.neden); };

/* Asistan. Yapay zekâ bağlı değil: cevaplar SUT özetlerinden ve ilaç kartlarından gelir, bilmediğini söyler. */
const BOSSOZ = new Set('nasil nedir neler gerekli icin için mi mu ve ile bir raporu rapor raporda ilac ilaç sartlari şartları cikar çikar çikarmak olmali lazim var yok baska hastaligi hastalik hangi kadar kac'.split(' '));
const yolYaz = o => o.yol.map(y => `<div class="yol">${y.ad || y.tani ? `<b>${h([y.ad, y.madde && y.madde !== o.madde ? 'SUT ' + y.madde : ''].filter(Boolean).join(' · ') || 'Tanıya göre')}</b>` : ''}${y.tani ? `<p class="k">Tanı: ${h(y.tani.join(', '))}</p>` : ''}<ul>${y.satir.map(z => `<li>${h(z)}</li>`).join('')}</ul></div>`).join('') + (o.yasak.length ? `<p>${h(o.yasak.join(' '))}</p>` : '') + (o.eski ? `<p class="k">${K.goster(o.eski[0])} öncesi: ${h(o.eski[1])}</p>` : '');
function sutYanit(q) {
  const m = K.tr(q), w = m.split(/[^\p{L}\d.]+/u).filter(x => x.length > 2 && !BOSSOZ.has(x));
  const kg = !/ldl|\d\.\d/.test(m) && K.GRUP.find(g => w.some(y => y.length > 4 && !/^(tedavi|kullanim|hasta)/.test(y) && g.e.test(y)) || w.some(y => y.length > 4 && K.tr(g.ad).split(/[^\p{L}]+/u).some(z => z.length > 4 && y.startsWith(z))));
  if (kg) { const o = K.ozet(kg); return { kisa: o.ad + ', ' + (o.genel ? 'tebliğde özel şart görülmedi.' : 'SUT ' + o.madde + '.'), yol: o, uzun: '', diger: [] }; }
  const p = O.SUT.map(x => { const t = K.tr(x.no + ' ' + x.ad + ' ' + x.ara); return [x, w.reduce((n, y) => n + ((' ' + t).includes(' ' + y) || y.length > 5 && (' ' + t).includes(' ' + y.slice(0, -2)) ? y === 'ldl' ? 3 : 1 : 0), 0) + (m.includes(x.no.toLowerCase()) ? 5 : 0)]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1] || !!b[0].ozet - !!a[0].ozet);
  if (!p.length) return { kisa: 'Bu soruya uygun madde bulamadım.', uzun: 'Etkin madde, hastalık ya da madde numarası yazıp yeniden deneyin. Serbest sorular yapay zekâ bağlanınca yanıtlanacak.' };
  const x = p[0][0], kay = 'SUT ' + x.no + ', ' + x.ad; let kisa = kay + '.';
  const l = x.no === '4.2.28.A-1' && m.match(/(?:ldl|değer)\D{0,12}(\d{2,3})/);
  if (l) { const n = +l[1], yok = /hastali[gğ]i yok|başka.*yok|risk.*yok/.test(m), var_ = !yok && /diyabet|şeker hast|koroner|inme|kalp krizi/.test(m);
    kisa = n <= 70 ? `Hayır, LDL ${n} hiçbir durumda başlama sınırını geçmiyor.` : var_ ? `Evet, ek hastalığı varsa LDL ${n} yeterli görünüyor (sınır 70 üstü).` : n > 190 ? `LDL ${n} tek başına yeterli, ama en az bir hafta arayla iki ölçüm gerekir.` : yok ? `Hayır. Ek hastalık ve risk yoksa LDL’nin 190 üstünde olması gerekir, ${n} yetmiyor.` : `LDL ${n} tek başına yetmez, ek hastalık ve risk faktörlerine bakılmalı.`; }
  return { kisa, uzun: (l ? kay + '. ' : '') + (x.ozet || 'Bu maddede ilaç adı yazarak sorun, şartları kural tablosundan göstereyim.'), diger: p.slice(1, 4).map(y => y[0]) };
}
function ilacYanit(q) {
  const m = K.tr(q), x = Object.values(O.ILAC).find(i => m.includes(K.tr(i.etken)) || m.includes(K.tr(i.etken).slice(0, 7)) || m.includes(K.tr(i.ad.split(' ')[0])));
  if (!x) return { kisa: 'Bu ilacın bilgisi şablonda yok.', uzun: 'Şu ilaçları deneyebilirsiniz: ' + Object.values(O.ILAC).map(i => i.etken).join(', ') + '. Diğerleri yapay zekâ ve prospektüs bilgisi bağlanınca yanıtlanacak.' };
  if (/doz|yan etki|hamile|gebe|emzir|çocuk/.test(m)) return { kisa: 'Bu soruyu şimdilik yanıtlamıyorum.', uzun: 'Doz, yan etki ve gebelik bilgisi onaylı kısa ürün bilgisinden gelecek. Kaynağı bağlamadan cevap yazmak riskli olur.' };
  const t = { yoak: 'Kan sulandırıcı', statin: 'Statin', mide: 'Mide ilacı', tansiyon: 'Hipertansiyon', tiroid: 'Tiroid' }[x.grup], n = t ? O.takviye(new Set([t]), '41-65').n : [];
  return { kisa: x.kul, uzun: x.ad + '. ' + (n.length ? 'Birlikte dikkat: ' + n.map(y => y[0] + ' (' + y[1].replace(/\.$/, '').toLocaleLowerCase('tr') + ')').join('; ') + '.' : 'Şablonda ek uyarı tanımlı değil.') };
}
function asistan() {
  const a = S.alt.asistan; if (a === 'takviye') return ust('Takviye önerisi', 'Örnek içerik. Kullanmadan önce eczacı onaylamalı.', alt('asistan')) + takviye();
  const f = a === 'sut' ? sutYanit : ilacYanit, o = a === 'sut' ? ['Apiksaban raporunda ne yazmalı?', 'Beslenme ürünü şartları', 'İlk reçetede kaç kutu?'] : ['Levotiroksin nasıl kullanılır?', 'Metformin nasıl alınır?', 'Atorvastatin ile neye dikkat edilir?'];
  return ust(a === 'sut' ? 'SUT asistanı' : 'İlaç asistanı', a === 'sut' ? 'Yanıtlar kural tablosundan gelir. Tebliğ metni: ' + K.goster(K.METIN) + '.' : 'Örnek ilaç bilgileri, eczacı onayı bekliyor.', alt('asistan')) + `<div class="ic dar"><form class="sor" data-f="${a}"><input id="soru-${a}" placeholder="${a === 'sut' ? 'İlaç, hastalık ya da madde no' : 'İlaç adı ve sorunuz'}" aria-label="Sorunuz" maxlength="200"><button class="dug ana">Sor</button></form><div class="cip">${o.map(x => `<button data-a="sor" data-k="${h(x)}">${h(x)}</button>`).join('')}</div>
  <div class="soh">${S[a].slice(-8).reverse().map(q => { const y = f(q); return `<p class="ben">${h(q)}</p><div class="o"><b>${h(y.kisa)}</b><details open><summary>Detaylar</summary>${y.yol ? yolYaz(y.yol) : `<p>${h(y.uzun)}</p>`}${y.diger?.length ? `<p class="k">Diğer maddeler: ${y.diger.map(d => h(d.no + ' ' + d.ad)).join(' · ')}</p>` : ''}</details></div>`; }).join('')}</div>${S[a].length ? `<button class="dug" data-a="sohsil">Sohbeti temizle</button>` : ''}</div>`;
}
function takviye() {
  const t = S.tk, v = new Set(t.sec), y = O.takviye(v, t.yas), tus = (l, f) => `<div class="tus">${l.map(x => `<button data-a="tk" data-i="${f}" data-k="${h(x)}" aria-pressed="${f === 'sec' ? v.has(x) : t[f] === x}">${h(x)}</button>`).join('')}</div>`;
  const kol = (b, l, d, bos) => `<section class="kut one"><div class="bas sira" style="border:0;padding:0"><h2 style="flex:1">${b}</h2>${et(d).replace(AD[d], l.length)}</div>${l.map(x => `<div><h3>${h(x[0])}</h3><p>${h(x[1])}</p></div>`).join('') || `<p class="k">${bos}</p>`}</section>`;
  return `<div class="ic"><fieldset><legend>Yaş</legend>${tus(O.YAS, 'yas')}</fieldset><fieldset><legend>Cinsiyet</legend>${tus(['Erkek', 'Kadın'], 'cins')}</fieldset><fieldset><legend>Hastalığı</legend>${tus(O.HASTALIK, 'sec')}</fieldset><fieldset><legend>Kullandığı ilaç ve durumu</legend>${tus(O.DURUM.filter(x => t.cins === 'Kadın' || !x.startsWith('Gebe')), 'sec')}</fieldset><fieldset><legend>Şikâyeti</legend>${tus(O.SIKAYET, 'sec')}</fieldset>
  <div class="iki">${kol('Önerilebilir', y.e, 'temiz', 'Bu seçimle öneri yok.')}${kol('Önerilmez', y.n, 'hata', 'Bu seçimle bilinen uyarı yok. Yine de prospektüse bakın.')}${y.d.length ? kol('Diğer', y.d, 'elle', '') : ''}</div><p class="sira bol"><button class="dug" data-a="tkkop">Önerileri kopyala</button><button class="dug" data-a="tksil">Seçimleri temizle</button></p></div>`;
}

/* Hasta için */
const kacKez = i => i.kez === 1 ? 'Günde 1 kez, ' + i.adet + ' ' + i.birim : i.kez === 2 ? 'Sabah ' + i.adet + ', akşam ' + i.adet + ' ' + i.birim : 'Günde ' + i.kez + ' kez, ' + i.adet + ' ' + i.birim;
function hasta() {
  const a = S.alt.hasta, r = bul(S.hastaNo) || O.LISTE[3], sec = `<div class="ara yaz" style="grid-template-columns:1fr"><label>Reçete<select id="hastano">${tum().map(x => `<option value="${x.no}" ${x === r ? 'selected' : ''}>${x.no} · ${h(x.ilac.map(i => i.etken).join(', '))}</option>`).join('')}</select></label></div>`, yaz = `<button class="dug ana" data-a="yazdir">Yazdır</button>`, kop = `<button class="dug" data-a="hkop">Metni kopyala</button>`; let ic;
  if (a === 'etiket') ic = `<label class="anah yaz"><span>Büyük yazı</span><input type="checkbox" id="buyuk" ${S.buyuk ? 'checked' : ''}></label><div class="iki ${S.buyuk ? 'buyuk' : ''}">${r.ilac.map(i => `<div class="etk"><small>${h(i.ad)}</small><strong>${kacKez(i)}</strong><span>${h(i.kul)}</span><small>Begonya Eczanesi · ${K.goster(r.tarih)}</small></div>`).join('')}</div>`;
  else if (a === 'fis') ic = `<div class="kut"><h2>İlaç kullanım bilgisi</h2>${r.ilac.map(i => `<div class="not"><h3>${h(i.ad)}</h3><p><b>${kacKez(i)}</b></p><p>${h(i.kul)}</p></div>`).join('')}<small>Begonya Eczanesi · Sorularınız için eczacınıza danışın.</small></div>`;
  else ic = `<div class="kut tak">${r.ilac.map(i => { const b = K.bitis(r, i), s = i.raporlu ? K.ekle(b, -15) : null, g = K.fark(b, r.tarih), y = Math.max(0, Math.min(100, K.fark(O.BUGUN, r.tarih) / g * 100)); return `<div><h3>${h(i.ad)}</h3><div class="yol"><i style="width:${Math.max(y, 2)}%"></i></div><p>${s ? `<b>${K.goster(s)}</b> gününden sonra yeniden yazdırılabilir.` : 'Düzenli yazdırılan ilaç değil.'}</p><small>${K.goster(r.tarih)} alındı, ${K.goster(b)} günü biter.</small></div>`; }).join('')}</div>`;
  return ust({ etiket: 'İlaç etiketi', fis: 'Bilgi fişi', takvim: 'İlaç takvimi' }[a], 'Örnek reçetelerle çalışır, hastaya vermeyin. Kendi reçeteleriniz Medula bağlanınca gelir.', alt('hasta')) + `<div class="ic dar">${sec}${ic}<p class="sira bol yaz">${PANEL || window.top === window ? yaz : ''}${kop}</p></div>`;
}
const hastaMetin = () => { const r = bul(S.hastaNo) || O.LISTE[3]; return r.ilac.map(i => i.ad + '\n' + kacKez(i) + '. ' + i.kul + (i.raporlu && S.alt.hasta === 'takvim' ? '\nYeniden yazdırma: ' + K.goster(K.ekle(K.bitis(r, i), -15)) + ' sonrası' : '')).join('\n\n') + '\n\nBegonya Eczanesi'; };

/* Mesajlar. Şablonda yalnız bu cihazda durur, panelin ortak defterine bağlanınca ekiptekilere gider. */
const kanaldan = (m, k) => k === 'Herkes' ? m.kime === 'Herkes' : m.kimden === k && m.kime === S.kim || m.kimden === S.kim && m.kime === k;
const okunmadi = k => S.mesaj.filter(m => m.kimden !== S.kim && !m.okuyan.includes(S.kim) && (k ? kanaldan(m, k) : m.kime === 'Herkes' || m.kime === S.kim)).length;
function mesajlar() {
  const k = PANEL ? ['Herkes'] : ['Herkes', ...EKIP.filter(x => x !== S.kim)]; if (!k.includes(S.kanal)) S.kanal = 'Herkes';
  const say = Object.fromEntries(k.map(x => [x, x === S.kanal ? 0 : okunmadi(x)])), l = S.mesaj.filter(m => kanaldan(m, S.kanal)); l.forEach(m => { if (!m.okuyan.includes(S.kim)) m.okuyan.push(S.kim); });
  return `<div class="cip" role="group" aria-label="Kime">${k.map(x => `<button data-a="kanal" data-k="${x}" aria-pressed="${x === S.kanal}">${x}${say[x] ? ` (${say[x]} yeni)` : ''}</button>`).join('')}</div>
  <div class="soh" id="mesajlar">${l.map(m => { const b = PANEL ? m.benim || m.benim === undefined : m.kimden === S.kim; return `<div class="${b ? 'ben' : 'o'}"><small>${b ? 'Siz' : h(m.kimden)} · ${h(m.zaman)}</small><p>${h(m.yazi)}</p>${m.no ? `<button class="dug" data-a="penac" data-k="${h(m.no)}">${h(m.no)} reçetesini aç</button>` : ''}${b ? `<button class="sil" data-a="mesajsil" data-k="${m.id}">Sil</button>` : ''}</div>`; }).join('') || '<p class="bos">Henüz mesaj yok.</p>'}</div>
  ${ekNo ? `<p class="sira"><span class="et">${h(ekNo)} eklenecek</span><button class="dug" data-a="eksil">Kaldır</button></p>` : ''}<form class="sor" data-f="mesaj"><input id="mesajyaz" placeholder="${S.kanal === 'Herkes' ? 'Ekibe yazın' : S.kanal + ' için yazın'}" aria-label="Mesaj" maxlength="500" autocomplete="off"><button class="dug ana">Gönder</button></form><p class="k">Hasta adı ve kimlik numarası yazmayın. ${Ortak.yer('Mesajlar')}</p>`;
}

/* Diğer */
function diger() {
  const a = S.alt.diger; let b, p = '', ic;
  if (a === 'gorev') { b = 'Görevler'; const g = Object.entries(S.gorev).filter(([n]) => bul(n)); ic = `<ul class="adim">${g.map(([n, x]) => `<li><span><b>${h(x.is)}</b><br><span class="k">${n} · ${h(x.kime)} · ${h(ilk(bul(n)))}</span></span><span class="sira"><button class="dug" data-a="penac" data-k="${n}">Aç</button><button class="dug" data-a="gorevbit" data-k="${n}">Bitti</button></span></li>`).join('') || '<li class="bos" style="display:block">Açık görev yok.</li>'}</ul>`; }
  else if (a === 'mesaj') { b = 'Mesajlar'; p = PANEL ? '' : S.kim + ' olarak yazıyorsunuz. Diğer kişileri denemek için kullananı değiştirin.'; ic = mesajlar(); }
  else if (a === 'rapor') { b = 'Rapor kontrol'; p = 'Rapor PDF’lerini seçin ya da bilgileri elle yazın. Dosyalar bu cihazdan çıkmaz ve kaydedilmez.'; ic = tekRapor(); }
  else if (a === 'kural') { b = 'Kurallar'; p = 'Bir kontrolü kapatırsanız program o reçetelere “temiz” demez, “elle bak” der.'; ic = K.KONTROL.map(k => `<label class="anah"><span>${k.ad}<small>${k.acik}</small></span><input type="checkbox" data-kural="${k.id}" ${S.kapali[k.id] ? '' : 'checked'}></label>`).join('') + `<section class="bol"><h2>İlaç kuralları</h2><p class="k">Tebliğ metni: ${K.goster(K.METIN)}. Okuyup doğru bulduğunuz kuralı onaylayın.</p><input id="kuralara" type="search" placeholder="İlaç, hastalık ya da madde no" aria-label="Kural ara" value="${h(kuralSoz)}" autocomplete="off"><div id="kuralliste">${kuralListe()}</div></section>`; }
  else if (a === 'deneme') { b = 'Deneme'; p = 'Sonucu bilinen reçetelerle program karşılaştırılır.'; ic = vakalar() + '<section class="bol"><h2>Uydurma örnekler</h2>' + deneme() + '</section>'; }
  else if (a === 'takip') { b = 'Rapor takibi'; p = 'Süresi dolan raporlar. Maddedeki süre sınırı daha erkense o gün esas alınır.'; ic = raporTakip(); }
  else if (a === 'kesinti') { b = 'Kesinti defteri'; p = Ortak.yer('Kayıtlar'); ic = kesintiler(); }
  else { b = 'Bağlantı ve ayarlar'; ic = `<ul class="adim">${[['Medula bağlantısı', 'Eczanedeki bilgisayarda kurulacak. Şifre o bilgisayardan çıkmaz.', 0], ['SUT kurallarının tamamı', K.GRUP.length + ' kural yazıldı, tebliğ metni ' + K.goster(K.METIN) + '. Eczacı onayı bekliyor.', 1], ['Yapay zekâ', 'Serbest sorular için. Kullanımı ayrıca ücretli.', 0], ...(PANEL ? [] : [['Begonya paneline ekleme', 'Panelde kurulu.', 1]]), ['Telefondan başlatma ve evden Medula', 'En son adım.', 0]].map(([x, y, z]) => `<li><span><b>${x}</b><br><span class="k">${y}</span></span><span class="et ${z ? 'elle' : ''}">${z ? 'Başladı' : 'Bağlı değil'}</span></li>`).join('')}</ul>${PANEL ? '' : `<label class="bol">Kullanan<select id="kim2">${EKIP.map(x => `<option ${x === S.kim ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`}<p class="bol"><button class="dug" data-a="sifirla">Örneği baştan başlat</button></p>`; }
  return ust(b, p, alt('diger')) + `<div class="ic dar">${ic}</div>`;
}
const DAL = Object.values(SutKural.BRANS).filter(x => !/sertifika/.test(x)).concat('Aile hekimi', 'Çocuk kardiyoloji', 'Çocuk nöroloji', 'Çocuk metabolizma').sort((a, b) => a.localeCompare(b, 'tr')), ETKENLER = Object.fromEntries(K.ETKEN.filter(x => !/^(albumin|demir|progesteron|östradiol|levodopa|glukagon)$/.test(x)).map(x => [x, { etken: x, raporlu: true }]));
const etkenListe = () => `<datalist id="etkenler">${K.ETKEN.map(x => `<option value="${h(x)}">`).join('')}</datalist>`;
let kuralSoz = '';
function kuralListe() {
  const w = K.tr(kuralSoz).split(/\s+/).filter(Boolean), l = K.GRUP.filter(g => { const t = K.tr([g.ad, g.m, g.e.source, ...(g.tani || [])].join(' ')); return w.every(y => t.includes(y) || y.length > 4 && g.e.test(y)); }), n = K.GRUP.filter(g => S.onay[g.ad]).length;
  return `<p class="k">${l.length} kural · ${n} / ${K.GRUP.length} onaylı</p>` + (l.map(g => { const o = K.ozet(g), y = S.onay[g.ad]; return `<details class="kural"><summary><span><b>${h(g.ad)}</b><small>${g.genel ? 'Özel şart görülmedi' : 'SUT ' + h(g.m)}</small></span>${y ? '<span class="et temiz">Onaylı</span>' : ''}</summary>${yolYaz(o)}<p class="sira"><button class="dug" data-a="onay" data-k="${h(g.ad)}">${y ? 'Onayı geri al' : 'Onayla'}</button>${y ? `<span class="k">${h(y)}</span>` : ''}</p></details>`; }).join('') || '<p class="bos">Bu aramaya uyan kural yok. Listede olmayan ilaç “elle bak” olur.</p>');
}
const ORNEKTEK = { ilac: 'atorvastatin', mg: 20, ic: 30, yas: 52, hbrans: 'Aile hekimi', rbrans: 'İç hastalıkları', kez: 1, kutu: 1, tarih: O.BUGUN, bas: '2026-12-01', bit: '2028-11-30', doz: 1, ilk: '1', kurul: '0', tani: 'E78.0', metin: 'Hiperlipidemi. LDL 205 mg/dL (10.11.2026), LDL 199 mg/dL (20.11.2026).' };
function tekRapor() {
  const t = form || (PANEL ? {} : ORNEKTEK), yok = t.kurul === '2', bos = k => pdfNot?.bos?.includes(k) && !t[k] ? 'class="bosluk"' : '', g = (k, ad, tip, x = '') => `<label ${bos(k)}>${ad}<input id="t-${k}" name="${k}" type="${tip}" value="${h(t[k])}" required ${x}></label>`, sec = (k, ad, l) => `<label ${bos(k)}>${ad}<select id="t-${k}" name="${k}" required><option value="">Seçin</option>${l.map(([v, y]) => `<option value="${v}" ${v === t[k] ? 'selected' : ''}>${h(y)}</option>`).join('')}</select></label>`;
  return `<label class="yukle" id="birak"><b>${pdfNot?.bekle ? 'Okunuyor…' : 'Rapor PDF’lerini seçin'}</b><span class="k">Birden çok seçebilir ya da buraya bırakabilirsiniz</span><input type="file" id="pdf" accept="application/pdf,.pdf" multiple></label>${topluListe()}
  ${pdfNot?.hata ? `<div class="sorun hata" role="alert"><b>${h(pdfNot.hata)}</b></div>` : pdfNot?.ad ? `<div class="sorun elle" role="status"><b>${h(pdfNot.ad)} okundu. Kontrol etmeden önce raporla karşılaştırın.</b><span>${h(pdfNot.yazi)}</span></div>` : ''}
  <form data-f="tek" class="kut bol"><label>Barkod ya da ilaç adı<input id="ilacara" type="search" maxlength="60" autocomplete="off" placeholder="En az 3 harf ya da barkod"></label><div id="ilacliste" class="bulunan"></div><input type="hidden" name="barkod" value="${h(t.barkod)}"><input type="hidden" name="ad" value="${h(t.ad)}">${secilen(t)}<div class="iki alan">${g('ilac', 'Etken madde', 'text', 'list="etkenler" maxlength="200" autocomplete="off" autocapitalize="off"')}${g('mg', 'Miktar (mg)', 'number', 'min="0" max="5000" step="any"').replace(' required', '')}${g('ic', 'Kutuda kaç adet', 'number', 'min="1" max="1000"')}</div>${etkenListe()}<datalist id="branslar">${DAL.map(x => `<option value="${h(x)}">`).join('')}</datalist><h3>Reçetede</h3><div class="iki alan">${g('tarih', 'Tarih', 'date')}${g('tani', 'Tanı kodu', 'text', 'maxlength="60"')}${g('kez', 'Günlük doz', 'number', 'min="0.25" max="24" step="any"')}${g('kutu', 'Kutu', 'number', 'min="1" max="99"')}${g('hbrans', 'Yazan hekimin branşı', 'text', 'list="branslar" maxlength="60"')}${g('yas', 'Hastanın yaşı', 'number', 'min="0" max="120"')}${sec('ilk', 'Kullanım', [['1', 'İlk kez'], ['0', 'Devam ediyor']])}${g('onceki', 'Önceki ilacın biteceği gün', 'date').replace(' required', '')}</div>
  <h3>Raporda</h3><div class="iki alan">${sec('kurul', 'Rapor türü', [['0', 'Uzman hekim'], ['1', 'Sağlık kurulu'], ['2', 'Rapor yok']])}${yok ? '' : g('bas', 'Başlangıç', 'date') + g('bit', 'Bitiş', 'date') + g('doz', 'Günlük doz', 'number', 'min="0.25" max="24" step="any"') + g('gecmis', 'Önceki raporlar toplamı (ay)', 'number', 'min="0" max="600"').replace(' required', '')}</div>${yok ? '' : g('rbrans', 'Raporu yazan branşlar, virgülle ayırın', 'text', 'maxlength="200" list="branslar"') + `<label>Açıklama<textarea id="t-metin" name="metin" rows="5" maxlength="3000" required>${h(t.metin)}</textarea></label>`}<div class="sira"><button class="dug ana">Kontrol et</button><button type="button" class="dug" data-a="tekbos">Formu boşalt</button></div></form>` + (tek ? `<section class="bol" id="teks">${kontrolEt(tekR(tek)).ilac.map(x => ilacKut(x, true)).join('')}${sonucKaydet()}</section>` : '');
}
async function pdfOku(f) {
  if (!f || pdfNot?.bekle) return; const ciz2 = () => { if (S.ekran === 'diger' && S.alt.diger === 'rapor') ciz(); }; tek = null; pdfNot = { bekle: true }; ciz2();
  try { const a = RaporOku.oku(await RaporOku.pdf(f), ETKENLER, DAL), dl = a.ilaclar.filter(k => a.dozlar[k]), AL = { ilac: 'ilaç', rbrans: 'rapor branşı', bas: 'başlangıç', bit: 'bitiş', doz: 'rapor dozu', tani: 'tanı kodu', kurul: 'rapor türü', ilk: 'ilk ya da devam' }; if (!a.ilac && dl.length === 1) { a.ilac = dl[0]; a.doz = a.dozlar[dl[0]]; } form = { ...a, tarih: '', kez: '', kutu: '', mg: '', ic: '', yas: '', hbrans: '', onceki: '', gecmis: '' };
    const bos = Object.keys(AL).filter(k => !a[k]), n = [];
    if (a.ilaclar.length > 1) n.push('Raporda birden çok ilaç adı geçiyor: ' + a.ilaclar.join(', ') + (a.ilac ? '. Dozu yazılı olan seçildi, kontrol edin.' : '. Doğrusunu yazın.')); else if (!a.ilac) n.push('İlaç kural listesinde yok.');
    if (bos.length) n.push('Bulunamayan: ' + bos.map(k => AL[k]).join(', ') + '.'); if (!a.metinTam) n.push('Açıklama bölümü ayrılamadı, yazının tamamı alındı.'); n.push('Reçete bilgilerini ve hastanın yaşını siz yazın.');
    pdfNot = { ad: f.name, yazi: n.join(' '), bos: [...bos, 'tarih', 'kez', 'kutu', 'ic', 'yas', 'hbrans'], dozlar: a.dozlar };
  } catch (e) { pdfNot = { hata: RaporOku.hata(e) }; }
  ciz2();
}
const tekR = t => ({ no: 'TEK', tarih: t.tarih, yas: +t.yas, brans: t.hbrans, tani: t.tani.toUpperCase().split(/[\s,;]+/).filter(Boolean), ilac: [{ ad: t.ad || t.ilac + (t.mg ? ' ' + t.mg + ' mg' : ''), barkod: t.barkod || undefined, etken: t.ilac, mg: +t.mg || undefined, ic: +t.ic, birim: 'adet', raporlu: t.kurul !== '2', kez: +t.kez, adet: 1, kutu: +t.kutu, ilk: t.ilk === '1', onceki: t.onceki || null }], rapor: t.kurul === '2' ? null : { no: 'girilen', bas: t.bas, bit: t.bit, brans: t.rbrans.split(/[,;]+/).map(x => x.trim()).filter(Boolean), doz: { [t.ilac]: +t.doz }, metin: t.metin, ilk: t.ilk === '1', kurul: t.kurul === '1', gecmisAy: t.gecmis ? +t.gecmis : undefined } });
function deneme() {
  const l = [...O.LISTE, ...O.YENI].map(r => ({ r, d: kontrolEt(r).durum })), kac = l.filter(x => x.r.gercek === 'hata' && x.d === 'temiz'), faz = l.filter(x => x.r.gercek === 'temiz' && x.d === 'hata'), el = l.filter(x => x.d === 'elle').length, yak = l.filter(x => x.r.gercek === 'hata' && x.d === 'hata').length;
  return `<div class="buyukler"><span><b>${l.length}</b>reçete denendi</span><span><b style="color:var(--temiz)">${yak}</b>hata yakalandı</span><span><b style="color:var(--elle)">${el}</b>elle bakılacak</span><span><b style="color:var(--hata)">${kac.length}</b>hata kaçtı</span><span><b>${faz.length}</b>boş yere uyardı</span></div><section class="bol"><h2>Kaçan hatalar</h2><ul class="adim">${kac.map(x => `<li><span><b>${x.r.no}</b><br><span class="k">${h(x.r.aciklama || 'Nedeni incelenecek.')}</span></span><button class="dug" data-a="penac" data-k="${x.r.no}">Aç</button></li>`).join('') || '<li>Kaçan hata yok.</li>'}</ul></section><section class="bol"><h2>Yanlış bildirilenler</h2><ul class="adim">${S.yanlis.filter(bul).map(n => `<li><span><b>${n}</b><br><span class="k">${h(ilk(bul(n)))}</span></span><button class="dug" data-a="penac" data-k="${n}">Aç</button></li>`).join('') || '<li class="k">Henüz bildirim yok.</li>'}</ul></section>`;
}

const CIZ = { recete, takip, asistan, hasta, diger };
function ciz(basa) {
  const s = $('#sayfa'), y = s.scrollTop, k = [...s.querySelectorAll('.sol,.sag')].map(e => e.scrollTop), o = document.activeElement?.dataset, od = o?.a && [o.a, o.k, o.i];
  s.innerHTML = CIZ[S.ekran](); menu(); sakla(); s.scrollTop = basa ? 0 : y; s.querySelectorAll('.sol,.sag').forEach((e, i) => { e.scrollTop = basa && i ? 0 : k[i] || 0; });
  if (od) [...document.querySelectorAll('[data-a="' + od[0] + '"]')].find(e => e.dataset.k === od[1] && e.dataset.i === od[2])?.focus({ preventScroll: true });
}
const git = (e, a) => { S.ekran = e; if (a) S.alt[e] = a; secili = e === 'recete' ? secili : null; try { history.replaceState(null, '', '#' + e); } catch {} ciz(true); };
let listeY = 0; const mobil = () => matchMedia('(max-width:899px)').matches;

const IS = {
  git: (k) => { if (k === 'recete') secili = null; git(k); }, alt: k => { S.alt[S.ekran] = k; ciz(true); }, gitalt: (k, i) => git(k, i), toplu, durum: k => { S.durum = S.durum === k ? '' : k; ciz(); }, grup: k => { S.grup = k; ciz(); },
  sec: k => { if (mobil()) listeY = $('#sayfa').scrollTop; secili = k; ciz(mobil()); const g = $('.sag'); if (g) g.scrollTop = 0; }, kapat: () => { secili = null; ciz(); $('#sayfa').scrollTop = listeY; },
  bir: () => { S.bakildi.push(secili); ciz(); }, elden: k => { S.elden[secili] = { durum: k, kim: S.kim }; if (!S.bakildi.includes(secili)) S.bakildi.push(secili); ciz(); de('İşaretlendi'); }, eldensil: () => { delete S.elden[secili]; ciz(); },
  uts: () => { S.uts = S.uts.includes(secili) ? S.uts.filter(x => x !== secili) : [...S.uts, secili]; ciz(); }, yanlis: () => { const v = S.yanlis.includes(secili); S.yanlis = v ? S.yanlis.filter(x => x !== secili) : [...S.yanlis, secili]; ciz(); de(v ? 'Kaldırıldı' : 'Deneme listesine eklendi'); },
  hekim: () => { const r = bul(secili), l = sorunlar(r); kopyala('Sayın hekimim, ' + r.no + ' numaralı reçete için:\n' + (l.length ? l.map(x => '- ' + x.ilac + ': ' + x.neden + ' ' + x.cozum).join('\n') : '- ') + '\nBegonya Eczanesi'); },
  ekibe: () => { ekNo = secili; git('diger', 'mesaj'); $('#mesajyaz').focus(); }, eksil: () => { ekNo = null; ciz(); }, kanal: k => { S.kanal = k; ciz(); }, mesajsil: k => { S.mesaj = S.mesaj.filter(m => m.id !== k || !(PANEL ? m.benim !== false : m.kimden === S.kim)); ciz(); },
  ...EKIS, ...TOPLUIS,
  onay: k => { if (S.onay[k]) delete S.onay[k]; else S.onay[k] = S.kim + ', ' + K.goster(new Date().toISOString().slice(0, 10)); sakla(); const a = [...document.querySelectorAll('.kural[open]')].map(e => e.querySelector('[data-k]').dataset.k); $('#kuralliste').innerHTML = kuralListe(); document.querySelectorAll('.kural').forEach(e => { if (a.includes(e.querySelector('[data-k]').dataset.k)) e.open = true; }); [...document.querySelectorAll('[data-a="onay"]')].find(e => e.dataset.k === k)?.focus({ preventScroll: true }); },
  tekbos: () => { form = {}; tek = pdfNot = null; ciz(); },
  etikete: () => { S.hastaNo = secili; git('hasta', 'etiket'); }, gorev: (k, i) => { S.gorev[secili] = { kime: k, is: i }; ciz(); de('Görev verildi: ' + k); }, gorevbit: k => { delete S.gorev[k]; ciz(); },
  ozetkop: () => { const l = suz().filter(r => ['hata', 'elle'].includes(durum(r))); kopyala('Kontrol özeti (örnek veriler)\n' + l.map(r => `${r.no} · ${AD[durum(r)]} · ${ilk(r)}`).join('\n')); },
  yeni, yenisil: () => { O.YENI.forEach(r => { S.bakildi = S.bakildi.filter(x => x !== r.no); }); S.gelen = 0; ciz(); }, medson: () => { medNo++; ciz(); }, medkon: () => { const r = O.LISTE[medNo % 8]; if (!S.bakildi.includes(r.no)) S.bakildi.push(r.no); sakla(); menu(); sonucPen(r); },
  medtak: () => { const r = O.LISTE[medNo % 8], M = { statin: 'Statin', yoak: 'Kan sulandırıcı', mide: 'Mide ilacı', tansiyon: 'Hipertansiyon', seker: 'Diyabet', tiroid: 'Tiroid' }; S.tk = { yas: r.yas > 65 ? '65+' : r.yas > 40 ? '41-65' : r.yas > 12 ? '13-40' : '0-12', cins: r.cins === 'K' ? 'Kadın' : 'Erkek', sec: [...new Set(r.ilac.map(i => M[i.grup]).filter(Boolean))] }; git('asistan', 'takviye'); },
  pen: () => $('#pencere').close(), penac: k => { if ($('#pencere').open) $('#pencere').close(); const r = bul(k); if (!r) return de('Bu örnek Canlı takip’te gelince açılır'); S.donem = r.tarih.slice(0, 7); S.soz = S.grup = S.durum = ''; secili = k; git('recete'); },
  sor: k => { S[S.alt.asistan].push(k); ciz(); }, sohsil: () => { S[S.alt.asistan] = []; ciz(); }, tk: (k, i) => { const t = S.tk; if (i === 'sec') t.sec = t.sec.includes(k) ? t.sec.filter(x => x !== k) : [...t.sec, k]; else t[i] = k; if (t.cins === 'Erkek') t.sec = t.sec.filter(x => !x.startsWith('Gebe')); ciz(); }, tksil: () => { S.tk.sec = []; ciz(); },
  tkkop: () => { const y = O.takviye(new Set(S.tk.sec), S.tk.yas), m = (b, l) => l.length ? b + '\n' + l.map(x => '- ' + x[0] + ': ' + x[1]).join('\n') + '\n' : ''; kopyala(m('Önerilebilir', y.e) + m('Önerilmez', y.n) + m('Diğer', y.d)); },
  yazdir: () => print(), hkop: () => kopyala(hastaMetin()), sifirla: () => { clearInterval(oto); oto = null; clearTimeout(calisan); calisan = null; S = { ...structuredClone(ILK), ...Object.fromEntries(['vaka', 'kesinti', 'ekkural', 'takip', 'onay'].map(k => [k, S[k]])) }; S.ekran = 'diger'; S.alt.diger = 'ayar'; tek = form = pdfNot = ekNo = kuralForm = null; kesForm = {}; ciz(); de('Örnek baştan başladı'); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) IS[b.dataset.a]?.(b.dataset.k, b.dataset.i); });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target, k = f.dataset.f;
  if (k === 'not') { const y = $('#notyaz').value.trim(); if (!y) return; (S.not[secili] ||= []).push({ kim: S.kim, saat: saat(), yazi: y }); ciz(); }
  else if (k === 'tek') { tek = form = Object.fromEntries(new FormData(f)); ciz(); $('#teks').scrollIntoView({ block: 'start' }); }
  else if (k === 'mesaj') { const y = $('#mesajyaz').value.trim(); if (!y && !ekNo) return; if (/(^|\D)\d{11}(\D|$)/.test(y)) return de('11 haneli numara var, gönderilmedi');
    S.mesaj.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kimden: S.kim, uid: Ortak.uid() || undefined, kime: S.kanal, yazi: y || 'Bu reçeteye bakar mısın?', no: ekNo || undefined, zaman: new Date().toLocaleDateString('tr', { day: '2-digit', month: '2-digit' }) + ' ' + saat(), okuyan: [S.kim] }); ekNo = null; ciz(); $('#mesajyaz').focus(); $('#mesajyaz').scrollIntoView({ block: 'nearest' }); }
  else if (EKFORM[k]) EKFORM[k](Object.fromEntries(new FormData(f)));
  else if (k) { const i = $('input', f), y = i.value.trim(); if (y) { S[k].push(y); ciz(); $('#soru-' + k).focus(); } } });
document.addEventListener('input', e => { if (e.target.id === 'kuralara') { kuralSoz = e.target.value; $('#kuralliste').innerHTML = kuralListe(); return; } if (e.target.id === 'ilacara') { $('#ilacliste').innerHTML = ilacBulunan(e.target.value); return; } if (e.target.id === 't-ilac' && e.target.form.barkod.value) { e.target.form.barkod.value = e.target.form.ad.value = ''; $('#ilacsec')?.remove(); } if (e.target.form?.dataset.f === 'tek') { form = { ...form, ...Object.fromEntries(new FormData(e.target.form)) }; } if (e.target.form?.dataset.f === 'kesinti') kesForm = Object.fromEntries(new FormData(e.target.form)); if (e.target.form?.dataset.f === 'eczkural') kuralForm = Object.fromEntries(new FormData(e.target.form)); if (e.target.id === 'soz') { S.soz = e.target.value; const [a, z] = liste().split('@@'); $('#ozet').innerHTML = a; $('#satir').innerHTML = z; const b = suz().filter(r => durum(r) === 'bekler').length; if (!calisan) { $('#toplu').disabled = !b; $('#toplu').textContent = b ? b + ' reçeteyi kontrol et' : 'Bekleyen yok'; } sakla(); } });
document.addEventListener('change', e => { const t = e.target;
  if (t.id === 'pdf') { pdfSec(t.files); return; }
  if (t.id === 't-kurul') { form = { ...form, ...Object.fromEntries(new FormData(t.form)) }; ciz(); return; }
  if (t.id === 't-ilac' && pdfNot?.dozlar) { form.doz = $('#t-doz').value = pdfNot.dozlar[t.value] || ''; return; }
  if (t.id === 'kim' || t.id === 'kim2') { S.kim = t.value; ciz(); } else if (t.id === 'donem') { S.donem = t.value; secili = null; ciz(); } else if (t.id === 'hastano') { S.hastaNo = t.value; ciz(); } else if (t.id === 'buyuk') { S.buyuk = t.checked; ciz(); } else if (t.id === 'ses') { S.ses = t.checked; sakla(); }
  else if (t.id === 'oto') { clearInterval(oto); oto = t.checked ? setInterval(yeni, 6000) : null; if (oto) yeni(); } else if (t.dataset.kural) { if (t.checked) delete S.kapali[t.dataset.kural]; else S.kapali[t.dataset.kural] = true; sakla(); menu(); } });
document.addEventListener('dragover', e => { if (e.target.closest?.('#birak') || e.dataTransfer?.types.includes('Files')) e.preventDefault(); });
document.addEventListener('drop', e => { if (e.target.closest?.('#birak')) { e.preventDefault(); pdfSec(e.dataTransfer.files); } else if (e.dataTransfer?.files.length) e.preventDefault(); });
addEventListener('storage', e => { if (e.key === ANAHTAR && e.newValue) try { S.mesaj = JSON.parse(e.newValue).mesaj || S.mesaj; menu(); if (S.ekran === 'diger' && S.alt.diger === 'mesaj' && !$('#mesajyaz').value) ciz(); } catch {} });
addEventListener('hashchange', () => { const k = location.hash.slice(1); if (BOLUM[k] && k !== S.ekran) git(k); });
if (BOLUM[location.hash.slice(1)]) S.ekran = location.hash.slice(1);
if (!mobil()) secili = '3ORN12M';
if (PANEL && S.ekran === 'recete') S.ekran = 'diger';
if (!PANEL) ciz(true); Ortak.basla(); // panelde giriş yapan kişi gelmeden ekran çizilmez
