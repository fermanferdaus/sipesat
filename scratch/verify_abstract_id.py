import re

abstract_id = (
    "Tata kelola pelayanan persuratan manual pada Kepolisian Resor Tulang Bawang Barat mengharuskan warga "
    "di sembilan kecamatan menempuh jarak puluhan kilometer, memicu penumpukan antrean loket fisik dan risiko "
    "kepulangan sia-sia akibat berkas persyaratan belum lengkap. Penelitian ini bertujuan mengembangkan sistem "
    "informasi pengajuan surat berbasis web yang mengintegrasikan lima layanan persuratan kepolisian ke dalam satu "
    "platform digital terpadu. Metode penelitian menerapkan Research and Development (R&D) melalui model Waterfall, "
    "mencakup analisis kebutuhan melalui observasi loket, wawancara mendalam, dan telaah regulasi, pemodelan sistem "
    "berbasis Unified Modeling Language, implementasi perangkat lunak dengan arsitektur lapisan layanan PHP serta "
    "antarmuka berbasis komponen, dan pengujian Black-Box testing menggunakan teknik equivalence partitioning. Hasil "
    "penelitian merealisasikan alur validasi transparan delapan tahap, penomoran registrasi otomatis, siklus perbaikan "
    "dokumen daring, pratinjau berkas digital, dan pemindaian kode registrasi loket fisik, dengan tingkat kelulusan "
    "fungsional 100% pada seluruh lima belas skenario uji. Manfaat operasional utama mencakup eliminasi kendala jarak "
    "geografis warga pedesaan, reduksi durasi antrean tatap muka di loket polres, serta pencegahan kunjungan berulang "
    "melalui verifikasi kelayakan dokumen awal secara mandiri. Kesimpulan penelitian menegaskan bahwa sistem informasi "
    "pengajuan surat berbasis web ini berhasil mentransformasi tata kelola persuratan kepolisian menjadi model pelayanan "
    "publik yang akuntabel, transparan, efektif, dan memberikan kepastian administrasi bagi masyarakat."
)

words_id = abstract_id.split()
print("ID Word count:", len(words_id))

forbidden = ['sipesat', 'terbukti', 'audit log']
for f in forbidden:
    assert not re.search(rf'\b{f}\b', abstract_id, re.IGNORECASE), f"Forbidden word {f} found in ID abstract!"

conjunctions_id = [
    'dan', 'namun', 'tetapi', 'selain itu', 'sedangkan', 'meskipun', 'walaupun',
    'sehingga', 'oleh karena itu', 'maka', 'bahkan', 'sebab', 'karena', 'lalu',
    'kemudian', 'sementara itu', 'adapun', 'padahal'
]

for s in re.split(r'(?<=[.!?])\s+', abstract_id):
    if not s.strip():
        continue
    w1 = s.split()[0].lower().strip("*,._()\"'")
    w2 = " ".join(s.split()[:2]).lower().strip("*,._()\"'")
    for c in conjunctions_id:
        assert w1 != c and w2 != c, f"Sentence starts with {c}: {s}"

print("Indonesian abstract passed all checks! Word count:", len(words_id))
