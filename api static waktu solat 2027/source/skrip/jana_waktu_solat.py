#!/usr/bin/env python3
"""
Jana 5 fail JSON waktu solat Daerah Kuala Langat 2027 daripada PDF takwim.

Guna (dari akar projek):
    pip install pdfplumber pandas
    python skrip/jana_waktu_solat.py sumber/KUALA-LANGAT-JADUAL-WAKTU-SOLAT-2027.pdf -o 2027
    python skrip/jana_waktu_solat.py sumber/KUALA-LANGAT-JADUAL-WAKTU-SOLAT-2027.pdf -o 2027 --bulanan

Fail dijana dalam folder -o (cth. 2027/):
    1_solat_fardhu.json
    2_solat_sunat_waktu_tetap.json
    3_solat_sunat_khas.json
    bulanan/*.json                (jika --bulanan)
Fail dijana dalam folder urgent/ (bersebelahan folder -o, atau ikut --urgent):
    4_solat_gerhana_urgent.json   (template, tidak ditimpa jika sudah wujud)
    5_solat_jenazah_urgent.json   (template, tidak ditimpa jika sudah wujud)
"""
import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

import pandas as pd
import pdfplumber

# --------------------------------------------------------------------------
# Tetapan
# --------------------------------------------------------------------------
TAHUN = 2027
TAHUN_HIJRI_MULA = 1448            # bertukar ke 1449 apabila masuk Muharram
TAHUN_HIJRI_LABEL = "1448-1449H"
LOKASI = "Daerah Kuala Langat"
NEGERI = "Selangor"
NOTA_MOHOR = "Tertakluk kepada pengisytiharan Penyimpan Mohor Besar Raja-Raja"

MINIT_ISYRAQ = 16                  # selepas Syuruq
MINIT_DHUHA = 25                   # selepas Syuruq
WAKTU_AIDILFITRI = "08:30"         # BUKAN dari PDF - tetapan pengguna
WAKTU_AIDILADHA = "08:00"          # BUKAN dari PDF - tetapan pengguna

BULAN_MASIHI = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai",
                "Ogos", "September", "Oktober", "November", "Disember"]
NAMA_HARI = ["Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu", "Ahad"]  # date.weekday()

# kunci = nama dalam PDF (huruf besar, tanpa ruang/asterisk); susunan = susunan bulan Hijriah
BULAN_HIJRI = {
    "MUHARRAM": "Muharram", "SAFAR": "Safar",
    "RABI'ULAWWAL": "Rabi'ul Awwal", "RABI'ULAKHIR": "Rabi'ul Akhir",
    "JUMADALULA": "Jumadal Ula", "JUMADALAKHIRAH": "Jumadal Akhirah",
    "RAJAB": "Rajab", "SYA'BAN": "Sya'ban", "RAMADHAN": "Ramadhan",
    "SYAWWAL": "Syawal", "ZULQA'DAH": "Zulqa'dah", "ZULHIJJAH": "Zulhijjah",
}
URUTAN_HIJRI = list(BULAN_HIJRI.values())
WAKTU_KOLUM = ["imsak", "subuh", "syuruq", "zohor", "asar", "maghrib", "isya"]

HARI_RE = r"AHAD|ISNIN|SELASA|RABU|KHAMIS|JUMAAT|SABTU"
BARIS_MULA = re.compile(rf"^({HARI_RE})\s+(\d{{1,2}})\b(.*)$")
TAJUK = re.compile(
    r"^HARI\s+(JANUARI|FEBRUARI|MAC|APRIL|MEI|JUN|JULAI|OGOS|SEPTEMBER|OKTOBER|NOVEMBER|DISEMBER)\b")
MASA = re.compile(r"\b\d{1,2}:\d{2}\b")
BULAN_UP = [b.upper() for b in BULAN_MASIHI]


# --------------------------------------------------------------------------
# Utiliti masa
# --------------------------------------------------------------------------
def ke_minit(t: str) -> int:
    h, m = t.split(":")
    return int(h) * 60 + int(m)


def ke_hhmm(minit: int) -> str:
    minit %= 1440
    return f"{minit // 60:02d}:{minit % 60:02d}"


def norm_hijri(teks: str) -> str:
    """'RABI'UL\\nAWWAL' / '*RAMADHAN' -> nama kanonik, atau ralat jika tidak dikenali."""
    kunci = re.sub(r"[^A-Z']", "", teks.upper().replace("\u2019", "'"))
    if kunci not in BULAN_HIJRI:
        raise ValueError(f"Nama bulan Hijriah tidak dikenali: {teks!r}")
    return BULAN_HIJRI[kunci]


# --------------------------------------------------------------------------
# 1. Baca PDF
# --------------------------------------------------------------------------
def baca_pdf(laluan: Path) -> pd.DataFrame:
    """
    Baca baris teks setiap halaman. Nama bulan Hijriah yang pecah beberapa baris dalam sel
    (cth. RABI'UL / AWWAL) tidak muncul dalam baris data, jadi token_hijri dibiarkan kosong
    dan ditentukan di bina_tarikh() (bulan seterusnya dalam urutan, disemak pada teks halaman).
    """
    rows = []
    with pdfplumber.open(laluan) as pdf:
        if len(pdf.pages) != 12:
            raise ValueError(f"Dijangka 12 halaman, jumpa {len(pdf.pages)}")
        for no, page in enumerate(pdf.pages, start=1):
            baris = [b.strip() for b in (page.extract_text() or "").splitlines()]
            perkataan = {w for b in baris for w in re.findall(r"[A-Z']+", b.upper())}

            hijri_tajuk = None
            for b in baris:
                mh = TAJUK.match(b)
                if mh:
                    if BULAN_UP.index(mh.group(1)) + 1 != no:
                        raise ValueError(f"Halaman {no}: tajuk bulan tidak sepadan")
                    sisa = b[mh.end():].split("IMSAK")[0].strip()
                    hijri_tajuk = norm_hijri(sisa) if sisa else None   # kosong jika sel berbaris-baris
                    break
            else:
                raise ValueError(f"Halaman {no}: header jadual tidak ditemui")

            pertama = True
            for b in baris:
                mm = BARIS_MULA.match(b)
                if not mm:
                    continue
                masa = MASA.findall(mm.group(3))
                if len(masa) != 7:
                    raise ValueError(f"Bulan {no} hari {mm.group(2)}: jumpa {len(masa)} waktu, bukan 7")
                rows.append({
                    "bulan": no, "tarikh": int(mm.group(2)), "hari_pdf": mm.group(1),
                    "token_hijri": MASA.sub("", mm.group(3)).replace("*", "").strip(),
                    "hijri_tajuk": hijri_tajuk if pertama else None,
                    "perkataan_halaman": perkataan,
                    **dict(zip(WAKTU_KOLUM, masa)),
                })
                pertama = False
    return pd.DataFrame(rows)


# --------------------------------------------------------------------------
# 2. Bina tarikh Masihi + Hijriah (fill-down) + semakan silang
# --------------------------------------------------------------------------
def bina_tarikh(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["dt"] = [date(TAHUN, b, d) for b, d in zip(df["bulan"], df["tarikh"])]

    if len(df) != 365:
        raise ValueError(f"Dijangka 365 hari, jumpa {len(df)}")
    # hari dalam seminggu mesti sepadan dengan kalendar sebenar
    for r in df.itertuples():
        if NAMA_HARI[r.dt.weekday()].upper() != r.hari_pdf:
            raise ValueError(f"{r.dt}: PDF kata {r.hari_pdf}, kalendar {NAMA_HARI[r.dt.weekday()]}")

    bulan_h, hari_h, tahun_h = [], [], []
    semasa, sebelum, tahun = None, None, TAHUN_HIJRI_MULA
    for r in df.itertuples():
        tajuk = r.hijri_tajuk if isinstance(r.hijri_tajuk, str) else None   # None -> NaN dalam DataFrame
        if r.token_hijri.isdigit():
            hari, nama = int(r.token_hijri), None
        elif r.token_hijri == "":                # sel nama bulan berbaris-baris: bulan seterusnya
            hari = 1
            nama = URUTAN_HIJRI[(URUTAN_HIJRI.index(semasa) + 1) % 12]
            if not set(nama.upper().split()) <= r.perkataan_halaman:
                raise ValueError(f"{r.dt}: nama '{nama}' tidak ditemui pada teks halaman")
        else:
            hari, nama = 1, norm_hijri(r.token_hijri)

        if semasa is None:                       # baris pertama setahun
            nama = nama or tajuk
        elif nama is None:                       # sel kosong / merge -> fill-down
            nama = semasa
            if tajuk and tajuk != semasa:
                raise ValueError(f"{r.dt}: tajuk {tajuk} != bulan semasa {semasa}")

        if semasa is not None:
            if nama == semasa:
                if hari != sebelum + 1:
                    raise ValueError(f"{r.dt}: hari Hijriah tidak berturutan ({sebelum} -> {hari})")
            else:
                if URUTAN_HIJRI.index(nama) != (URUTAN_HIJRI.index(semasa) + 1) % 12:
                    raise ValueError(f"{r.dt}: urutan bulan salah ({semasa} -> {nama})")
                if hari != 1 or sebelum not in (29, 30):
                    raise ValueError(f"{r.dt}: pertukaran bulan tidak sah (hari sebelum={sebelum}, hari={hari})")
                if nama == "Muharram":
                    tahun += 1
        bulan_h.append(nama)
        hari_h.append(hari)
        tahun_h.append(tahun)
        semasa, sebelum = nama, hari

    df["hijri_bulan"], df["hijri_hari"], df["hijri_tahun"] = bulan_h, hari_h, tahun_h
    return df


# --------------------------------------------------------------------------
# 3. Waktu (HH:MM) + kiraan sunat
# --------------------------------------------------------------------------
def kira_waktu(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    for k in WAKTU_KOLUM:
        df[k + "_m"] = df[k].map(ke_minit)
        df[k] = df[k + "_m"].map(ke_hhmm)       # format HH:MM berpad sifar

    df["isyraq"] = (df["syuruq_m"] + MINIT_ISYRAQ).map(ke_hhmm)
    df["dhuha"] = (df["syuruq_m"] + MINIT_DHUHA).map(ke_hhmm)

    # 1/3 malam terakhir = Isya + (Subuh esok - Isya) * 2/3
    subuh_esok = df["subuh_m"].shift(-1)
    anggaran = subuh_esok.isna()                # 31 Disember: tiada data 1 Jan 2028
    subuh_esok = subuh_esok.fillna(df["subuh_m"].iloc[0])   # proksi: Subuh 1 Jan 2027
    beza = (subuh_esok + 1440 - df["isya_m"]) % 1440
    df["sepertiga_malam"] = [ke_hhmm(i + int(b * 2 / 3 + 0.5)) for i, b in zip(df["isya_m"], beza)]
    df["sepertiga_anggaran"] = anggaran
    return df


def semak_data(df: pd.DataFrame) -> list:
    """Amaran untuk nilai yang mencurigakan (salah baca / typo PDF)."""
    msg = []
    for r in df.itertuples():
        m = [getattr(r, k + "_m") for k in WAKTU_KOLUM]
        if m != sorted(m) or len(set(m)) != 7:
            msg.append(f"{r.dt}: susunan waktu tidak menaik {[ke_hhmm(x) for x in m]}")
        if r.subuh_m - r.imsak_m != 10:
            msg.append(f"{r.dt}: Subuh - Imsak = {r.subuh_m - r.imsak_m} minit (jangka 10)")
    for k in WAKTU_KOLUM:
        d = df[k + "_m"].diff().abs()
        for idx in d[d > 2].index:
            msg.append(f"{df.loc[idx, 'dt']}: lonjakan {k} {int(d[idx])} minit berbanding semalam")
    return msg


# --------------------------------------------------------------------------
# 4. Bina JSON
# --------------------------------------------------------------------------
def masihi(r) -> dict:
    return {
        "tahun": r.dt.year,
        "bulan_ke": r.dt.month,
        "nama_bulan": BULAN_MASIHI[r.dt.month - 1],
        "hari_ke": r.dt.day,
        "nama_hari": NAMA_HARI[r.dt.weekday()],
        "tarikh_penuh": r.dt.isoformat(),
    }


def hijriah(r) -> dict:
    return {
        "tahun": int(r.hijri_tahun),
        "bulan": r.hijri_bulan,
        "hari": int(r.hijri_hari),
        "tarikh_penuh": f"{r.hijri_hari} {r.hijri_bulan} {r.hijri_tahun}H",
    }


def entri_fardhu(r) -> dict:
    return {"masihi": masihi(r), "hijriah": hijriah(r),
            "waktu": {k: getattr(r, k) for k in WAKTU_KOLUM}}


def entri_sunat(r) -> dict:
    return {
        "masihi": masihi(r), "hijriah": hijriah(r),
        "waktu_sunat": {
            "isyraq": r.isyraq,
            "dhuha": r.dhuha,
            "sepertiga_malam_terakhir": r.sepertiga_malam,
            "sepertiga_malam_anggaran": bool(r.sepertiga_anggaran),
            "rawatib": {
                "subuh_qabliyah": f"Sebelum {r.subuh}",
                "zohor_qabliyah": f"Sebelum {r.zohor}",
                "zohor_badiyah": f"Selepas {r.zohor}",
                "asar_qabliyah": f"Sebelum {r.asar}",
                "maghrib_badiyah": f"Selepas {r.maghrib}",
                "isya_badiyah": f"Selepas {r.isya}",
            },
        },
    }


def cari(df, bulan_h, hari, tahun=TAHUN_HIJRI_MULA):
    s = df[(df.hijri_bulan == bulan_h) & (df.hijri_hari == hari) & (df.hijri_tahun == tahun)]
    if len(s) != 1:
        raise ValueError(f"{hari} {bulan_h} {tahun}H tidak ditemui tepat sekali dalam PDF")
    return next(s.itertuples())


def bina_khas(df) -> dict:
    r1_ram = cari(df, "Ramadhan", 1)
    akhir_ram = df[(df.hijri_bulan == "Ramadhan") & (df.hijri_tahun == TAHUN_HIJRI_MULA)].iloc[-1]
    akhir_ram = next(df.loc[[akhir_ram.name]].itertuples())
    syawal = cari(df, "Syawal", 1)
    adha = cari(df, "Zulhijjah", 10)
    malam_pertama = (pd.Timestamp(r1_ram.dt) - pd.Timedelta(days=1)).date().isoformat()
    return {
        "tahun_hijri": TAHUN_HIJRI_LABEL,
        "nota": NOTA_MOHOR,
        "senarai_solat_khas": [
            {
                "jenis": "Tarawih",
                "masihi": {"mula": r1_ram.dt.isoformat(), "tamat": akhir_ram.dt.isoformat()},
                "hijriah": {"mula": f"1 Ramadhan {r1_ram.hijri_tahun}H",
                            "tamat": f"{akhir_ram.hijri_hari} Ramadhan {akhir_ram.hijri_tahun}H"},
                "waktu_mula": "Selepas Solat Isya (Ba'diyah)",
                "nota": f"Tarawih malam pertama selepas Isya pada {malam_pertama} (malam 1 Ramadhan).",
            },
            {
                "jenis": "Aidilfitri",
                "masihi": {"tarikh_penuh": syawal.dt.isoformat(), "nama_hari": NAMA_HARI[syawal.dt.weekday()]},
                "hijriah": {"tarikh_penuh": f"1 Syawal {syawal.hijri_tahun}H"},
                "waktu_solat": WAKTU_AIDILFITRI,
                "nota": NOTA_MOHOR,
            },
            {
                "jenis": "Aidiladha",
                "masihi": {"tarikh_penuh": adha.dt.isoformat(), "nama_hari": NAMA_HARI[adha.dt.weekday()]},
                "hijriah": {"tarikh_penuh": f"10 Zulhijjah {adha.hijri_tahun}H"},
                "waktu_solat": WAKTU_AIDILADHA,
                "nota": NOTA_MOHOR,
            },
        ],
    }


TEMPLATE_GERHANA = {"status": "tiada", "kemaskini_terakhir": None, "makluman": None}
TEMPLATE_JENAZAH = {"status": "tiada", "kemaskini_terakhir": None, "senarai_jenazah": []}


def tulis(laluan: Path, data) -> None:
    laluan.parent.mkdir(parents=True, exist_ok=True)
    laluan.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"  tulis {laluan}")


# --------------------------------------------------------------------------
# main
# --------------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pdf", type=Path)
    ap.add_argument("-o", "--output", type=Path, default=Path("output"))
    ap.add_argument("--bulanan", action="store_true", help="pecahkan fail 1 & 2 mengikut bulan")
    ap.add_argument("--urgent", type=Path, default=None,
                    help="folder fail urgent (lalai: folder 'urgent' bersebelahan folder output)")
    a = ap.parse_args()

    df = kira_waktu(bina_tarikh(baca_pdf(a.pdf)))
    amaran = semak_data(df)
    print(f"{len(df)} hari dibaca. Amaran semakan: {len(amaran)}")
    for m in amaran:
        print("  AMARAN:", m)

    hdr = {"lokasi": LOKASI, "negeri": NEGERI}
    fardhu = [entri_fardhu(r) for r in df.itertuples()]
    sunat = [entri_sunat(r) for r in df.itertuples()]
    tulis(a.output / "1_solat_fardhu.json", {**hdr, "hari": fardhu})
    tulis(a.output / "2_solat_sunat_waktu_tetap.json", {"lokasi": LOKASI, "hari": sunat})
    tulis(a.output / "3_solat_sunat_khas.json", bina_khas(df))
    urgent = a.urgent or (a.output.parent / "urgent")
    for nama, tpl in (("4_solat_gerhana_urgent.json", TEMPLATE_GERHANA),
                      ("5_solat_jenazah_urgent.json", TEMPLATE_JENAZAH)):
        if not (urgent / nama).exists():         # jangan timpa kemaskini sedia ada
            tulis(urgent / nama, tpl)

    if a.bulanan:
        for b in range(1, 13):
            idx = [i for i, r in enumerate(df.itertuples()) if r.bulan == b]
            tulis(a.output / "bulanan" / f"{TAHUN}_{b:02d}_fardhu.json", {**hdr, "hari": [fardhu[i] for i in idx]})
            tulis(a.output / "bulanan" / f"{TAHUN}_{b:02d}_sunat.json", {"lokasi": LOKASI, "hari": [sunat[i] for i in idx]})


if __name__ == "__main__":
    sys.exit(main())
