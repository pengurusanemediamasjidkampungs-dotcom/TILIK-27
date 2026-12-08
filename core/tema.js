// Tema paparan: cerah, gelap, atau ikut sistem.
// Fail ini ialah skrip biasa (bukan modul) supaya tema dipasang sebelum CSS dilukis.
(function () {
  var KUNCI = 'tilik.tema';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function baca() {
    try {
      var v = localStorage.getItem(KUNCI);
      return v === 'cerah' || v === 'gelap' ? v : 'sistem';
    } catch (e) {
      return 'sistem';
    }
  }

  function selesai(pilihan) {
    if (pilihan === 'gelap' || pilihan === 'cerah') return pilihan;
    return mq && mq.matches ? 'gelap' : 'cerah';
  }

  function guna(pilihan) {
    var el = document.documentElement;
    el.setAttribute('data-tema', selesai(pilihan));
    el.setAttribute('data-pilihan-tema', pilihan);
  }

  function tulis(pilihan) {
    try { localStorage.setItem(KUNCI, pilihan); } catch (e) { /* storan disekat */ }
    guna(pilihan);
  }

  guna(baca());

  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function () {
      if (baca() === 'sistem') guna('sistem');
    });
  }

  window.TILIK_TEMA = { baca: baca, tulis: tulis };
})();
