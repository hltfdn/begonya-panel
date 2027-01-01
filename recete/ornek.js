// Uydurma reçeteler. Gerçek hasta, hekim ya da reçete numarası yoktur. gercek: "SGK sonucu" diye varsayılan doğru cevap.
const Ornek = (() => {
  const BUGUN = '2026-12-28';
  const I = {
    ator20: { ad: 'Atorvastatin 20 mg, 30 tablet', etken: 'atorvastatin', grup: 'statin', ic: 30, birim: 'tablet', raporlu: true, kul: 'Her gün aynı saatte, aç ya da tok alınır.' },
    apix: { ad: 'Apiksaban 5 mg, 56 tablet', etken: 'apiksaban', grup: 'yoak', ic: 56, birim: 'tablet', raporlu: true, kul: 'Sabah ve akşam, aç ya da tok alınır. Hekime sormadan bırakılmaz.' },
    metf: { ad: 'Metformin 1000 mg, 100 tablet', etken: 'metformin', grup: 'seker', ic: 100, birim: 'tablet', raporlu: true, kul: 'Yemekle birlikte ya da yemekten hemen sonra alınır.' },
    rami: { ad: 'Ramipril 5 mg, 28 tablet', etken: 'ramipril', grup: 'tansiyon', ic: 28, birim: 'tablet', raporlu: true, kul: 'Her gün aynı saatte, aç ya da tok alınır.' },
    levo: { ad: 'Levotiroksin 50 mcg, 100 tablet', etken: 'levotiroksin', grup: 'tiroid', ic: 100, birim: 'tablet', raporlu: true, kul: 'Sabah aç karnına, kahvaltıdan en az yarım saat önce suyla alınır.' },
    panto: { ad: 'Pantoprazol 40 mg, 28 tablet', etken: 'pantoprazol', grup: 'mide', ic: 28, birim: 'tablet', kul: 'Yemekten önce, bütün olarak suyla yutulur.' },
    amok: { ad: 'Amoksisilin klavulanat 1000 mg, 14 tablet', etken: 'amoksisilin', grup: 'antibiyotik', ic: 14, birim: 'tablet', kul: 'Yemeğin başında alınır. Hekimin verdiği gün sayısı tamamlanır.' },
    deslo: { ad: 'Desloratadin 5 mg, 20 tablet', etken: 'desloratadin', grup: 'alerji', ic: 20, birim: 'tablet', kul: 'Günün aynı saatinde, aç ya da tok alınır.' },
    omal: { ad: 'Omalizumab 150 mg enjektör', etken: 'omalizumab', grup: 'biyolojik', ic: 1, birim: 'enjektör', raporlu: true, kul: 'Sağlık çalışanı uygular. Buzdolabında saklanır.' },
    besin: { ad: 'Enteral beslenme ürünü 200 ml', etken: 'enteral ürün', grup: 'beslenme', ic: 4, birim: 'şişe', raporlu: true, kul: 'Soğuk ve yudum yudum içilir. Açılan şişe aynı gün bitirilir.' }
  };
  const i = (k, kez, kutu, x = {}) => ({ ...I[k], kez, adet: 1, kutu, onceki: BUGUN, ...x });
  const HEKIM = {101: ['Aile hekimliği'], 102: ['Kardiyoloji', 'Nöroloji', 'İç hastalıkları'], 103: ['İç hastalıkları'], 104: ['İç hastalıkları'], 105: ['Göğüs hastalıkları', 'Alerji'], 106: ['Kardiyoloji'], 108: ['İç hastalıkları'], 109: ['İç hastalıkları'], 111: ['Kardiyoloji', 'Nöroloji', 'İç hastalıkları'], 112: ['Kardiyoloji', 'Genel cerrahi', 'İç hastalıkları'], 113: ['Genel cerrahi', 'İç hastalıkları', 'Nöroloji'], 114: ['Kardiyoloji'], 116: ['İç hastalıkları'], 117: ['Kardiyoloji'], 118: ['İç hastalıkları'], 119: ['Kardiyoloji'], 120: ['Kardiyoloji'], 121: ['Kardiyoloji'], 141: ['Kardiyoloji'], 143: ['İç hastalıkları'], 132: ['İç hastalıkları'], 133: ['Kardiyoloji', 'Nöroloji', 'İç hastalıkları']};
  const rap = (no, bas, bit, doz, metin, x = {}) => ({ no: 'R-' + no, bas, bit, doz, metin, brans: HEKIM[no], ...x });
  const LDL2 = 'Hiperlipidemi. LDL 204 mg/dL (02.05.2026), LDL 198 mg/dL (14.05.2026).';
  const AF = 'Nonvalvüler atriyal fibrilasyon, hipertansiyon.';
  const r = (no, grup, tarih, hasta, yas, cins, brans, tani, ilac, rapor, gercek, x = {}) => ({ no, grup, tarih, hasta, yas, cins, brans, tani, ilac, rapor, gercek, ...x });
  const LISTE = [
    r('3ORN01A', 'A', '2026-12-28', 'A. K.', 58, 'K', 'Aile hekimi', ['E78.0'], [i('ator20', 1, 3, { onceki: '2026-12-30' })], rap(101, '2026-05-20', '2028-05-19', { atorvastatin: 1 }, LDL2, { ilk: true }), 'temiz'),
    r('3ORN02B', 'A', '2026-12-28', 'M. T.', 71, 'E', 'Kardiyoloji', ['I48.9'], [i('apix', 2, 3)], rap(102, '2026-05-04', '2027-05-03', { apiksaban: 2 }, AF + ' Altı ay süre ile kullanması uygundur.', { kurul: true }), 'hata', { uts: false }),
    r('3ORN03C', 'B', '2026-12-28', 'S. Y.', 49, 'K', 'İç hastalıkları', ['E78.2'], [i('ator20', 1, 1, { ilk: true })], rap(103, '2026-12-21', '2028-12-20', { atorvastatin: 1 }, 'Hiperlipidemi. LDL 212 mg/dL (15.12.2026).', { ilk: true }), 'hata'),
    r('3ORN04D', 'A', '2026-12-27', 'H. D.', 63, 'E', 'Aile hekimi', ['E11.9', 'I10'], [i('metf', 2, 1, { onceki: '2026-12-29' }), i('rami', 1, 3, { onceki: '2027-01-02' })], rap(104, '2025-11-10', '2027-11-09', { metformin: 2, ramipril: 1 }, 'Tip 2 diabetes mellitus, esansiyel hipertansiyon.'), 'temiz'),
    r('3ORN05E', 'C', '2026-12-27', 'E. A.', 34, 'E', 'Göğüs hastalıkları', ['J45.0'], [i('omal', 1, 2, { kod: 'İdame', onceki: '2026-12-25' }), i('deslo', 1, 1)], rap(105, '2026-06-01', '2027-05-31', { omalizumab: 1 }, 'Persistan alerjik astım.'), 'elle', { uts: false }),
    r('3ORN06F', 'A', '2026-12-27', 'N. Ç.', 55, 'K', 'Aile hekimi', ['I10'], [i('rami', 2, 3, { onceki: '2026-12-26' })], rap(106, '2025-09-01', '2027-08-31', { ramipril: 1 }, 'Esansiyel hipertansiyon.'), 'hata'),
    r('3ORN07G', 'B', '2026-12-26', 'K. B.', 27, 'E', 'Aile hekimi', ['J03.9'], [i('amok', 2, 1)], null, 'temiz'),
    r('3ORN08H', 'A', '2026-12-26', 'F. Ş.', 66, 'K', 'Aile hekimi', ['E03.9'], [i('levo', 1, 1, { onceki: '2027-02-08' })], rap(108, '2025-10-06', '2027-10-05', { levotiroksin: 1 }, 'Primer hipotiroidi.'), 'hata'),
    r('3ORN09J', 'A', '2026-12-26', 'O. G.', 60, 'E', 'İç hastalıkları', ['E78.0'], [i('ator20', 1, 1, { ilk: true })], rap(109, '2026-12-24', '2028-12-23', { atorvastatin: 1 }, 'LDL 168 mg/dL (05.12.2026), LDL 171 mg/dL (19.12.2026). Sigara kullanıyor.', { ilk: true }), 'hata'),
    r('3ORN10K', 'B', '2026-12-25', 'Z. U.', 41, 'K', 'Aile hekimi', ['K21.0'], [i('panto', 1, 1)], null, 'temiz'),
    r('3ORN11L', 'A', '2026-12-25', 'R. E.', 77, 'E', 'Nöroloji', ['I48.0'], [i('apix', 2, 3)], rap(111, '2026-07-13', '2027-07-12', { apiksaban: 2 }, AF, { kurul: true }), 'temiz'),
    r('3ORN12M', 'A', '2026-12-25', 'B. S.', 69, 'K', 'Kardiyoloji', ['I48.9'], [i('apix', 2, 1)], rap(112, '2026-11-02', '2027-11-01', { apiksaban: 2 }, 'Nonvalvüler atriyal fibrilasyon, diabetes mellitus.', { kurul: true, gecmisAy: 12 }), 'hata'),
    r('3ORN13N', 'C', '2026-12-24', 'İ. P.', 74, 'E', 'Genel cerrahi', ['E44.0'], [i('besin', 2, 15, { ilk: true })], rap(113, '2026-12-22', '2027-03-21', { 'enteral ürün': 2 }, 'Malnütrisyon. Son 6 ayda %8 istemsiz kilo kaybı, VKİ 19. 2 haftadır besin alımında azalma.', { ilk: true, kurul: true }), 'temiz'),
    r('3ORN14P', 'A', '2026-12-24', 'G. Ö.', 52, 'K', 'Aile hekimi', ['I10'], [i('rami', 1, 3)], rap(114, '2025-12-01', '2027-11-30', { ramipril: 1 }, 'Esansiyel hipertansiyon.'), 'hata', { secili: false }),
    r('3ORN15R', 'B', '2026-12-24', 'T. V.', 38, 'E', 'Aile hekimi', ['L50.9'], [i('deslo', 1, 1)], null, 'temiz'),
    r('3ORN16S', 'A', '2026-12-23', 'L. C.', 61, 'K', 'Aile hekimi', ['E11.9'], [i('metf', 2, 3)], rap(116, '2026-01-12', '2028-01-11', { metformin: 2 }, 'Tip 2 diabetes mellitus.'), 'hata'),
    r('3ORN17T', 'A', '2026-12-23', 'Y. N.', 57, 'E', 'Aile hekimi', ['E78.5', 'I25.1'], [i('ator20', 1, 3)], rap(117, '2026-08-17', '2028-08-16', { atorvastatin: 1 }, 'Koroner arter hastalığı. LDL 118 mg/dL (11.08.2026).', { ilk: true }), 'temiz'),
    r('3ORN18U', 'A', '2026-12-23', 'D. M.', 46, 'K', 'Aile hekimi', ['E03.9'], [i('levo', 1, 1, { mesaj: 'Günde 2 tablet kullanacak' })], rap(118, '2026-03-02', '2028-03-01', { levotiroksin: 2 }, 'Primer hipotiroidi.'), 'hata'),
    r('3ORN19V', 'B', '2026-12-22', 'C. H.', 70, 'E', 'Aile hekimi', ['I10'], [i('rami', 1, 3, { onceki: null })], rap(119, '2025-06-16', '2027-06-15', { ramipril: 1 }, 'Esansiyel hipertansiyon.'), 'temiz'),
    r('3ORN20Y', 'A', '2026-12-22', 'P. I.', 64, 'K', 'Kardiyoloji', ['I48.9'], [i('apix', 2, 3)], rap(120, '2026-09-07', '2027-09-06', { apiksaban: 2 }, AF, { kurul: false, gecmisAy: 12 }), 'hata'),
    r('3ORN21Z', 'A', '2026-12-22', 'U. F.', 59, 'E', 'Aile hekimi', ['I10'], [i('rami', 1, 3)], rap(121, '2026-04-06', '2028-04-05', { ramipril: 1 }, 'Esansiyel hipertansiyon.'), 'hata', { aciklama: 'Raporda hekim onayı eksikmiş. Program bu bilgiye bakmıyor.' })
  ];
  // Geçmiş dönem
  LISTE.push(
    r('2ORN41A', 'A', '2026-11-27', 'A. K.', 58, 'K', 'Aile hekimi', ['I10'], [i('rami', 1, 3, { onceki: '2026-11-28' })], rap(141, '2025-09-01', '2027-08-31', { ramipril: 1 }, 'Esansiyel hipertansiyon.'), 'temiz'),
    r('2ORN42B', 'B', '2026-11-25', 'S. T.', 31, 'E', 'Aile hekimi', ['J02.9'], [i('amok', 2, 1)], null, 'temiz'),
    r('2ORN43C', 'A', '2026-11-20', 'M. D.', 66, 'E', 'Aile hekimi', ['E11.9'], [i('metf', 2, 1, { onceki: '2026-11-19' })], rap(143, '2024-11-04', '2026-11-03', { metformin: 2 }, 'Tip 2 diabetes mellitus.'), 'hata'));
  // Canlı takipte sırayla gelen reçeteler
  const YENI = [
    r('3ORN31A', 'B', BUGUN, 'V. L.', 29, 'K', 'Aile hekimi', ['J01.9'], [i('amok', 2, 1)], null, 'temiz'),
    r('3ORN32B', 'A', BUGUN, 'J. R.', 68, 'E', 'Aile hekimi', ['I10', 'E78.0'], [i('rami', 1, 3), i('ator20', 1, 3)], rap(132, '2024-12-02', '2026-12-01', { ramipril: 1, atorvastatin: 1 }, 'Hipertansiyon, hiperlipidemi.'), 'hata'),
    r('3ORN33C', 'A', BUGUN, 'Ö. Z.', 72, 'K', 'İç hastalıkları', ['I48.9'], [i('apix', 2, 3)], rap(133, '2026-10-05', '2027-10-04', { apiksaban: 2 }, 'Atriyal fibrilasyon.', { kurul: true }), 'elle', { uts: false })
  ];

  // Tebliğden başlık ve kısa içerik. ozet alanı olanlar yürürlükteki metinden okundu (31.12.2026 değişikliği dahil).
  const SUT = [
    ['4.1.3', 'İlaç kullanımına esas sağlık raporlarının düzenlenmesi', 'rapor nasıl'],
    ['4.1.4', 'Reçetelere yazılabilecek ilaç miktarı', 'kutu kaç miktar ay', 'İlk kez yazılan ilaç raporlu olsa da en fazla 1 aylık ödenir. Uzun süreli kullanımı raporlanan ilaç, katılım payıyla en fazla 3 aylık yazılabilir. Raporsuz iğne ve majistral en fazla 10 günlüktür.'],
    ['4.1.6', 'Hasta katılım payından muaf ilaçlar (EK-4/D)', 'katılım payı muaf'],
    ['4.1.8', 'Sağlık raporu ile verilebilecek ilaçlar (EK-4/F)', 'raporlu liste'],
    ['4.2.1.C', 'Biyolojik ajanlar', 'romatizma biyolojik'],
    ['4.2.2', 'Antidepresanlar ve antipsikotikler', 'depresyon antidepresan'],
    ['4.2.7', 'Düşük molekül ağırlıklı heparinler', 'heparin iğne'],
    ['4.2.8.A', 'Enteral beslenme ürünleri', 'mama beslenme malnütrisyon enteral', 'Erişkinde üçü birlikte aranır: son 6 ayda %5’ten fazla istemsiz kilo kaybı ya da düşük VKİ (70 yaş altında 20, 70 yaş ve üstünde 22’nin altı), eşlik eden hastalık veya travma, besin alımında azalma. 3 ay, nörolojik hastalıkta 1 yıl süreli sağlık kurulu raporu gerekir, günde en fazla 1200 kcal ödenir. Kanserde ve tüple beslenmede bu malnütrisyon şartları aranmaz.'],
    ['4.2.11', 'Glokom ilaçları', 'göz tansiyonu glokom'],
    ['4.2.15.A', 'Klopidogrel', 'klopidogrel kan sulandırıcı'],
    ['4.2.15.D-1', 'Dabigatran, rivaroksaban, apiksaban, edoksaban', 'apiksaban rivaroksaban dabigatran edoksaban kan sulandırıcı inr varfarin', 'Nonvalvüler atriyal fibrilasyonda inme öyküsü, 75 yaş ve üstü, kalp yetmezliği, diyabet veya hipertansiyondan en az biri aranır. Varfarin ve INR şartı 19.12.2026’da kalktı. 1 yıl süreli sağlık kurulu raporu gerekir.'],
    ['4.2.17.A', 'Osteoporoz', 'kemik erimesi osteoporoz'],
    ['4.2.24.A', 'Astım tedavisi', 'astım'],
    ['4.2.24.B', 'KOAH tedavisi', 'koah'],
    ['4.2.25', 'Antiepileptik ilaçlar', 'epilepsi sara'],
    ['4.2.28.A-1', 'Statinler, yetişkinlerde', 'kolesterol statin atorvastatin rosuvastatin ldl lipid', 'LDL 190 üstündeyse tek başına yeterli. 160 üstünde iki, 130 üstünde üç ek risk faktörü aranır. Diyabet, koroner arter hastalığı, geçirilmiş inme gibi durumlarda 70 üstü yeterli. Ek hastalık yoksa ilk raporda, son 6 ayda en az bir hafta arayla iki ölçüm yazmalı. Yenilemede yeni tetkik istenmez.'],
    ['4.2.33', 'Göz hastalıkları', 'göz iğnesi makula'],
    ['4.2.35', 'Nöropatik ağrı ve fibromiyalji', 'nöropatik ağrı pregabalin'],
    ['4.2.38', 'Diyabet tedavisi', 'şeker diyabet insülin'],
    ['4.2.41', 'Parenteral demir', 'demir serum']
  ].map(([no, ad, ara, ozet]) => ({ no, ad, ara, ozet }));

  const YAS = ['0-12', '13-40', '41-65', '65+'], HASTALIK = ['Hipertansiyon', 'Diyabet', 'Kalp hastalığı', 'Böbrek hastalığı', 'Karaciğer hastalığı', 'Tiroid'], DURUM = ['Gebelik veya emzirme', 'Kan sulandırıcı', 'Statin', 'Mide ilacı'], SIKAYET = ['Baş ağrısı', 'Soğuk algınlığı', 'Reflü', 'Cilt kuruluğu', 'Yorgunluk', 'Uykusuzluk', 'Kaygı', 'Vitamin eksikliği', 'Eklem ağrısı', 'Sindirim sorunu'];
  // Eczacı onayı bekleyen örnek içerik. v: seçim listesi (Set)
  function takviye(v, yas) {
    const e = [], n = [], d = [], var_ = (...x) => x.some(k => v.has(k)), cocuk = yas === '0-12', bobrek = var_('Böbrek hastalığı'), gebe = var_('Gebelik veya emzirme');
    if (cocuk || gebe) { d.push(['Önce hekime danışın', (cocuk ? 'Çocukta' : 'Gebelik ve emzirmede') + ' takviye seçimi ve dozu hekimle kararlaştırılmalı. Program burada ürün önermez.']); }
    else {
      if (var_('Vitamin eksikliği', 'Yorgunluk')) d.push(['Önce tahlil', 'Yorgunlukta B12, D vitamini, demir ve tiroid değerlerine bakılması için hekime yönlendirin.']);
      if (var_('Uykusuzluk')) e.push(['Melatonin', 'Uykuya dalmaya yardımcı olabilir. ' + (var_('Kan sulandırıcı') ? 'Kan sulandırıcı kullandığı için önce hekime sorun.' : 'Kısa süreli ve düşük dozda.')]);
      if (var_('Statin')) e.push(['Koenzim Q10', 'Statin, CoQ10 düzeyini düşürebilir. Kas ağrısına faydası kesin değil, ağrı varsa hekime yönlendirin.']);
      if (var_('Mide ilacı') && !bobrek) e.push(['Magnezyum', 'Uzun süreli mide ilacı magnezyumu düşürebilir. Önce düzeyine bakılması iyi olur.']);
      if (var_('Cilt kuruluğu')) e.push(['Nemlendirici krem', 'Parfümsüz bir nemlendirici, banyodan sonra nemli cilde sürülür.']);
      if (var_('Soğuk algınlığı')) e.push(['Tuzlu su burun spreyi', 'Burun tıkanıklığını rahatlatır, ilaçlarla etkileşmez.']);
      if (var_('Sindirim sorunu')) e.push(['Probiyotik', 'Bazı kişilerde şişkinliği azaltabilir. Bağışıklığı baskılanmış hastada hekime sorun.']);
      if (var_('Eklem ağrısı') && !var_('Kan sulandırıcı')) e.push(['Glukozamin', 'Faydası kişiden kişiye değişir.' + (var_('Diyabet') ? ' Şeker takibi yapılmalı.' : '')]);
    }
    if (var_('Statin')) n.push(['Kırmızı maya pirinci', 'Statinle aynı etkiyi yapar, kas yan etkisi riski artar.']);
    if (var_('Kan sulandırıcı')) { n.push(['Sarı kantaron', 'Kan sulandırıcının etkisini azaltabilir.']); n.push(['Ginkgo ve yüksek doz balık yağı', 'Kanama riskini artırabilir.']); if (var_('Eklem ağrısı')) n.push(['Glukozamin', 'Varfarinin etkisini artırabilir, hekime sorun.']); }
    if (var_('Hipertansiyon', 'Kalp hastalığı', 'Böbrek hastalığı', 'Kan sulandırıcı') && var_('Baş ağrısı', 'Eklem ağrısı')) n.push(['İbuprofen, naproksen gibi ağrı kesiciler', 'Tansiyonu, böbrek ve kanama riskini artırabilir.']);
    if (var_('Hipertansiyon') && var_('Soğuk algınlığı')) n.push(['Psödoefedrin içeren ilaçlar', 'Tansiyonu yükseltebilir.']);
    if (var_('Hipertansiyon', 'Kalp hastalığı')) n.push(['Meyan kökü', 'Tansiyonu yükseltip potasyumu düşürebilir.']);
    if (bobrek) n.push(['Magnezyum ve potasyum', 'Böbrek hastalığında vücutta birikebilir.']);
    if (var_('Karaciğer hastalığı')) n.push(['Bitkisel karışımlar', 'Karaciğere zarar verebilenler var, hekime sorun.']);
    if (var_('Tiroid')) n.push(['İyotlu ürünler', 'Tiroid dengesini bozabilir. Demir ve kalsiyum da tiroid ilacından en az 4 saat sonra alınır.']);
    if (var_('Kaygı')) d.push(['Kaygı', 'Süren kaygıda hekime yönlendirin. Başka ilaç kullanıyorsa sarı kantaron önermeyin.']);
    if (var_('Reflü')) d.push(['Reflü', 'İki haftadan uzun sürüyorsa, yutma güçlüğü ya da kilo kaybı varsa hekime yönlendirin.']);
    return { e, n, d };
  }
  return { BUGUN, LISTE, YENI, SUT, ILAC: I, YAS, HASTALIK, DURUM, SIKAYET, takviye };
})();
if (typeof module !== 'undefined') module.exports = Ornek;
