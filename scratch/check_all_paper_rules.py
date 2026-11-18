import re
import sys

target_files = [
    r"D:\Ferman Ferdaus\client\karin\markdown\hasil_dan_pembahasan_polres_tubaba.md",
    r"D:\Ferman Ferdaus\client\karin\markdown\artikel_jurnal_polres_tubaba_lengkap.md",
    r"D:\Ferman Ferdaus\client\karin\artikel_jurnal_polres_tubaba_lengkap.md"
]

conjunctions = [
    'dan', 'namun', 'tetapi', 'selain itu', 'sedangkan', 'meskipun', 'walaupun',
    'sehingga', 'oleh karena itu', 'maka', 'bahkan', 'sebab', 'karena', 'lalu',
    'kemudian', 'sementara itu', 'adapun', 'padahal'
]

forbidden_words = ['sipesat', 'terbukti', 'audit log']

all_clean = True

for fp in target_files:
    print(f"\n==========================================")
    print(f"Checking: {fp}")
    with open(fp, 'r', encoding='utf-8') as f:
        text = f.read()

    # 1. Check forbidden words (ignore case, match whole word)
    for fw in forbidden_words:
        matches = re.findall(rf'\b{fw}\b', text, re.IGNORECASE)
        if matches:
            print(f"❌ Forbidden word '{fw}' found ({len(matches)}x): {matches}")
            all_clean = False
        else:
            print(f"✅ Forbidden word '{fw}': 0 occurrences")

    # 2. Check sentences
    # Split by lines, skip headings, tables, bibliography, images
    lines = text.split('\n')
    in_bib = False
    in_table = False
    sentence_count = 0
    multi_citation_count = 0

    for line_idx, line in enumerate(lines, 1):
        line_str = line.strip()
        if not line_str:
            continue
        if line_str.startswith('#') and 'daftar pustaka' in line_str.lower():
            in_bib = True
            continue
        if in_bib:
            continue
        if line_str.startswith('|'):
            # Table row - let's check sentences inside table cells
            cells = [c.strip() for c in line_str.split('|')[1:-1]]
            for cell in cells:
                if not cell or cell in [':---:', ':---', '---:', 'No', 'Status', 'Sesuai']:
                    continue
                sentences = re.split(r'(?<=[.!?])\s+', cell)
                for s in sentences:
                    s_clean = s.strip()
                    if not s_clean:
                        continue
                    first_word = s_clean.split()[0].lower().strip("*,._()\"'")
                    first_two = " ".join(s_clean.split()[:2]).lower().strip("*,._()\"'")
                    for c in conjunctions:
                        if first_word == c or first_two == c:
                            print(f"❌ Line {line_idx} table cell sentence starts with '{c}': {s_clean}")
                            all_clean = False
            continue
        if line_str.startswith('#') or line_str.startswith('!') or line_str.startswith('---'):
            continue
        if line_str.startswith('* Tahun') or line_str.startswith('* Penerbit') or line_str.startswith('* Tautan'):
            continue

        # Regular body paragraph
        sentences = re.split(r'(?<=[.!?])\s+', line_str)
        for s in sentences:
            s_clean = s.strip()
            if not s_clean:
                continue
            sentence_count += 1

            # Check sentence starters
            first_word = s_clean.split()[0].lower().strip("*,._()\"'")
            first_two = " ".join(s_clean.split()[:2]).lower().strip("*,._()\"'")
            for c in conjunctions:
                if first_word == c or first_two == c:
                    print(f"❌ Line {line_idx} sentence starts with '{c}': {s_clean}")
                    all_clean = False

            # Check citations count
            citations = re.findall(r'\[\d+\]', s_clean)
            if len(citations) > 1:
                print(f"❌ Line {line_idx} has multiple citations ({len(citations)}): {s_clean}")
                all_clean = False
                multi_citation_count += 1

    print(f"Checked {sentence_count} body sentences. Multi-citation count: {multi_citation_count}")

if all_clean:
    print("\n🎉 ALL CHECKS PASSED PERFECTLY ON ALL TARGET FILES!")
else:
    print("\n⚠️ SOME CHECKS FAILED, PLEASE REVIEW ABOVE.")
    sys.exit(1)
