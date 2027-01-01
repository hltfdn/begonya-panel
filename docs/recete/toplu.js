// Birden çok rapor PDF'i tek seferde okunur. Yalnız rapora bakılır: reçetedeki doz, kutu ve hekim bilinmediği için ayrıca kontrol edilir.
// Liste bellekte durur, kaydedilmez. Yazı PDF'den okunduğu için tarih dışındaki sorunlar kesin hata sayılmaz, "elle bak" olur.
let topluR = [], topluIs = 0;
const RAPORDA = ['sure', 'tani', 'brans', 'rapsure', 'ozel', 'donem', 'guncel', 'eczane'];
function raporBak(a) {
  const elle = (neden, cozum) => ({ durum: 'elle', neden, cozum }), l = [], ek = (ad, x) => l.push({ ad, ...x }), b = bugun();
  if (!a.ilaclar.length) ek('İlaç', elle('Raporda tanınan ilaç bulunamadı.', 'Raporu elle açın.'));
  if (!a.bas || !a.bit) ek('Rapor süresi', elle('Başlangıç ya da bitiş tarihi okunamadı.', 'Tarihlere raporda bakın.'));
  if (!a.kurul) ek('Rapor türü', elle('Uzman raporu mu, kurul raporu mu okunamadı.', 'Rapor türüne bakın.'));
  if (!a.rbrans) ek('Branş', elle('Raporu yazan branş okunamadı.', 'Branşa raporda bakın.'));
  if (!a.tani) ek('Tanı kodu', elle('Tanı kodu okunamadı.', 'Tanıya raporda bakın.'));
  if (!a.metinTam) ek('Açıklama', elle('Açıklama bölümü ayrılamadı.', 'Açıklamayı raporda okuyun.'));
  let son = a.bit || '';
  if (a.bas && a.bit) for (const k of a.ilaclar) {
    if (!a.dozlar[k]) ek(k, elle(k + ' dozu okunamadı.', 'Raporun ilacı mı, yalnız açıklamada mı geçiyor, bakın.'));
    const r = { no: 'PDF', tarih: b, yas: undefined, brans: '', tani: a.tani.split(', ').filter(Boolean), ilac: [{ ad: k, etken: k, raporlu: true, kez: 1, adet: 1, kutu: 1, birim: 'adet', ilk: a.ilk === '1' }], rapor: { no: 'PDF', bas: a.bas, bit: a.bit, brans: a.rbrans.split(', ').filter(Boolean), doz: a.dozlar[k] ? { [k]: +a.dozlar[k] } : {}, metin: a.metin, ilk: a.ilk === '1', kurul: a.kurul === '1' } };
    for (const y of kontrolEt(r).ilac[0].sonuc) { if (!RAPORDA.includes(y.id) || y.durum === 'temiz' || y.id === 'brans' && (!a.kurul || !a.rbrans) || y.id === 'tani' && !a.tani) continue; ek(y.ad, { ...y, durum: y.id === 'sure' ? y.durum : 'elle', neden: (a.ilaclar.length > 1 && y.id !== 'sure' ? k + ': ' : '') + y.neden }); }
    const z = K.raporSon(r, r.ilac[0]); if (z < son) son = z;
  }
  const g = new Set(), t = l.filter(x => !g.has(x.neden) && g.add(x.neden));
  return { durum: t.some(x => x.durum === 'hata') ? 'hata' : t.length ? 'elle' : 'temiz', sorun: t, son };
}
async function pdfSec(f) {
  const l = [...f || []]; if (!l.length || topluIs) return; if (l.length === 1) return pdfOku(l[0]); const al = l.slice(0, 300);
  topluR = []; tek = form = pdfNot = null; topluIs = al.length; const goster = () => { if (S.ekran === 'diger' && S.alt.diger === 'rapor') ciz(); }; goster();
  for (const d of al) { let x; try { const a = RaporOku.oku(await RaporOku.pdf(d), ETKENLER, DAL); x = { ad: d.name, d, a, ...raporBak(a) }; } catch (e) { x = { ad: d.name, durum: 'elle', sorun: [{ ad: 'Dosya', durum: 'elle', neden: RaporOku.hata(e), cozum: '' }], son: '' }; }
    topluR.push(x); topluIs = al.length - topluR.length || 0; const p = $('#topsay'); if (p) p.textContent = topluR.length + ' / ' + al.length + ' rapor okundu'; }
  topluIs = 0; goster(); de(al.length + ' rapora bakıldı' + (l.length > al.length ? ', ' + (l.length - al.length) + ' dosya sonraya kaldı' : ''));
}
function topluListe() {
  if (!topluR.length && !topluIs) return ''; if (topluIs) return `<p class="k" id="topsay" role="status">${topluR.length} rapor okundu</p>`;
  const SR = { hata: 0, elle: 1, temiz: 2 }, l = topluR.map((x, i) => ({ x, i })).sort((a, b) => SR[a.x.durum] - SR[b.x.durum]), n = k => topluR.filter(x => x.durum === k).length;
  return `<section class="bol" id="toplul"><h2>${topluR.length} rapora bakıldı</h2><p class="k">${n('hata')} hatalı, ${n('elle')} elle bakılacak, ${n('temiz')} raporda sorun görülmedi. Yalnız raporlara bakıldı, reçetedeki doz ve kutu bu listede yok. Liste kaydedilmez.</p><ul class="adim">${l.map(({ x, i }) => `<li><span><b>${h(x.a?.ilaclar.join(', ') || 'İlaç bulunamadı')}</b> ${x.durum === 'temiz' ? `<span class="et temiz">${ik('temiz')}Sorun görülmedi</span>` : et(x.durum)}<br><span class="k">${h(x.ad)}${x.son ? ' · ' + K.goster(x.son) + ' gününe kadar' : ''}</span>${x.sorun.slice(0, 4).map(y => `<br>${h(y.neden)}`).join('')}${x.sorun.length > 4 ? `<br><span class="k">${x.sorun.length - 4} konu daha</span>` : ''}</span>${x.a ? `<span class="sira"><button class="dug" data-a="topluac" data-k="${i}">Reçeteyle kontrol et</button></span>` : ''}</li>`).join('')}</ul><p class="sira bol"><button class="dug" data-a="toplukop">Listeyi kopyala</button><button class="dug" data-a="toplusil">Listeyi kapat</button></p></section>`;
}
const TOPLUIS = {
  topluac: async k => { await pdfOku(topluR[+k].d); $('form[data-f="tek"]')?.scrollIntoView({ block: 'start' }); }, toplusil: () => { topluR = []; ciz(); },
  toplukop: () => kopyala(topluR.filter(x => x.durum !== 'temiz').map(x => x.ad + ' · ' + AD[x.durum] + ' · ' + x.sorun.map(y => y.neden).join(' ')).join('\n') || 'Raporlarda sorun görülmedi.')
};
