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
  const SIRA = { hata: 2, elle: 1, temiz: 0 };
  const gunluk = i => i.kez * i.adet;
  const bitis = (r, i) => ekle(r.tarih, Math.floor(i.kutu * i.ic / gunluk(i)));
  const SUT = typeof SutKural !== 'undefined' ? SutKural : require('./sut-kural'), AD = SUT.BRANS;

  // Branş adını koda çevirir. Yan dal uzmanı ana dalın yetkisini de taşır (SUT 4.1.1/7).
  const BR = [['kar', /kardiyoloji/], ['kdc', /kalp.*damar|kardiyovask/], ['ic', /iç hast|dahiliye/], ['end', /endokrin|metabolizma/], ['met', /metabolizma/], ['nor', /nöroloji/], ['psi', /psikiyatri|ruh sağ/], ['ger', /geriatri/], ['gog', /göğüs hast|pulmon/], ['goc', /göğüs cer/], ['ale', /alerji|allerji|immün|immun/], ['aih', /aile hekimliği/], ['ail', /aile hekimi(?!l)/], ['ure', /üroloji/], ['kad', /kadin/], ['ort', /ortoped/], ['ftr', /fizik|fiziksel/], ['rom', /romatoloji/], ['der', /dermatoloji|deri|cilt/], ['kbb', /kulak|kbb/], ['goz', /göz/], ['gas', /gastroent/], ['enf', /enfeksiyon/], ['hem', /hematoloji/], ['onk', /onkoloji/], ['nef', /nefroloji/], ['bey', /beyin/], ['alg', /algoloji|ağri/], ['acl', /acil/], ['rad', /radyoloji/], ['ane', /anestezi|reanim/], ['pla', /plastik/], ['eko', /ekoloji/], ['diy', /diyaliz/], ['pra', /pratisyen/], ['dis', /diş/]];
  const brans = x => { const b = tr(x || ''), c = new Set(BR.filter(y => y[1].test(b)).map(y => y[0])); if (/genel cer/.test(b)) c.add('cer');
    if (/çocuk/.test(b)) c.add(/cerrah/.test(b) ? 'cce' : /ruh/.test(b) ? 'psi' : 'coc'); else if (['rom', 'end', 'gas', 'nef', 'hem', 'onk', 'ger'].some(y => c.has(y)) && !/radyasyon/.test(b)) c.add('ic'); return c; };
  const uzman = c => c.size > 0 && ![...c].every(x => ['ail', 'pra', 'dis'].includes(x));
  // recete: sözleşmeli aile hekimi, aile hekimliği uzmanının yazabildiğini yazar (4.1.1/8).
  const yetki = (c, l, recete) => l === '*' || (l === 'uz' ? uzman(c) || recete && c.has('ail') : l.split(' ').some(x => c.has(x) || recete && x === 'aih' && c.has('ail')));
  const kimler = l => l === 'uz' ? 'uzman hekim' : l === '*' ? 'her hekim' : l.split(' ').map(x => AD[x] || x).join(', ');
  const uyar = (t, l) => t.some(x => l.some(y => x.startsWith(y))), kotu = l => l.reduce((a, b) => SIRA[b] > SIRA[a] ? b : a, 'temiz');

  // SGK listesi kısaltma ve Türkçe karaktersiz yazım kullanır: INF, FLK, ENJ, AMP
  const IGNE = /ampul|\bamp\b|flakon|\bfl[k]?\b|enjek|\benj|inf[uü]z|\binf\b|depo |\bi\.?\s?[vm]\b|\bs\.?c\b|subkutan|k[uü]ll\.? haz|setsiz|setli|torba/, IGNEDEGIL = /g[oö]z ?|kulak|burun|nazal|nebul|nebül|inhal|oral|tablet|kaps[uü]l|krem|merhem|\bjel\b|losyon|[sş]urup/, YUZEY = /nazal|nasal|burun|krem|merhem|pomad|losyon|\bjel\b|k[oö]p[uü]k|[sş]ampuan/;
  const hazirla = (r, i) => { const e = tr(i.etken || ''), ada = tr((i.ad || '') + ' ' + (i.form || '')), mg = tr(i.ad || '').match(/(\d+(?:[.,]\d+)?)\s*mg/); return { ...i, e, ada, hepsi: e + ' ' + ada, yas: r.yas, iv: IGNE.test(ada) && !IGNEDEGIL.test(ada), yuzey: YUZEY.test(ada), mg: i.mg || (mg ? +mg[1].replace(',', '.') : undefined), ilkRapor: r.rapor?.ilk }; };
  const bul = x => x.e.trim() ? SUT.L.find(g => g.e.test(g.ad2 ? x.hepsi : x.e)) : undefined;

  // Kuralın okunur özeti: Kurallar ekranı ve SUT asistanı bunu gösterir.
  const ozet = g => { const yas = 50, y = typeof g.y === 'function' ? g.y({ e: g.ad === 'Antipsikotik' ? '' : g.e.source, ada: '', hepsi: '', yas }) : g.y;
    return { ad: g.ad, madde: g.m, tani: g.tani, genel: g.genel, eski: g.eski, yasak: [g.not, ...(g.ya || []).map(z => z[1]), ...(g.yasakTani || []).map(z => z[0] + ': ' + z[1]), g.tek ? 'Aynı gruptan iki ilaç birlikte ödenmez.' : ''].filter(Boolean),
      yol: y.map(z => ({ ad: z.ad || '', madde: z.m, tani: z.t, satir: z.elleyol ? [z.elleyol] : z.yatan ? ['Yalnız hastanede yatarken ödenir.'] : [
        z.sz && (z.sz === '*' ? 'Her hekim raporsuz yazabilir.' : 'Raporsuz yazabilen: ' + kimler(z.sz) + '.'), z.r && (z.r === 'k' ? 'Sağlık kurulu raporu' : 'Uzman hekim raporu') + (z.rb === 'uz' ? '' : ': ' + kimler(z.rb)) + (z.ka > 1 ? ', en az ' + z.ka + ' hekim' : '') + '. En fazla ' + (z.ay || 24) + ' ay.', z.r && 'Raporla yazabilen: ' + kimler(z.hb) + '.',
        z.gecmis && 'Önceki raporların toplamı en az ' + z.gecmis + ' ay olmalı.', z.yas && 'Yaş: ' + z.yas[0] + (z.yas[1] >= 120 ? ' ve üstü.' : '-' + z.yas[1] + '.'), z.en && 'En fazla ' + z.en + ' kutu.', z.en6 && 'Ayda en fazla 6 doz.', z.vr && 'Bir seferde en fazla ' + z.vr + ' aylık.', z.s?.length && 'Aranan: ' + z.s.map(q => q[0]).join(', ') + '.', z.oz?.ac, z.ayUyari, z.yil, z.elle].filter(Boolean) })) }; };
  // Formdaki öneri listesi. Kural desenlerinden çıkar, kısaltılmış ekler elenir.
  const ETKEN = [...new Set([...SUT.L.flatMap(g => g.e.source.split('|')).filter(x => /^[a-zçğöşü ]{5,}$/.test(x) && bul(hazirla({}, { etken: x })) && !/^(statin|enteral|beslenme|gliptin|gliflozin|triptan|lutamid|parib|setron|siklib|keto|enteral)/.test(x)), ...SUT.EK])].sort((a, b) => a.localeCompare(b, 'tr'));

  // Bir ödeme yolunu sınar, kontrol numarasına göre sonuç döner.
  function yolBak(y, r, i, x) {
    const s = {}, rap = i.raporlu && r.rapor, c = brans(r.brans), m = rap ? tr(rap.metin || '') : '', raporsuz = y.sz && yetki(c, y.sz, true);
    if (y.elleyol) { s.ozel = elle(y.elleyol, 'Raporu maddeyle karşılaştırın.'); return s; }
    if (y.yatan) { s.ozel = r.yatan ? ok('Yatan hasta.') : elle('Kural olarak yalnız hastanede yatarken ödenir.', 'EK-4/G’de sayılan istisna tanılardan biri ve taburculuk devamı mı, bakın.'); return s; }
    if (!raporsuz && !c.size && y.hb !== '*' && y.sz !== '*') s.yazan = elle('Reçeteyi yazan hekimin branşı bilinmiyor.', 'Yazabilen: ' + kimler(y.hb || y.sz) + '.');
    else if (raporsuz) s.yazan = ok(y.sz === '*' ? 'Her hekim yazabilir.' : r.brans + ' raporsuz yazabilir.');
    else if (!y.r) s.yazan = hata('Bu ilacı ' + (r.brans || 'bu hekim') + ' raporsuz yazamaz.', 'Yazabilen: ' + kimler(y.sz) + '.');
    else s.yazan = yetki(c, y.hb, true) ? ok(r.brans ? r.brans + ' yazabilir.' : 'Her hekim yazabilir.') : hata('Raporla da olsa bu reçeteyi ' + r.brans + ' yazamaz.', 'Yazabilen: ' + kimler(y.hb) + '.');
    if (y.r && !raporsuz) {
      if (!rap) s.brans = i.raporlu ? elle('Rapor bilgisi alınamadı.', 'Gereken: ' + (y.r === 'k' ? 'sağlık kurulu' : 'uzman hekim') + ' raporu.') : hata('Bu ilaç rapor istiyor, reçetede rapor yok.', (y.r === 'k' ? 'Sağlık kurulu' : 'Uzman hekim') + ' raporu gerekir. Yazabilen: ' + kimler(y.rb) + '.');
      else {
        if (y.r === 'k' && rap.kurul === undefined) s.brans = elle('Raporun uzman mı kurul mu olduğu belli değil.', 'Sağlık kurulu raporu gerekiyor.');
        else if (y.r === 'k' && !rap.kurul) s.brans = hata('Uzman hekim raporu var, sağlık kurulu raporu gerekiyor.', 'Hastayı kurul raporu için yönlendirin.');
        else { const b = (rap.brans || []).map(brans).filter(z => z.size), n = b.filter(z => yetki(z, y.rb)).length, ka = y.ka || 1;
          s.brans = y.rb === 'uz' && !b.length ? ok((rap.kurul ? 'Sağlık kurulu' : 'Uzman hekim') + ' raporu.') : !b.length || b.length < (rap.brans || []).length && n < ka ? elle('Raporu yazan branş bilinmiyor.', (ka > 1 ? 'En az ' + ka + ' hekim: ' : 'Yazabilen: ') + kimler(y.rb) + '.') : n < ka ? hata('Raporu yazan branş uygun değil: ' + rap.brans.join(', ') + '.', (ka > 1 ? 'En az ' + ka + ' hekim: ' : 'Gereken: ') + kimler(y.rb) + '.') : y.sart && !b.some(z => yetki(z, y.sart)) ? hata('Raporda ' + kimler(y.sart) + ' uzmanlarından biri yok.', 'En az biri bulunmalı.') : ok(rap.brans.join(', ')); }
        if (y.gecmis) s.gecmis = rap.gecmisAy === undefined ? elle('Bu rapor ancak önceki raporlar ' + y.gecmis + ' ayı doldurduysa yeterli.', 'Hastanın eski raporlarına bakın. Dolmadıysa ilk raporlardaki kurul ve branş şartı geçerli.') : rap.gecmisAy < y.gecmis ? hata('Önceki raporların toplamı ' + rap.gecmisAy + ' ay, ' + y.gecmis + ' ay gerekiyor.', 'Kurul raporu çıkarılmalı.') : ok('Önceki raporlar ' + rap.gecmisAy + ' ay.');
        const ay = y.ay || 24, son = ayEkle(rap.bas, ay); s.rapsure = fark(rap.bit, son) <= 1 ? ok('En fazla ' + ay + ' ay olabilir, uygun.') : r.tarih > son ? hata('Bu ilaçta rapor en fazla ' + ay + ' ay geçerli, ' + goster(son) + ' günü dolmuş.', 'Rapor yenilenmeli.') : elle('Rapor ' + ay + ' aydan uzun yazılmış.', 'Bu ilaçta en fazla ' + ay + ' ay. ' + goster(son) + ' gününden sonra vermeyin.');
        if (y.ayUyari && s.rapsure.durum === 'temiz' && fark(rap.bit, ayEkle(rap.bas, y.uyariAy || 3)) > 1) s.rapsure = elle('Rapor ' + (y.uyariAy || 3) + ' aydan uzun.', y.ayUyari);
      }
    }
    if (y.yas) s.yas = r.yas === undefined ? elle('Hastanın yaşı bilinmiyor.', 'Yaş sınırı: ' + y.yas[0] + (y.yas[1] >= 120 ? ' ve üstü' : '-' + y.yas[1]) + '.') : r.yas < y.yas[0] || r.yas > y.yas[1] ? hata('Hasta ' + r.yas + ' yaşında, sınırın dışında.', 'Bu ilaç ' + y.yas[0] + (y.yas[1] >= 120 ? ' yaş ve üstünde' : '-' + y.yas[1] + ' yaşta') + ' ödenir.') : ok(r.yas + ' yaş uygun.');
    const a = [], al = (rap && !raporsuz || raporsuz && rap && y.s);
    if (al && !m.trim()) a.push(elle('Rapor açıklaması okunamadı.', 'Açıklamayı elle okuyun.'));
    else if (rap && !raporsuz) { if (y.oz) a.push(y.oz(r, x, m, x.mg)); for (const [ad, re] of y.s || []) { const z = m.match(re); a.push(!z ? elle('Raporda ' + ad + ' bulunamadı.', 'Raporu okuyun, gerçekten yoksa ekletin.') : /\b(yok|yoktur|değil|olmayan|bulunmayan|kullanmadi|kullanmamiş|kullanilmadi)\b/.test(m.slice(z.index + z[0].length, z.index + z[0].length + 35).split(/[.;,\n]/)[0]) ? elle('Raporda ' + ad + ' olumsuz geçiyor olabilir.', 'Cümleyi raporda okuyun.') : ok(ad + ' yazılı.')); } }
    else if (raporsuz && y.s && y.sz !== '*') a.push(elle('Raporsuz yazılmış, ' + y.s.map(z => z[0]).join(', ') + ' görülemiyor.', 'Hastanın ilaç geçmişine bakın.'));
    if (y.elle) a.push(elle(y.elle, 'Uygunsa “Baktım” deyin.'));
    if (y.buyuk && !rap) a.push(i.kucuk ? ok('En küçük kutu.') : i.ic <= 20 ? ok(i.ic + ' adetlik kutu.') : elle(i.ic + ' adetlik kutu raporsuz yazılmış.', y.buyuk));
    if (y.yil) a.push(i.ilk && r.aktif && !r.aktif.some(e => /^Depresyon|Duloksetin/.test(bul(hazirla(r, { etken: e }))?.ad)) ? ok('İlk kullanım.') : i.ilk || i.kullanimAy === undefined ? elle(i.ilk ? 'İlk kullanım, önceki antidepresan bilinmiyor.' : 'Toplam kullanım süresi bilinmiyor.', y.yil) : i.kullanimAy > (y.yilAy || 12) ? hata('İlaç ' + i.kullanimAy + ' aydır kullanılıyor, sınır ' + (y.yilAy || 12) + ' ay.', 'Psikiyatri reçetesi veya raporu gerekir.') : ok(i.kullanimAy + ' aydır kullanılıyor.'));
    if (y.en6) a.push(i.kutu * i.ic > 6 ? hata('Ayda en fazla 6 doz yazılabilir, reçetede ' + i.kutu * i.ic + ' var.', 'Kutu sayısını düzelttirin.') : ok(i.kutu * i.ic + ' doz.'));
    if (a.length) { const d = kotu(a.map(z => z.durum)), l = a.filter(z => z.durum === d); s.ozel = { durum: d, neden: l.map(z => z.neden).join(' '), cozum: [...new Set(l.map(z => z.cozum).filter(Boolean))].join(' ') || undefined }; }
    if (y.en && i.kutu > y.en) s.kutusinir = hata('Bu koşulda en fazla ' + y.en + ' kutu yazılabilir, reçetede ' + i.kutu + ' var.', 'Kutu sayısını düşürtün ya da rapor isteyin.');
    return s;
  }
  // Tanıya uyan yollar içinden en uygun olanı seçer. Hiçbiri tam uymuyorsa en az eksiği olanı gösterir.
  function yolSec(g, r, i, x) {
    let y = typeof g.y === 'function' ? g.y(x) : g.y; const t = y.filter(z => z.t && uyar(r.tani, z.t)), acik = y.filter(z => !z.t); let tanisiz = false;
    if (t.length) y = t; else if (acik.length) y = acik; else tanisiz = true;
    const l = y.map(z => { const s = yolBak(z, r, i, x), v = Object.values(s); return { y: z, s, p: SIRA[kotu(v.map(q => q.durum))] * 100 + v.filter(q => q.durum === 'hata').length * 10 + v.filter(q => q.durum === 'elle').length - (!i.raporlu && s.yazan?.durum === 'temiz' && !s.brans ? .5 : 0) }; }).sort((a, b) => a.p - b.p);
    return { ...l[0], tanisiz, kodlar: acik.length && !g.tani ? [] : [...new Set([...(g.tani || []), ...(typeof g.y === 'function' ? g.y(x) : g.y).flatMap(z => z.t || [])])] };
  }
  // Aynı reçetedeki ve biliniyorsa hastanın kullandığı diğer ilaçlarla çakışma
  const SINIF = [['uzun etkili beta agonist', /formeterol|formoterol|salmeterol|vilanterol|indakaterol|olodaterol/], ['uzun etkili antikolinerjik', /tiotropium|glikopironyum|glikopronyum|umeklidinyum/], ['kortizonlu inhaler', /budesonid|budezonit|flutikazon|beklometazon|siklesonid|mometazon/]];
  function birlikte(r, i, x, g) {
    const NEB = /nebul|nebül/;
    const d = [...r.ilac.filter(z => z !== i), ...(r.aktif || []).map(e => ({ etken: e }))].map(z => { const q = hazirla(r, z); return { q, g: bul(q), ad: z.etken }; });
    for (const z of d) { for (const re of [/gliflozin/, /gliptin/]) if (re.test(x.e) && re.test(z.q.e)) return hata('Aynı gruptan iki diyabet ilacı var: ' + i.etken + ', ' + z.ad + '.', 'Birini çıkarttırın.');
      if (g?.tek && z.g?.tek === g.tek) return hata((i.etken === z.ad ? i.etken + ' iki kez yazılmış.' : i.etken + ' ve ' + z.ad + ' birlikte ödenmez.'), 'Birini çıkarttırın.');
      if (g?.biyo && z.g?.biyo) return hata('İki biyolojik ilaç birlikte ödenmez: ' + z.ad + '.', 'Hekime sorun.');
      for (const [re, n] of g?.ya || []) if (new RegExp(re).test(z.q.e)) return hata(z.ad + ' ile yazılmış. ' + n, 'Hekime sorun.');
      for (const [re, n] of z.g?.ya || []) if (new RegExp(re).test(x.e)) return hata(z.ad + ' ile yazılmış. ' + n, 'Hekime sorun.');
      if (g?.solunum && z.g?.solunum && ![x, z.q].some(q => q.yuzey)) for (const [n, re] of SINIF) if (re.test(x.e) && re.test(z.q.e)) return NEB.test(x.ada + z.q.ada) ? elle('Aynı gruptan nebül ve inhaler birlikte yazılmış.', '4.2.24.B’ye bakın.') : hata('Reçetede iki ' + n + ' var: ' + i.etken + ', ' + z.ad + '.', 'Yalnız biri ödenir.'); }
    if (g?.solunum && !x.yuzey) { const h = [x, ...d.filter(z => z.g?.solunum && !z.q.yuzey).map(z => z.q)].map(q => q.e).join(' '); if (d.length && SINIF.every(([, re]) => re.test(h)) && !SINIF.every(([, re]) => re.test(x.e))) return elle('Üçlü solunum tedavisi var.', 'Önceki 3 aylık tedavi, atak sayısı ve mMRC ya da CAT skoru raporda yazmalı.'); }
    return d.length || r.aktif ? ok('Çakışma bulunmadı' + (r.aktif ? '.' : ', yalnız bu reçeteye bakıldı.')) : null;
  }
  const metinSure = p => { const m = tr(p.metin).match(/(\d+|alti|üç|dokuz) ay süre/), n = m && ({ alti: 6, üç: 3, dokuz: 9 }[m[1]] || +m[1]); return n ? [n, m] : null; };
  // Her kontrol null dönerse o ilaçta uygulanmaz.
  const KONTROL = [
    { id: 'secim', ad: 'Rapor seçimi', acik: 'Hastanın raporu var mı, reçetede seçilmiş mi?', bak: (r, i) => !i.raporlu ? null : !r.rapor ? elle('Rapor bilgisi alınamadı.', 'Raporu Medula’da elle açın.') : r.secili === false ? hata('Hastanın raporu var ama reçetede seçilmemiş.', r.rapor.no + ' numaralı raporu seçin.') : ok('Rapor ' + r.rapor.no + ' seçili.') },
    { id: 'sure', ad: 'Rapor süresi', acik: 'Rapor reçete gününde geçerli mi? Metindeki süreye de bakar.', bak: (r, i) => {
      if (!i.raporlu || !r.rapor) return null;
      const q = metinSure(r.rapor), n = q && q[0], m = q && q[1], son = n && ayEkle(r.rapor.bas, n) < r.rapor.bit ? ayEkle(r.rapor.bas, n) : r.rapor.bit;
      if (r.tarih < r.rapor.bas) return hata('Rapor reçeteden sonra başlıyor: ' + goster(r.rapor.bas) + '.', 'Reçete tarihini kontrol edin.');
      if (r.tarih > son) return hata(son === r.rapor.bit ? 'Rapor ' + goster(son) + ' günü bitmiş.' : 'Rapor metninde “' + String(r.rapor.metin).substr(m.index, m[0].length) + '” yazıyor, süre ' + goster(son) + ' günü dolmuş.', 'Rapor yenilenmeli.');
      return ok(goster(son) + ' gününe kadar geçerli.'); } },
    { id: 'doz', ad: 'Doz', acik: 'Reçetedeki günlük doz rapordakini aşıyor mu?', bak: (r, i) => {
      if (!i.raporlu || !r.rapor) return null; const d = r.rapor.doz[i.etken];
      if (!d) return elle('Raporda ' + i.etken + ' dozu okunamadı.', 'Rapordaki dozu elle karşılaştırın.');
      return gunluk(i) > d ? hata('Reçetede günde ' + gunluk(i) + ', raporda en fazla ' + d + '.', 'Dozu düzelttirin veya raporu yeniletin.') : ok('Günde ' + gunluk(i) + ', raporda ' + d + '.'); } },
    { id: 'kutu', ad: 'Kutu adedi', acik: 'Kutu sayısı doza ve süreye uygun mu? İlk kullanımda 1 ay, raporluda 3 ay, bazı ilaçlarda daha az.', bak: (r, i, _, c) => {
      const z = c?.yol?.s.kutusinir; if (z) return z; if (!(i.kutu > 0 && i.ic > 0 && gunluk(i) > 0)) return elle('Kutu, adet ya da doz okunamadı.', 'Reçeteye bakın.');
      if (!i.raporlu) return i.kutu > 1 && (i.kutu - 1) * i.ic / gunluk(i) >= 30 ? elle(i.kutu + ' kutu ' + Math.floor(i.kutu * i.ic / gunluk(i)) + ' gün yetiyor, rapor yok.', 'Raporsuz fazla kutu için hekime sorun.') : ok(i.kutu + ' kutu.'); const v = c?.yol?.y.vr, s = i.ilk || v === 1 ? 31 : 92, g = i.ic / gunluk(i);
      return i.kutu > 1 && (i.kutu - 1) * g >= s - 1 ? hata(i.kutu + ' kutu ' + Math.floor(i.kutu * g) + ' gün yetiyor, sınır ' + (i.ilk ? 'ilk kullanımda 1 ay.' : v === 1 ? 'bu ilaçta 1 ay.' : '3 ay.'), 'En fazla ' + Math.ceil((s - 1) / g) + ' kutu verin.') : ok(i.kutu + ' kutu, ' + Math.floor(i.kutu * g) + ' gün.'); } },
    { id: 'eldeki', ad: 'Eldeki ilaç', acik: 'Önceki ilacı bitmiş mi? 15 günden fazla kaldıysa uyarır.', bak: (r, i) => {
      if (!i.raporlu) return null; if (i.ilk) return ok('İlk kullanım.');
      if (!i.onceki) return elle('Önceki ilaç bilgisi alınamadı.', 'İlaç geçmişine elle bakın.');
      const k = fark(i.onceki, r.tarih); return k > 15 ? hata('Elinde ' + k + ' günlük ilaç var.', goster(ekle(i.onceki, -15)) + ' gününden sonra verin.') : ok('Önceki ilaç ' + goster(i.onceki) + ' günü bitiyor.'); } },
    { id: 'tani', ad: 'Tanı kodu', acik: 'Yazılan tanı bu ilaç grubuna uyuyor mu?', bak: (r, i, g, c) => { if (!g) return null; if (!r.tani?.length) return hata('Reçetede tanı kodu yok.', 'Tanıyı ekletin.'); const y = (g.yasakTani || []).find(z => r.tani.some(t => t.startsWith(z[0]))); if (y && !(c.yol && !c.yol.tanisiz && c.yol.y.t)) return hata(r.tani.join(', ') + ': ' + y[1], 'Endikasyonu hekime sorun.'); const k = c.yol?.kodlar || []; return !k.length || uyar(r.tani, k) ? ok(r.tani.join(', ')) : elle(r.tani.join(', ') + ' bu grup için tanıdık değil.', 'Beklenen: ' + k.slice(0, 8).join(', ') + '. Endikasyonu elle kontrol edin.'); } },
    { id: 'yazan', ad: 'Yazan hekim', acik: 'Reçeteyi yazan hekim bu ilacı yazabiliyor mu?', bak: (r, i, g, c) => c.yol?.s.yazan || null },
    { id: 'brans', ad: 'Rapor türü ve branşı', acik: 'Uzman raporu mu, kurul mu? Doğru branş mı yazmış?', bak: (r, i, g, c) => c.yol?.s.brans || null },
    { id: 'rapsure', ad: 'Raporun en uzun süresi', acik: 'Maddede yazan süreden uzun rapor ve önceki rapor şartı.', bak: (r, i, g, c) => { const a = c.yol?.s.gecmis, b = c.yol?.s.rapsure; return a && (!b || SIRA[a.durum] >= SIRA[b.durum]) ? a : b || null; } },
    { id: 'yas', ad: 'Yaş sınırı', acik: 'Hastanın yaşı ödeme sınırında mı?', bak: (r, i, g, c) => c.yol?.s.yas || null },
    { id: 'birlikte', ad: 'Birlikte kullanım', acik: 'Birlikte ödenmeyen ya da iki kez yazılan ilaç var mı?', bak: (r, i, g, c) => birlikte(r, i, c.x, g) },
    { id: 'kod', ad: 'Uyarı kodu', acik: 'Uyarı kodu isteyen ilaçta kod seçilmiş mi?', bak: (r, i) => i.kod === undefined ? null : i.kod ? ok(i.kod) : hata('Uyarı kodu seçilmemiş.', 'Rapora uygun uyarı kodunu seçin.') },
    { id: 'mesaj', ad: 'Doktor mesajı', acik: 'Mesajdaki doz reçeteyle tutuyor mu?', bak: (r, i) => { if (!i.mesaj) return null; const m = tr(i.mesaj).match(/günde (\d+)/); return !m ? elle('Doktor mesajı: “' + i.mesaj + '”', 'Mesajı elle okuyun.') : +m[1] === gunluk(i) ? ok('Mesajla aynı.') : hata('Mesajda günde ' + m[1] + ', reçetede günde ' + gunluk(i) + ' yazıyor.', 'Hekime hangisinin doğru olduğunu sorun.'); } },
    { id: 'ozel', ad: 'SUT şartı', acik: 'İlacın kendi maddesindeki tetkik ve ifadeler.', bak: (r, i, g, c) => { if (!g) return elle('“' + (i.etken || 'Bilinmeyen ilaç') + '” kural listesinde yok.', 'SUT şartını elle kontrol edin.'); const z = c.x.e.split(/\s*[+\/]\s*/).filter(Boolean), y = z.length > 1 && g.genel && z.find(p => !SUT.ESLIK.test(p) && !SUT.L.some(q => q.e.test(p))); if (y) return elle('Birleşimdeki “' + y + '” kural listesinde yok.', 'Kutudaki etken maddelere bakın.'); const n = g.dozmax?.(c.x); if (n && gunluk(i) > n) return hata('Günde en fazla ' + n + ' adet ödenir, reçetede ' + gunluk(i) + '.', 'Dozu düzelttirin.'); if (c.yol.s.ozel) return c.yol.s.ozel; if (c.x.iv && !SUT.IGNELI.test(c.x.e)) return elle('İğne biçimi.', 'Bazı iğneler yalnız hastanede ya da uzman reçetesiyle ödenir. EK-4/E, F ve G’ye bakın.'); return ok(g.genel ? 'Özel şart yok.' : 'Maddede ek tetkik şartı yok.'); } },
    { id: 'donem', ad: 'Tebliğ dönemi', acik: 'Reçete, maddenin son değişikliğinden önce mi yazılmış?', bak: (r, i, g) => g?.eski && r.tarih < g.eski[0] ? elle('Reçete ' + goster(g.eski[0]) + ' değişikliğinden önce yazılmış. ' + g.eski[1], 'Bu reçeteyi eski şarta göre kontrol edin.') : null },
    { id: 'guncel', ad: 'Güncel metin', acik: 'Tebliğ değişti de kural henüz güncellenmediyse uyarır.', bak: (r, i, g, c) => { if (!g) return null; const m = [c.yol?.y.m, g.m].filter(Boolean), z = SUT.DEGISEN.find(d => r.tarih >= d.tarih && d.madde.some(q => q === '*' || m.some(w => w === q || w.startsWith(q + '.') || w.startsWith(q + ' ') || w.startsWith(q + '-') || q.startsWith(w + '.') || q.startsWith(w + '-')))); return z ? elle((z.madde[0] === '*' ? 'Tebliğ ' : 'SUT ' + m[0] + ' ') + goster(z.tarih) + ' günü değişti, kural henüz güncellenmedi.', z.not || 'Yeni metne bakın.') : null; } },
    { id: 'liste', ad: 'SGK ilaç listesi', acik: 'Barkod ödeme listesinde mi, reçete rengi ne?', bak: (r, i) => { if (!i.barkod) return null; const L = typeof Ilac !== 'undefined' ? Ilac : typeof require !== 'undefined' ? require('./ilac-ara') : null, z = L?.odeme(i.barkod, r.tarih); return !z ? elle('İlaç listesi yüklenemedi.', 'Medula’da elle bakın.') : z.d === 'temiz' ? ok(z.n) : (z.d === 'hata' ? hata : elle)(z.n, z.c); } },
    { id: 'eczane', ad: 'Eczanenin kuralı', acik: 'Kesinti defterinden eklediğiniz kurallar.', bak: (r, i, g, c, ek) => { const l = ek.filter(k => c.x.hepsi.includes(tr(k.ilac))); if (!l.length) return null; const z = l.find(k => !k.kelime || !tr(r.rapor?.metin || '').includes(tr(k.kelime))); return z ? elle(z.yazi, z.kelime ? 'Raporda “' + z.kelime + '” bulunamadı.' : 'Kesinti defterinden eklenen kural.') : ok('Aranan kelime raporda var.'); } }
  ];
  // Raporun bu ilaç için gerçekten biteceği gün: yazılı bitiş, metindeki süre ve maddedeki süre sınırından en erkeni.
  const raporSon = (r, i) => { const m = metinSure(r.rapor), l = [r.rapor.bit]; if (m) l.push(ayEkle(r.rapor.bas, m[0])); try { const x = hazirla(r, i), g = bul(x), y = g && yolSec(g, r, i, x).y; if (y?.r) l.push(ekle(ayEkle(r.rapor.bas, y.ay || 24), -1)); } catch {} return l.sort()[0]; };
  function kontrol(r, kapali = {}, ekKural = []) {
    const ilac = r.ilac.map(i => { const s = [], c = {}; let g; try { c.x = hazirla(r, i); g = bul(c.x); if (g) c.yol = yolSec(g, r, i, c.x); } catch { c.yol = undefined; g = undefined; }
      for (const k of KONTROL) { if (kapali[k.id]) { s.push({ id: k.id, ad: k.ad, ...elle('Bu kontrol kapalı.', 'Elle bakın ya da Kurallar’dan açın.') }); continue; } let x; try { x = k.bak(r, i, g, c, ekKural); } catch { x = elle('Bu kontrol yapılamadı.', 'Elle bakın.'); } if (x) s.push({ id: k.id, ad: k.ad, ...x }); }
      return { i, madde: c.yol?.y.m || g?.m || null, grup: g?.ad, yol: c.yol?.y.ad, sonuc: s, durum: s.length ? kotu(s.map(x => x.durum)) : 'elle' }; });
    return { durum: ilac.length ? kotu(ilac.map(x => x.durum)) : 'elle', ilac };
  }
  return { kontrol, raporSon, DEGISEN: SUT.DEGISEN, KONTROL, GRUP: SUT.L, ozet, ETKEN, METIN: SUT.METIN, brans, uzman, kimler, bul, hazirla, bitis, ekle, goster, fark, gunluk, tr };
})();
if (typeof module !== 'undefined') module.exports = Kurallar;
