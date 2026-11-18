import re
import sys

abstract_en = (
    "The delivery of public services within the Indonesian National Police demands bureaucratic transparency, "
    "administrative precision, and barrier-free public accessibility. The geographic expanse of West Tulang Bawang Regency, "
    "spanning nine sub-districts across extensive rural distances, creates significant transit burdens and procedural delays "
    "when citizens manually submit prerequisite documents at physical police counters. This study aims to develop a web-based "
    "document submission information system at the West Tulang Bawang Resort Police to integrate five public correspondence "
    "services across technical operational units into a centralized digital platform. The development implements the Research and "
    "Development method guided by the sequential linear Waterfall model, encompassing requirements analysis through direct observation, "
    "in-depth stakeholder interviews, and regulatory documentation review, system design modeled with Unified Modeling Language diagrams, "
    "and technical implementation using a PHP service-layer backend paired with an interactive component-based frontend. System "
    "evaluation using the Black-Box Testing method with equivalence partitioning demonstrated that all fifteen crucial testing scenarios "
    "achieved complete functional validity without operational failures. The platform successfully automates unique registration "
    "numbering, enforces an eight-stage transparent application lifecycle, facilitates online document revision cycles, and accelerates "
    "counter verification via barcode scanning. Practical deployment of this system overcomes geographical barriers across the regency, "
    "prevents applicant travel redundancies, eliminates physical counter congestion, and guarantees accountability and transparency "
    "in resort-level police public services."
)

keywords_en = [
    "Black-Box Testing",
    "E-Government",
    "Public Services",
    "Waterfall Model",
    "Web-Based Information System"
]

conclusion_id = (
    "Pengembangan sistem informasi pengajuan surat berbasis web pada Kepolisian Resor Tulang Bawang Barat "
    "berhasil merealisasikan platform pelayanan publik terpadu yang mengintegrasikan lima produk administrasi persuratan "
    "lintas satuan fungsi (Satintelkam, SPKT, Seksi Dokkes bersama Satresnarkoba, dan Satlantas) ke dalam satu basis data terpusat. "
    "Penerapan metode Research and Development (R&D) menggunakan model Waterfall mengarahkan rekayasa perangkat lunak secara terstruktur "
    "dari analisis kebutuhan empiris, perancangan model visual UML, hingga implementasi arsitektur berlapis yang responsif dan aman. "
    "Hasil pengujian fungsionalitas menggunakan metode Black-Box Testing dengan teknik equivalence partitioning memverifikasi kesesuaian "
    "operasional sistem pada seluruh lima belas skenario uji kritis tanpa kegagalan eksekusi. Platform digital ini menyediakan alur "
    "validasi transparan delapan tahap, fasilitas perbaikan dokumen secara daring (revision cycle), peninjauan berkas pindaian interaktif, "
    "serta pemindaian barcode kode registrasi pada loket fisik kepolisian. Implementasi sistem secara praktis mampu memangkas kendala jarak "
    "geografis bagi masyarakat di sembilan kecamatan Kabupaten Tulang Bawang Barat, meniadakan risiko pemohon pulang sia-sia akibat kekurangan "
    "berkas persyaratan, mengurangi penumpukan antrean loket fisik, serta memperkuat akuntabilitas dan transparansi birokrasi kepolisian tingkat "
    "resor. Pengembangan sistem pada masa mendatang disarankan mengintegrasikan gerbang notifikasi pesan instan (WhatsApp/SMS Gateway) "
    "dan autentikasi biometrik kependudukan guna mempercepat penerimaan informasi status permohonan masyarakat."
)

# 1. Check Keywords count & sorting
print(f"Keywords count: {len(keywords_en)}")
assert len(keywords_en) == 5
sorted_kw = sorted(keywords_en, key=lambda s: s.lower())
print("Keywords given :", keywords_en)
print("Keywords sorted:", sorted_kw)
assert keywords_en == sorted_kw, "Keywords are not sorted alphabetically!"

# 2. Check forbidden words
forbidden = ['sipesat', 'terbukti', 'audit log']
for text_name, text in [("Abstract", abstract_en), ("Conclusion", conclusion_id)]:
    for f in forbidden:
        if re.search(rf'\b{f}\b', text, re.IGNORECASE):
            print(f"Forbidden word '{f}' in {text_name}")
            sys.exit(1)

# 3. Check sentence starters
conjunctions_id = [
    'dan', 'namun', 'tetapi', 'selain itu', 'sedangkan', 'meskipun', 'walaupun',
    'sehingga', 'oleh karena itu', 'maka', 'bahkan', 'sebab', 'karena', 'lalu',
    'kemudian', 'sementara itu', 'adapun', 'padahal'
]

conjunctions_en = [
    'and', 'however', 'but', 'furthermore', 'in addition', 'moreover', 'although',
    'therefore', 'thus', 'hence', 'meanwhile', 'besides', 'so', 'because'
]

for s in re.split(r'(?<=[.!?])\s+', abstract_en):
    s_clean = s.strip()
    if not s_clean:
        continue
    w1 = s_clean.split()[0].lower().strip("*,._()\"'")
    w2 = " ".join(s_clean.split()[:2]).lower().strip("*,._()\"'")
    for c in conjunctions_en:
        if w1 == c or w2 == c:
            print(f"Abstract sentence starts with '{c}': {s_clean}")
            sys.exit(1)

for s in re.split(r'(?<=[.!?])\s+', conclusion_id):
    s_clean = s.strip()
    if not s_clean:
        continue
    w1 = s_clean.split()[0].lower().strip("*,._()\"'")
    w2 = " ".join(s_clean.split()[:2]).lower().strip("*,._()\"'")
    for c in conjunctions_id:
        if w1 == c or w2 == c:
            print(f"Conclusion sentence starts with '{c}': {s_clean}")
            sys.exit(1)

# 4. Word count of Abstract
words = abstract_en.split()
print(f"Abstract word count: {len(words)} words (standard range is 150-250 words)")

print("All validations passed perfectly!")
