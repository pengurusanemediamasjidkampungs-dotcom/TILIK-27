// Tetapan paparan. Tema sahaja disimpan di peranti (localStorage), bukan data murid.
const PILIHAN = [
  ['cerah', 'Cerah'],
  ['gelap', 'Gelap'],
  ['sistem', 'Ikut sistem']
];

function buka() {
  const tema = window.TILIK_TEMA;
  if (!tema) return;
  const semasa = tema.baca();
  const d = document.createElement('dialog');
  d.setAttribute('aria-labelledby', 'tajuk-tetapan');
  d.innerHTML = `<form method="dialog">
    <h2 id="tajuk-tetapan">Tetapan</h2>
    <fieldset>
      <legend>Tema paparan</legend>
      ${PILIHAN.map(([nilai, label]) => `<label class="pilihan"><input type="radio" name="tema" value="${nilai}"${nilai === semasa ? ' checked' : ''}> <span>${label}</span></label>`).join('')}
    </fieldset>
    <p class="hint">Pilihan disimpan pada peranti ini sahaja. Cetakan kekal hitam atas putih.</p>
    <div class="row"><button class="btn" value="tutup">Tutup</button></div>
  </form>`;
  d.addEventListener('change', e => {
    if (e.target.name === 'tema') tema.tulis(e.target.value);
  });
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
}

export function startTetapan() {
  const btn = document.getElementById('btn-tetapan');
  if (!btn || !window.TILIK_TEMA) return;
  btn.addEventListener('click', buka);
}
