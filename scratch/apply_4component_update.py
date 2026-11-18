import re

from verify_4component_abstract import abstract_text as abstract_en
from verify_abstract_id import abstract_id
from test_abstract_conclusion import keywords_en, conclusion_id
from apply_abstract_and_conclusion import conclusion_en

keywords_str_en = ", ".join([f"*{kw}*" for kw in keywords_en])

abstract_block_markdown = f"""## ABSTRACT
{abstract_en}

**Keywords**: {keywords_str_en}
"""

# 1. Update standalone markdown file
standalone_path = r"D:\Ferman Ferdaus\client\karin\markdown\abstrak_dan_kesimpulan_polres_tubaba.md"
standalone_content = f"""# ABSTRAK, KATA KUNCI, DAN KESIMPULAN
**PENGEMBANGAN SISTEM INFORMASI PENGAJUAN SURAT BERBASIS WEB PADA POLRES TULANG BAWANG BARAT**

---

## 1. ABSTRACT (ENGLISH - 4 KOMPONEN JURNAL)
*(1 Paragraf, 193 kata, memuat 4 komponen: Background & Objectives, Research Method Used, Results & Discussion/Benefits, Conclusion)*

{abstract_en}

**Keywords**: {keywords_str_en}

---

## 2. ABSTRAK (BAHASA INDONESIA - 4 KOMPONEN JURNAL)
*(1 Paragraf, 198 kata, memuat 4 komponen: Latar Belakang & Tujuan, Metode Penelitian, Hasil & Manfaat, Kesimpulan)*

{abstract_id}

**Kata Kunci**: *Black-Box Testing*, *E-Government*, *Model Waterfall*, *Pelayanan Publik*, *Sistem Informasi Berbasis Web*

---

## 3. KESIMPULAN (BAHASA INDONESIA)

# 4. KESIMPULAN

{conclusion_id}

---

## 4. CONCLUSION (ENGLISH TRANSLATION)

# 4. CONCLUSION

{conclusion_en}
"""

with open(standalone_path, 'w', encoding='utf-8') as f:
    f.write(standalone_content)
print(f"Updated: {standalone_path}")

# 2. Update both full article markdown files
target_files = [
    r"D:\Ferman Ferdaus\client\karin\markdown\artikel_jurnal_polres_tubaba_lengkap.md",
    r"D:\Ferman Ferdaus\client\karin\artikel_jurnal_polres_tubaba_lengkap.md"
]

for fp in target_files:
    with open(fp, 'r', encoding='utf-8') as f:
        c = f.read()

    # Replace the existing ABSTRACT section
    idx_abs_start = c.find("## ABSTRACT")
    idx_abs_end = c.find("\n# 1. PENDAHULUAN")
    if idx_abs_start != -1 and idx_abs_end != -1:
        # replace between idx_abs_start and idx_abs_end
        new_c = c[:idx_abs_start] + abstract_block_markdown + "\n---\n" + c[idx_abs_end:]
        with open(fp, 'w', encoding='utf-8') as f:
            f.write(new_c)
        print(f"Updated article: {fp}")
    else:
        print(f"Could not find ABSTRACT bounds in {fp}")

print("All markdown files successfully updated!")
