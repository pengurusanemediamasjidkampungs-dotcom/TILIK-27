// Jam randik dan kira detik untuk dashboard.
// Keadaan disimpan dalam localStorage supaya terus berjalan selepas bertukar
// halaman atau memuat semula. Tiada data sekolah di sini.
const KUNCI = 'tilik.alat.masa';
const dua = n => String(n).padStart(2, '0');

const format = ms => {
  const t = Math.max(0, Math.floor(ms / 1000));
  return `${dua(Math.floor(t / 3600))}:${dua(Math.floor(t / 60) % 60)}:${dua(t % 60)}`;
};

const angka = (v, lalai = 0) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : lalai;
};

function bacaSimpanan() {
  try {
    const s = JSON.parse(localStorage.getItem(KUNCI) || '{}');
    return s && typeof s === 'object' ? s : {};
  } catch {
    return {};
  }
}

let audio = null;
function sediaAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio ??= new AC();
    if (audio.state === 'suspended') audio.resume();
  } catch { /* audio tidak disokong */ }
}

function bunyi() {
  try {
    sediaAudio();
    if (!audio) return;
    const t = audio.currentTime;
    [880, 660].forEach((frekuensi, i) => {
      const o = audio.createOscillator(), g = audio.createGain();
      const mula = t + i * 0.28;
      o.type = 'sine';
      o.frequency.value = frekuensi;
      g.gain.setValueAtTime(0.0001, mula);
      g.gain.exponentialRampToValueAtTime(0.16, mula + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, mula + 0.22);
      o.connect(g).connect(audio.destination);
      o.start(mula);
      o.stop(mula + 0.24);
    });
  } catch { /* audio tidak disokong */ }
}

export async function alatMasa(el) {
  const simpanan = bacaSimpanan();
  const nowAwal = Date.now();

  let sw = {
    jalan: Boolean(simpanan.sw?.jalan),
    mula: angka(simpanan.sw?.mula),
    terkumpul: angka(simpanan.sw?.terkumpul)
  };
  if (!sw.jalan || !sw.mula) { sw.jalan = false; sw.mula = 0; }

  let cd = {
    jalan: Boolean(simpanan.cd?.jalan),
    tamat: angka(simpanan.cd?.tamat),
    baki: angka(simpanan.cd?.baki, 300000),
    tempoh: angka(simpanan.cd?.tempoh, 300000),
    selesai: Boolean(simpanan.cd?.selesai)
  };
  if (cd.tempoh < 1000) cd.tempoh = 300000;
  if (cd.baki <= 0 && !cd.selesai) cd.baki = cd.tempoh;
  if (cd.jalan) {
    const baki = cd.tamat - nowAwal;
    if (baki <= 0) { cd.jalan = false; cd.tamat = 0; cd.baki = 0; cd.selesai = true; }
    else cd.baki = baki;
  }

  const tempohSaat = Math.round(cd.tempoh / 1000);
  const initMinit = Math.floor(tempohSaat / 60);
  const initSaat = tempohSaat % 60;

  el.innerHTML = `<div class="masa-head">
    <div><p class="eyebrow">Alat bantu</p><h2>Alat masa</h2></div>
    <span class="badge" data-masa-status>Bersedia</span>
  </div>
  <p class="hint">Jam randik dan kira detik berjalan walaupun anda bertukar halaman.</p>
  <div class="alat-grid">
    <section class="alat-panel" aria-labelledby="tajuk-jam-randik">
      <h3 id="tajuk-jam-randik">Jam randik</h3>
      <p class="masa-display" data-sw-display>00:00:00</p>
      <div class="row masa-act">
        <button class="btn" type="button" data-sw-toggle>Mula</button>
        <button class="btn ghost" type="button" data-sw-reset>Set semula</button>
      </div>
    </section>
    <section class="alat-panel" aria-labelledby="tajuk-kira-detik">
      <h3 id="tajuk-kira-detik">Kira detik</h3>
      <p class="masa-display" data-cd-display>00:05:00</p>
      <div class="masa-preset" role="group" aria-label="Tempoh pantas">
        <button class="btn ghost sm" type="button" data-cd-preset="1">1 min</button>
        <button class="btn ghost sm" type="button" data-cd-preset="5">5 min</button>
        <button class="btn ghost sm" type="button" data-cd-preset="10">10 min</button>
        <button class="btn ghost sm" type="button" data-cd-preset="25">25 min</button>
      </div>
      <form class="masa-set" data-cd-form>
        <label>Minit<input name="minit" type="number" min="0" max="1440" inputmode="numeric" value="${initMinit}"></label>
        <label>Saat<input name="saat" type="number" min="0" max="59" inputmode="numeric" value="${initSaat}"></label>
        <button class="btn ghost sm" type="submit">Set</button>
      </form>
      <div class="row masa-act">
        <button class="btn" type="button" data-cd-toggle>Mula</button>
        <button class="btn ghost" type="button" data-cd-reset>Set semula</button>
      </div>
      <p class="hint" data-cd-status role="status">${cd.selesai ? 'Kira detik selesai.' : (cd.jalan ? 'Kira detik berjalan.' : 'Tempoh sedia.')}</p>
    </section>
  </div>`;

  const elSw = el.querySelector('[data-sw-display]');
  const elCd = el.querySelector('[data-cd-display]');
  const btnSw = el.querySelector('[data-sw-toggle]');
  const btnCd = el.querySelector('[data-cd-toggle]');
  const formCd = el.querySelector('[data-cd-form]');
  const inputMinit = formCd.elements.minit;
  const inputSaat = formCd.elements.saat;
  const teksStatus = el.querySelector('[data-cd-status]');
  const badge = el.querySelector('[data-masa-status]');

  const simpan = () => {
    try { localStorage.setItem(KUNCI, JSON.stringify({ sw, cd })); } catch { /* storan disekat */ }
  };

  const kemasBadge = () => {
    const aktif = sw.jalan || cd.jalan;
    badge.textContent = aktif ? 'Berjalan' : (cd.selesai ? 'Selesai' : 'Bersedia');
    badge.classList.toggle('ok', !aktif && cd.selesai);
  };

  const lukis = () => {
    const now = Date.now();
    const msSw = sw.jalan ? sw.terkumpul + (now - sw.mula) : sw.terkumpul;
    elSw.textContent = format(msSw);
    btnSw.textContent = sw.jalan ? 'Jeda' : (msSw > 0 ? 'Sambung' : 'Mula');

    const msCd = cd.jalan ? Math.max(0, cd.tamat - now) : cd.baki;
    elCd.textContent = format(msCd);
    elCd.classList.toggle('selesai', cd.selesai);
    btnCd.textContent = cd.jalan ? 'Jeda' : (cd.selesai ? 'Mula semula' : 'Mula');
    kemasBadge();
  };

  btnSw.addEventListener('click', () => {
    const now = Date.now();
    if (sw.jalan) {
      sw.terkumpul += now - sw.mula;
      sw.mula = 0;
      sw.jalan = false;
    } else {
      sw.mula = now;
      sw.jalan = true;
    }
    simpan();
    lukis();
  });

  el.querySelector('[data-sw-reset]').addEventListener('click', () => {
    sw = { jalan: false, mula: 0, terkumpul: 0 };
    simpan();
    lukis();
  });

  const setTempoh = () => {
    const m = Math.max(0, Math.min(1440, Math.floor(Number(inputMinit.value) || 0)));
    const s = Math.max(0, Math.min(59, Math.floor(Number(inputSaat.value) || 0)));
    const total = (m * 60 + s) * 1000;
    if (total < 1000) {
      teksStatus.textContent = 'Tetapkan sekurang-kurangnya 1 saat.';
      return;
    }
    inputMinit.value = m;
    inputSaat.value = s;
    cd = { jalan: false, tamat: 0, baki: total, tempoh: total, selesai: false };
    simpan();
    lukis();
    teksStatus.textContent = `Tempoh ditetapkan: ${format(total)}.`;
  };

  formCd.addEventListener('submit', e => {
    e.preventDefault();
    setTempoh();
  });

  el.querySelectorAll('[data-cd-preset]').forEach(b => {
    b.addEventListener('click', () => {
      inputMinit.value = b.dataset.cdPreset;
      inputSaat.value = '0';
      setTempoh();
    });
  });

  btnCd.addEventListener('click', () => {
    const now = Date.now();
    if (cd.jalan) {
      cd.baki = Math.max(0, cd.tamat - now);
      cd.tamat = 0;
      cd.jalan = false;
      teksStatus.textContent = 'Kira detik dijeda.';
    } else {
      if (cd.selesai || cd.baki <= 0) cd.baki = cd.tempoh;
      cd.jalan = true;
      cd.tamat = now + cd.baki;
      cd.selesai = false;
      teksStatus.textContent = 'Kira detik berjalan.';
      sediaAudio();
    }
    simpan();
    lukis();
  });

  el.querySelector('[data-cd-reset]').addEventListener('click', () => {
    cd = { ...cd, jalan: false, tamat: 0, baki: cd.tempoh, selesai: false };
    simpan();
    lukis();
    teksStatus.textContent = 'Kira detik ditetapkan semula.';
  });

  const sync = () => { if (el.isConnected && !document.hidden) lukis(); };
  document.addEventListener('visibilitychange', sync);

  const jam = setInterval(() => {
    if (!el.isConnected) {
      clearInterval(jam);
      document.removeEventListener('visibilitychange', sync);
      return;
    }
    if (cd.jalan && cd.tamat <= Date.now()) {
      cd.jalan = false;
      cd.baki = 0;
      cd.tamat = 0;
      cd.selesai = true;
      simpan();
      bunyi();
      teksStatus.textContent = 'Kira detik selesai.';
    }
    lukis();
  }, 250);

  lukis();
}
