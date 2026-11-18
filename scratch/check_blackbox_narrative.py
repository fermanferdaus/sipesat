import re
import sys

# Define the proposed text for section 3.2.a
narrative = """### a. Evaluasi Fungsionalitas Melalui Pengujian Black-Box
Pengujian fungsionalitas sistem dilakukan secara komprehensif menggunakan metode *Black-Box Testing* dengan teknik *equivalence partitioning* guna memastikan setiap fitur beroperasi sesuai spesifikasi kebutuhan yang telah dirancang [20]. Penerapan teknik *equivalence partitioning* menguji partisi kelas masukan valid dan tidak valid guna memastikan integritas data formulir sebelum dieksekusi oleh basis data [21]. Pengujian fungsional mencakup delapan modul perangkat lunak secara menyeluruh, meliputi modul informasi publik, autentikasi dan otorisasi peran, verifikasi kelengkapan profil pemohon, pengajuan permohonan persuratan dinamis, pelacakan dan siklus revisi berkas, operasional verifikasi petugas loket, penerimaan notifikasi, serta tata kelola administrasi sistem. Seluruh skenario pengujian menunjukkan kesesuaian antara hasil yang diharapkan dengan hasil pengujian aktual tanpa ditemukan kegagalan logika maupun kesalahan eksekusi antarmuka. Rincian skenario pengujian, nilai masukan, luaran yang diharapkan, luaran aktual, serta status pengujian disajikan pada Tabel 1."""

# Check forbidden words
forbidden = ['sipesat', 'terbukti', 'audit log']
for w in forbidden:
    matches = re.findall(rf'\b{w}\b', narrative, re.IGNORECASE)
    if matches:
        print(f"Error: Forbidden word '{w}' found: {matches}")
        sys.exit(1)

# Check sentence starters
conjunctions = [
    'dan', 'namun', 'tetapi', 'selain itu', 'sedangkan', 'meskipun', 'walaupun',
    'sehingga', 'oleh karena itu', 'maka', 'bahkan', 'sebab', 'karena', 'lalu',
    'kemudian', 'sementara itu', 'adapun', 'padahal'
]

sentences = re.split(r'(?<=[.!?])\s+', narrative)
for s in sentences:
    s_clean = s.strip()
    if not s_clean or s_clean.startswith('#'):
        continue
    first_word = s_clean.split()[0].lower().strip("*,._")
    first_two = " ".join(s_clean.split()[:2]).lower().strip("*,._")
    first_three = " ".join(s_clean.split()[:3]).lower().strip("*,._")
    for conj in conjunctions:
        if first_word == conj or first_two == conj or first_three == conj:
            print(f"Error: Sentence starts with conjunction '{conj}': {s_clean}")
            sys.exit(1)

print("Narrative check passed: No forbidden words, no sentence-starting conjunctions.")
