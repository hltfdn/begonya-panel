// Reçete kontrol motoru. Ekrandan bağımsızdır, node ile sınanır (sinama.js).
// Değişmez ilke: emin olunmayan hiçbir ilaç "temiz" sayılmaz, "elle" olur.
const Kurallar = (() => {
  const GUN = 864e5;
  // Türkçe küçük harf "INR"yi "ınr" yapar; aramada ı ve i aynı sayılır. Desenlerde hep i kullanın.
  const tr = s => String(s).replace(/İ/g, 'i').toLocaleLowerCase('tr').replace(/ı/g, 'i');
  const t = s => { const [y, a, g] = s.split('-').map(Number); return Date.UTC(y, a - 1, g); };
  const ekle = (s, n) => new Date(t(s) + n * GUN).toISOString().slice(0, 10);
  const ayEkle = (s, n) => { const [y, a, g] = s.split('-').map(Number), son = new Date(Date.UTC(y, a - 1 + n + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, a - 1 + n, Math.min(g, son))).toISOString().slice(0, 10); };
  const goster = s => s.split('-').reverse().join('.');
  const fark = (a, b) => Math.round((t(a) - t(b)) / GUN);
  const ok = neden => ({ durum: 'temiz', neden }), hata = (neden, cozum) => ({ durum: 'hata', neden, cozum }), elle = (neden, cozum) => ({ durum: 'elle', neden, cozum });
  const gunluk = i => i.kez * i.adet;
  const bitis = (r, i) => ekle(r.tarih, Math.floor(i.kutu * i.ic / gunluk(i)));
  const EK_HASTALIK = /diabetes mellitus|diyabet|koroner|miyokard|inme|periferik arter|abdominal aort|karotid/;

  // İlaç grupları. madde: ilgili SUT maddesi. ozel: gruba özgü kontrol. genel: özel şartı olmayan grup.
  const GRUP = {
    statin: { ad: 'Kolesterol (statin)', madde: '4.2.28.A-1', tani: ['E78'], brans: null, ozel(r, i) {
      const m = tr(r.rapor.metin), ldl = [...m.matchAll(/ldl[^0-9]{0,12}(\d{2,3})/g)].map(x => +x[1]);
      if (!r.rapor.ilk) return ok('Devam raporu. Yenilemede yeni lipid tetkiki istenmiyor.');
      if (!ldl.length) return /ldl|lipid/.test(m) ? elle('Raporda LDL geçiyor ama değeri okunamadı.', 'Raporu açıp LDL değerlerine bakın.') : hata('İlk raporda LDL değeri yazmıyor.', 'Hekimden tarihli LDL sonuçlarını rapora eklemesini isteyin.');
      const en = Math.min(...ldl);
      if (EK_HASTALIK.test(m)) return en > 70 ? ok('LDL ' + ldl.join(' ve ') + ', eşlik eden hastalık yazılı.') : hata('LDL ' + en + ', 70 sınırının üstünde değil.', 'Hekimle görüşün, başlama şartı sağlanmıyor.');
      if (ldl.length < 2) return hata('İlk raporda tek LDL ölçümü var, en az bir hafta arayla iki ölçüm gerekiyor.', 'İkinci LDL sonucunu rapora ekletin.');
      if (en > 190) return ok('İki LDL ölçümü de 190 üstünde: ' + ldl.join(' ve ') + '.');
      if (en <= 130) return hata('LDL ' + en + ' ve raporda ek hastalık yazmıyor.', 'Hekimle görüşün, başlama şartı sağlanmıyor.');
      return elle('LDL ' + ldl.join(' ve ') + '. Ek risk faktörü sayısı raporda net değil.', 'LDL 160 üstünde iki, 130 üstünde üç risk faktörü aranıyor. Raporda sayın.');
    } },
    yoak: { ad: 'Kan sulandırıcı (apiksaban grubu)', madde: '4.2.15.D-1', tani: ['I48'], kurul: true, ozel(r) {
      const m = tr(r.rapor.metin);
      if (!/atriyal fibrilasyon|nvaf/.test(m)) return elle('Raporda nonvalvüler atriyal fibrilasyon ifadesi bulunamadı.', 'Endikasyonu elle okuyun, başka bir madde geçerli olabilir.');
      if (!/inme|iskemik atak|75 yaş|nyha|diabetes|diyabet|hipertansiyon/.test(m)) return hata('Raporda aranan risk durumlarından hiçbiri yazmıyor.', 'İnme öyküsü, 75 yaş ve üstü, kalp yetmezliği, diyabet veya hipertansiyondan uygun olanı ekletin.');
      if (!/varfarin/.test(m)) return hata('Raporda varfarin kullanımı ve INR sonucu yazmıyor.', 'Varfarin süresini ve son 5 INR ölçümünü rapora ekletin.');
      return /inr/.test(m) || /serebrovasküler/.test(m) ? ok('Risk durumu, varfarin ve INR bilgisi yazılı.') : elle('Varfarin yazıyor, INR sonuçları net değil.', 'Raporda son 5 INR ölçümüne bakın.');
    } },
    beslenme: { ad: 'Beslenme ürünü', madde: '4.2.8.A', tani: ['E43', 'E44', 'E46'], ozel(r) {
      const m = tr(r.rapor.metin), a = /%\s?\d+|vki|vücut kütle/.test(m), b = /alim/.test(m);
      return a && b ? elle('Kilo kaybı ve besin alımı yazılı. Değerlerin şartı karşıladığını siz onaylayın.', 'Kilo kaybı oranı, VKİ ve eşlik eden hastalığı okuyun.') : hata('Raporda ' + (a ? 'besin alımındaki azalma' : 'kilo kaybı oranı veya VKİ') + ' yazmıyor.', 'Eksik bilgiyi rapora ekletin.');
    } },
    tansiyon: { ad: 'Tansiyon', madde: '4.1.4', tani: ['I10', 'I11'], genel: true },
    seker: { ad: 'Şeker (metformin)', madde: '4.1.4', tani: ['E11'], genel: true },
    tiroid: { ad: 'Tiroid', madde: '4.1.4', tani: ['E03'], genel: true },
    mide: { ad: 'Mide', madde: '4.1.4', tani: ['K21', 'K25', 'K29'], genel: true },
    antibiyotik: { ad: 'Antibiyotik', madde: '4.1.4', tani: ['J01', 'J02', 'J03', 'J15'], genel: true },
    alerji: { ad: 'Alerji tableti', madde: '4.1.4', tani: ['J30', 'L50'], genel: true },
    biyolojik: { ad: 'Biyolojik iğne', madde: null, tani: null }
  };

  // Her kontrol null dönerse o ilaçta uygulanmaz.
  const KONTROL = [
    { id: 'secim', ad: 'Rapor seçimi', acik: 'Hastanın raporu var mı, reçetede seçilmiş mi?', bak: (r, i) => !i.raporlu ? null : !r.rapor ? elle('Rapor bilgisi alınamadı.', 'Raporu Medula’da elle açın.') : r.secili === false ? hata('Hastanın raporu var ama reçetede seçilmemiş.', r.rapor.no + ' numaralı raporu seçin.') : ok('Rapor ' + r.rapor.no + ' seçili.') },
    { id: 'sure', ad: 'Rapor süresi', acik: 'Rapor reçete gününde geçerli mi? Metindeki süreye de bakar.', bak: (r, i) => {
      if (!i.raporlu || !r.rapor) return null;
      const m = tr(r.rapor.metin).match(/(\d+|alti|üç|dokuz) ay süre/), n = m && ({ alti: 6, üç: 3, dokuz: 9 }[m[1]] || +m[1]), son = n && ayEkle(r.rapor.bas, n) < r.rapor.bit ? ayEkle(r.rapor.bas, n) : r.rapor.bit;
      if (r.tarih < r.rapor.bas) return hata('Rapor reçeteden sonra başlıyor: ' + goster(r.rapor.bas) + '.', 'Reçete tarihini kontrol edin.');
      if (r.tarih > son) return hata(son === r.rapor.bit ? 'Rapor ' + goster(son) + ' günü bitmiş.' : 'Rapor metninde “' + String(r.rapor.metin).substr(m.index, m[0].length) + '” yazıyor, süre ' + goster(son) + ' günü dolmuş.', 'Rapor yenilenmeli.');
      return ok(goster(son) + ' gününe kadar geçerli.'); } },
    { id: 'doz', ad: 'Doz', acik: 'Reçetedeki günlük doz rapordakini aşıyor mu?', bak: (r, i) => {
      if (!i.raporlu || !r.rapor) return null; const d = r.rapor.doz[i.etken];
      if (!d) return elle('Raporda ' + i.etken + ' dozu okunamadı.', 'Rapordaki dozu elle karşılaştırın.');
      return gunluk(i) > d ? hata('Reçetede günde ' + gunluk(i) + ', raporda en fazla ' + d + '.', 'Dozu düzelttirin veya raporu yeniletin.') : ok('Günde ' + gunluk(i) + ', raporda ' + d + '.'); } },
    { id: 'kutu', ad: 'Kutu adedi', acik: 'Kutu sayısı doza ve süreye uygun mu? İlk kullanımda 1 ay, raporluda 3 ay.', bak: (r, i) => {
      if (!i.raporlu) return ok(i.kutu + ' kutu.'); const s = i.ilk ? 31 : 92, g = i.ic / gunluk(i);
      return i.kutu > 1 && (i.kutu - 1) * g >= s - 1 ? hata(i.kutu + ' kutu ' + Math.floor(i.kutu * g) + ' gün yetiyor, sınır ' + (i.ilk ? 'ilk kullanımda 1 ay.' : '3 ay.'), 'En fazla ' + Math.ceil((s - 1) / g) + ' kutu verin.') : ok(i.kutu + ' kutu, ' + Math.floor(i.kutu * g) + ' gün.'); } },
    { id: 'eldeki', ad: 'Eldeki ilaç', acik: 'Önceki ilacı bitmiş mi? 15 günden fazla kaldıysa uyarır.', bak: (r, i) => {
      if (!i.raporlu) return null; if (i.ilk) return ok('İlk kullanım.');
      if (!i.onceki) return elle('Önceki ilaç bilgisi alınamadı.', 'İlaç geçmişine elle bakın.');
      const k = fark(i.onceki, r.tarih); return k > 15 ? hata('Elinde ' + k + ' günlük ilaç var.', goster(ekle(i.onceki, -15)) + ' gününden sonra verin.') : ok('Önceki ilaç ' + goster(i.onceki) + ' günü bitiyor.'); } },
    { id: 'tani', ad: 'Tanı kodu', acik: 'Yazılan tanı bu ilaç grubuna uyuyor mu?', bak: (r, i, g) => !g || !g.tani ? null : !r.tani.length ? hata('Reçetede tanı kodu yok.', 'Tanıyı ekletin.') : r.tani.some(x => g.tani.some(y => x.startsWith(y))) ? ok(r.tani.join(', ')) : elle(r.tani.join(', ') + ' bu grup için tanıdık değil.', 'Beklenen: ' + g.tani.join(', ') + '. Endikasyonu elle kontrol edin.') },
    { id: 'brans', ad: 'Rapor türü', acik: 'Kurul raporu gereken ilaçta uzman raporu mu var?', bak: (r, i, g) => !i.raporlu || !r.rapor || !g || !g.kurul ? null : r.rapor.kurul ? ok('Sağlık kurulu raporu.') : hata('Uzman hekim raporu var, sağlık kurulu raporu gerekiyor.', 'Hastayı kurul raporu için yönlendirin.') },
    { id: 'kod', ad: 'Uyarı kodu', acik: 'Uyarı kodu isteyen ilaçta kod seçilmiş mi?', bak: (r, i) => i.kod === undefined ? null : i.kod ? ok(i.kod) : hata('Uyarı kodu seçilmemiş.', 'Rapora uygun uyarı kodunu seçin.') },
    { id: 'mesaj', ad: 'Doktor mesajı', acik: 'Mesajdaki doz reçeteyle tutuyor mu?', bak: (r, i) => { if (!i.mesaj) return null; const m = tr(i.mesaj).match(/günde (\d+)/); return !m ? elle('Doktor mesajı: “' + i.mesaj + '”', 'Mesajı elle okuyun.') : +m[1] === gunluk(i) ? ok('Mesajla aynı.') : hata('Mesajda günde ' + m[1] + ', reçetede günde ' + gunluk(i) + ' yazıyor.', 'Hekime hangisinin doğru olduğunu sorun.'); } },
    { id: 'ozel', ad: 'SUT şartı', acik: 'İlaç grubunun kendi maddesindeki tetkik ve ifadeler.', bak: (r, i, g) => !g || !g.genel && !g.ozel ? elle('Bu ilaç grubu için kural henüz yazılmadı.', 'SUT şartını elle kontrol edin.') : g.ozel ? r.rapor ? g.ozel(r, i) : null : ok('Gruba özel ek şart tanımlı değil.') }
  ];
  const SIRA = { hata: 2, elle: 1, temiz: 0 }, kotu = l => l.reduce((a, b) => SIRA[b] > SIRA[a] ? b : a, 'temiz');
  function kontrol(r, kapali = {}) {
    const ilac = r.ilac.map(i => { const g = GRUP[i.grup], s = [];
      for (const k of KONTROL) { if (kapali[k.id]) { s.push({ id: k.id, ad: k.ad, ...elle('Bu kontrol kapalı.', 'Elle bakın ya da Kurallar’dan açın.') }); continue; } let x; try { x = k.bak(r, i, g); } catch { x = elle('Bu kontrol yapılamadı.', 'Elle bakın.'); } if (x) s.push({ id: k.id, ad: k.ad, ...x }); }
      return { i, madde: g?.madde || null, sonuc: s, durum: s.length ? kotu(s.map(x => x.durum)) : 'elle' }; });
    return { durum: ilac.length ? kotu(ilac.map(x => x.durum)) : 'elle', ilac };
  }
  return { kontrol, KONTROL, GRUP, bitis, ekle, goster, fark, gunluk, tr };
})();
if (typeof module !== 'undefined') module.exports = Kurallar;
