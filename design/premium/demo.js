// Ortak: lucide ikonları, "onay bekleyen metin" notlarını göster/gizle, mobil menü (yalnızca tasarım dosyası).
(function () {
  function ready(fn) { document.readyState !== 'loading' ? fn() : document.addEventListener('DOMContentLoaded', fn) }
  ready(function () {
    if (/temiz/.test(location.search)) { document.body.classList.add('hide-notes'); var db = document.querySelector('.demo-bar'); if (db) db.hidden = true; var sw = document.querySelector('.switch'); if (sw) sw.hidden = true }
    if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 1.5 } })
    var t = document.querySelector('[data-toggle-notes]')
    if (t) t.addEventListener('click', function () {
      document.body.classList.toggle('hide-notes')
      t.textContent = document.body.classList.contains('hide-notes') ? 'Notları göster' : 'Notları gizle'
    })
    var m = document.querySelector('[data-menu]')
    var p = document.querySelector('[data-menu-panel]')
    if (m && p) m.addEventListener('click', function () { p.hidden = !p.hidden })
  })
})()
