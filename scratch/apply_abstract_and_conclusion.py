import re
import sys

# Load Abstract, Keywords, and Conclusion
from test_abstract_conclusion import abstract_en, keywords_en, conclusion_id

conclusion_en = (
    "The development of a web-based letter submission information system at the West Tulang Bawang Resort Police "
    "has successfully realized an integrated public service platform that unifies five administrative correspondence "
    "products across functional units (Satintelkam, SPKT, Dokkes with Satresnarkoba, and Satlantas) into a single centralized database. "
    "Applying the Research and Development method guided by the Waterfall model directed software engineering systematically from "
    "empirical requirements analysis and UML visual modeling to a secure, responsive layered architecture. Functional evaluation using "
    "Black-Box Testing with equivalence partitioning verified operational compliance across all fifteen crucial test scenarios without "
    "execution failures. The platform establishes a transparent eight-stage validation lifecycle, an online document revision cycle, "
    "an interactive document viewer, and service counter barcode scanning. System deployment practically eliminates geographical distance "
    "barriers for citizens across the nine sub-districts of West Tulang Bawang Regency, prevents applicant travel redundancies caused by "
    "missing administrative prerequisites, reduces physical counter congestion, and reinforces bureaucratic accountability and transparency "
    "at the resort police level. Future work recommends integrating instant messaging notification gateways (WhatsApp/SMS Gateway) "
    "and population biometric authentication to accelerate status notification delivery to applicants."
)

abstract_block = f"""## ABSTRACT
{abstract_en}

**Keywords**: {", ".join([f"*{kw}*" for kw in keywords_en])}
"""

conclusion_block = f"""# 4. KESIMPULAN (CONCLUSION)

{conclusion_id}
"""

# 1. Update markdown files
target_files = [
    r"D:\Ferman Ferdaus\client\karin\markdown\artikel_jurnal_polres_tubaba_lengkap.md",
    r"D:\Ferman Ferdaus\client\karin\artikel_jurnal_polres_tubaba_lengkap.md"
]

for fp in target_files:
    with open(fp, 'r', encoding='utf-8') as f:
        content = f.read()

    # Insert Abstract under title
    # Title ends around line 1: # PENGEMBANGAN SISTEM INFORMASI ... \n\n---\n\n
    if "## ABSTRACT" not in content:
        title_marker = "# PENGEMBANGAN SISTEM INFORMASI PENGAJUAN SURAT BERBASIS WEB PADA POLRES TULANG BAWANG BARAT\n\n---\n\n"
        if title_marker in content:
            content = content.replace(title_marker, title_marker + abstract_block + "\n---\n\n")
        else:
            print(f"Warning: Title marker not found in {fp}")

    # Insert Conclusion before DAFTAR PUSTAKA
    if "# 4. KESIMPULAN" not in content:
        ref_marker = "\n# DAFTAR PUSTAKA (REFERENCES)"
        if ref_marker in content:
            content = content.replace(ref_marker, "\n" + conclusion_block + "\n---\n" + ref_marker)
        else:
            print(f"Warning: Reference marker not found in {fp}")

    with open(fp, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"Updated article file: {fp}")

# 2. Create standalone markdown file
standalone_path = r"D:\Ferman Ferdaus\client\karin\markdown\abstrak_dan_kesimpulan_polres_tubaba.md"
standalone_content = f"""# ABSTRAK, KATA KUNCI, DAN KESIMPULAN
**PENGEMBANGAN SISTEM INFORMASI PENGAJUAN SURAT BERBASIS WEB PADA POLRES TULANG BAWANG BARAT**

---

## 1. ABSTRACT (ENGLISH)

{abstract_en}

**Keywords**: {", ".join([f"*{kw}*" for kw in keywords_en])}

---

## 2. KESIMPULAN (BAHASA INDONESIA)

# 4. KESIMPULAN

{conclusion_id}

---

## 3. CONCLUSION (ENGLISH TRANSLATION)

# 4. CONCLUSION

{conclusion_en}
"""

with open(standalone_path, 'w', encoding='utf-8') as f:
    f.write(standalone_content)

print(f"Created standalone file: {standalone_path}")
