# Begonya Eczanesi Paneli
Windows 11 için site ve dosya paneli. Listeler ve ayarlar yalnızca her bilgisayarın kendisinde tutulur, bu depoya gelmez.

- Kod: `app/` · Açılış ve geri dönüş: `app/boot.js` · Güncelleme: `app/updater.js`
- Küçük güncelleme: `package.json` sürümünü artırın, `node yayinla.js "Yenilik"` çalıştırın, `guncelleme/` klasörünü gönderin.
- Telefon sürümü: `node telefon.js`, çıktı `docs/` klasöründe (GitHub Pages).
- Tam kurulum: `npx electron-builder --win dir --x64 --publish never`, sonra `makensis -INPUTCHARSET UTF8 kurulum.nsi`.
- Reçete kontrol: `app/recete/` (panelde `app/recete-kap.js` açar). Sınama ve liste üretimi: `recete/`, `node recete/sinama.js`.
