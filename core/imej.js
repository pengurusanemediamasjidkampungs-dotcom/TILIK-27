// Pemprosesan gambar pada peranti: kecilkan saiz sebelum disimpan.
// Tiada muat naik ke pelayan. Logo dan foto guru disimpan dalam pelayar.

const JENIS = /^image\/(png|jpeg|webp)$/;
const MAX_ASAL = 10 * 1024 * 1024;

function bacaFail(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Fail gambar tidak dapat dibaca.'));
    reader.readAsDataURL(file);
  });
}

function decode(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Gambar tidak dapat dibaca. Cuba fail PNG, JPG atau WebP yang lain.'));
    };
    img.src = url;
  });
}

export async function bacaImej(file, opsyen = {}) {
  const maxSide = Number(opsyen.maxSide) || 256;
  const type = opsyen.type || 'image/jpeg';
  const quality = opsyen.quality ?? 0.86;

  if (!file) throw new Error('Tiada fail gambar dipilih.');
  if (!JENIS.test(file.type)) throw new Error('Format gambar mesti PNG, JPG atau WebP.');
  if (file.size > MAX_ASAL) throw new Error('Saiz fail asal mesti kurang daripada 10 MB.');

  const img = await decode(file);
  const skala = Math.min(1, maxSide / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * skala));
  const height = Math.max(1, Math.round(img.height * skala));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Pelayar ini tidak menyokong pemprosesan gambar.');

  if (type === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);

  const data = canvas.toDataURL(type, quality);
  if (!data.startsWith(`data:${type};base64,`)) throw new Error('Gambar gagal diproses.');
  return data;
}

export const bacaLogo = file => bacaImej(file, { maxSide: 400, type: 'image/png' });
export const bacaFoto = file => bacaImej(file, { maxSide: 256, type: 'image/jpeg', quality: 0.82 });
