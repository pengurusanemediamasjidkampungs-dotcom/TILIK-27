// Kad waktu solat dashboard: lima waktu, waktu seterusnya di-highlight dan
// kiraan detik langsung. Data datang daripada config/waktu-solat.json yang
// dijana daripada fail takwim sumber. Tiada data sekolah di sini.
import { esc } from './util.js';
import {
  tarikhMalaysia, paparMasa, labelTarikh, bakiTeks, cariSeterusnya, tambahHari
} from './masa.js';

// Kekalkan eksport lama untuk alat semakan.
export { cariSeterusnya } from './masa.js';

export async function waktuSolat(el, { j }) {
  let cfg;
  try {
    cfg = await j('config/waktu-solat.json');
  } catch {
    el.innerHTML = '<h2>Waktu solat</h2><p class="err">Data waktu solat tidak dapat dimuatkan.</p>';
    return;
  }

  const senarai = Array.isArray(cfg.waktu) ? cfg.waktu : [];
  const peta = new Map((cfg.hari || []).map(h => [h.tarikh, h]));
  if (!peta.size || !senarai.length) {
    el.innerHTML = '<h2>Waktu solat</h2><p class="err">Config waktu solat kosong.</p>';
    return;
  }

  const awal = cfg.hari[0].tarikh;
  const akhir = cfg.hari[cfg.hari.length - 1].tarikh;
  let hariIni = tarikhMalaysia();
  const tarikhSesuai = t => (t >= awal && t <= akhir ? t : awal);
  const tarikhMula = tarikhSesuai(hariIni);

  let tarikhPilih = tarikhMula;
  let next = null;
  let elBaki = null;
  let elBody = null;
  let elTarikh = null;

  const kadHari = tarikh => peta.get(tarikh);

  const lukis = () => {
    const hari = kadHari(tarikhPilih);
    if (!elBody) return;
    if (!hari) {
      elBody.innerHTML = '<p class="err">Tiada data untuk tarikh ini.</p>';
      next = null;
      elBaki = null;
      return;
    }

    const sekarang = new Date();
    const hariIniSemasa = tarikhMalaysia(sekarang);
    if (hariIniSemasa !== hariIni) {
      hariIni = hariIniSemasa;
      tarikhPilih = tarikhSesuai(hariIni);
      if (elTarikh) elTarikh.value = tarikhPilih;
    }
    const adalahHariIni = tarikhPilih === hariIniSemasa;

    let nextHari = adalahHariIni ? cariSeterusnya(hari, senarai, sekarang) : null;
    let esok = false;
    if (adalahHariIni && !nextHari) {
      const hariEsok = kadHari(tambahHari(tarikhPilih, 1));
      if (hariEsok) {
        nextHari = cariSeterusnya(hariEsok, senarai, sekarang);
        esok = Boolean(nextHari);
      }
    }
    next = nextHari;

    const lepas = w => {
      if (!adalahHariIni) return false;
      const masa = new Date(`${tarikhPilih}T${hari.waktu[w.key]}:00+08:00`);
      return masa <= sekarang;
    };

    const waktuHtml = senarai.map(w => {
      const nilai = hari.waktu[w.key];
      const kelas = [
        'solat-waktu',
        nextHari && nextHari.key === w.key && !esok ? 'next' : '',
        lepas(w) ? 'past' : ''
      ].filter(Boolean).join(' ');
      return `<div class="${kelas}">
        <span>${esc(w.label)}</span>
        <b>${esc(paparMasa(nilai))}</b>
      </div>`;
    }).join('');

    let nextHtml = '';
    if (nextHari) {
      nextHtml = `<div class="solat-next">
        <div class="solat-next-main">
          <span class="solat-label">Seterusnya${esok ? ' esok' : ''}</span>
          <b>${esc(nextHari.label)}</b>
          <strong>${esc(paparMasa(nextHari.nilai))}</strong>
        </div>
        <div class="solat-baki"><span>Baki</span><b data-solat-baki>${bakiTeks(nextHari.baki)}</b></div>
      </div>`;
    } else if (adalahHariIni) {
      nextHtml = '<p class="solat-info">Semua waktu solat hari ini telah berlalu.</p>';
    } else if (hariIniSemasa < awal || hariIniSemasa > akhir) {
      nextHtml = `<p class="solat-info">Hari ini ${esc(labelTarikh(hariIniSemasa))} tiada dalam data. Data tersedia ${esc(labelTarikh(awal))} hingga ${esc(labelTarikh(akhir))}.</p>`;
    } else {
      nextHtml = `<p class="solat-info">${esc(labelTarikh(tarikhPilih))} · Pilih tarikh hari ini untuk kiraan langsung.</p>`;
    }

    elBody.innerHTML = `${nextHtml}
      <div class="solat-grid">${waktuHtml}</div>
      <p class="solat-nota">${esc(hari.hari)} · ${esc(hari.hijri)}${cfg.sumberPendek ? ` · ${esc(cfg.sumberPendek)}` : ''}</p>`;
    elBaki = elBody.querySelector('[data-solat-baki]');
  };

  el.innerHTML = `<div class="solat-head">
    <div>
      <p class="eyebrow">${esc(cfg.lokasi || 'Waktu solat')}${cfg.zon ? ` · Zon ${esc(cfg.zon)}` : ''}</p>
      <h2>${esc(cfg.tajuk || 'Waktu solat')}</h2>
    </div>
    <label class="solat-tarikh">Tarikh
      <input type="date" data-solat-tarikh min="${esc(awal)}" max="${esc(akhir)}" value="${esc(tarikhMula)}">
    </label>
  </div>
  <div data-solat-body></div>`;

  elBody = el.querySelector('[data-solat-body]');
  elTarikh = el.querySelector('[data-solat-tarikh]');
  elTarikh?.addEventListener('change', e => {
    tarikhPilih = e.target.value || tarikhMula;
    lukis();
  });

  const jam = setInterval(() => {
    if (!el.isConnected) {
      clearInterval(jam);
      return;
    }
    if (tarikhMalaysia() !== hariIni) {
      lukis();
      return;
    }
    if (!next) return;
    const baki = next.masa - Date.now();
    if (baki <= 0 || !elBaki) {
      lukis();
      return;
    }
    elBaki.textContent = bakiTeks(baki);
  }, 500);

  lukis();
}
