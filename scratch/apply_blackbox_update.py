import re
import sys

# Import test cases from generate_blackbox_table
from generate_blackbox_table import test_cases

# Build Markdown Table
table_lines = [
    "### a. Evaluasi Fungsionalitas Melalui Pengujian Black-Box",
    "Pengujian fungsionalitas sistem dilakukan secara komprehensif menggunakan metode *Black-Box Testing* dengan teknik *equivalence partitioning* guna memastikan setiap fitur beroperasi sesuai spesifikasi kebutuhan yang telah dirancang [20]. Penerapan teknik *equivalence partitioning* menguji partisi kelas masukan valid dan tidak valid guna memastikan integritas data formulir sebelum dieksekusi oleh basis data [21]. Pengujian fungsional mencakup delapan modul perangkat lunak secara menyeluruh, meliputi modul informasi publik, autentikasi dan otorisasi peran, verifikasi kelengkapan profil pemohon, pengajuan permohonan persuratan dinamis, pelacakan dan siklus revisi berkas, operasional verifikasi petugas loket, penerimaan notifikasi, serta tata kelola administrasi sistem. Seluruh skenario pengujian menunjukkan kesesuaian antara hasil yang diharapkan dengan hasil pengujian aktual tanpa ditemukan kegagalan logika maupun kesalahan eksekusi antarmuka. Rincian skenario pengujian, nilai masukan, luaran yang diharapkan, luaran aktual, serta status pengujian disajikan pada Tabel 1.",
    "",
    "Tabel 1. Hasil Pengujian Fungsionalitas Sistem Menggunakan Metode *Black-Box Testing*",
    "",
    "| No | Modul / Skenario Pengujian | Masukan (*Input*) | Hasil yang Diharapkan (*Expected Result*) | Hasil Pengujian Aktual (*Actual Result*) | Status |",
    "|:---:|:---|:---|:---|:---|:---:|"
]

for no, scen, inp, exp, act, stat in test_cases:
    table_lines.append(f"| {no} | {scen} | {inp} | {exp} | {act} | {stat} |")

new_section_a = "\n".join(table_lines) + "\n\n"

target_files = [
    r"D:\Ferman Ferdaus\client\karin\markdown\hasil_dan_pembahasan_polres_tubaba.md",
    r"D:\Ferman Ferdaus\client\karin\markdown\artikel_jurnal_polres_tubaba_lengkap.md",
    r"D:\Ferman Ferdaus\client\karin\artikel_jurnal_polres_tubaba_lengkap.md"
]

for filepath in target_files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find the bounds of section 3.2.a
    idx_start = content.find("### a. Evaluasi Fungsionalitas")
    idx_end = content.find("### b. Analisis Dampak")
    if idx_start == -1 or idx_end == -1:
        print(f"Error: Could not find section markers in {filepath}")
        sys.exit(1)

    updated_content = content[:idx_start] + new_section_a + content[idx_end:]

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(updated_content)

    print(f"Successfully updated: {filepath}")

print("All files updated successfully!")
