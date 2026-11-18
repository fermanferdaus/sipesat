import re
import sys

target_files = [
    r"D:\Ferman Ferdaus\client\karin\markdown\abstrak_dan_kesimpulan_polres_tubaba.md",
    r"D:\Ferman Ferdaus\client\karin\markdown\artikel_jurnal_polres_tubaba_lengkap.md",
    r"D:\Ferman Ferdaus\client\karin\artikel_jurnal_polres_tubaba_lengkap.md",
    r"D:\Ferman Ferdaus\client\karin\markdown\hasil_dan_pembahasan_polres_tubaba.md"
]

conjunctions_id = [
    'dan', 'namun', 'tetapi', 'selain itu', 'sedangkan', 'meskipun', 'walaupun',
    'sehingga', 'oleh karena itu', 'maka', 'bahkan', 'sebab', 'karena', 'lalu',
    'kemudian', 'sementara itu', 'adapun', 'padahal'
]

conjunctions_en = [
    'and', 'however', 'but', 'furthermore', 'in addition', 'moreover', 'although',
    'therefore', 'thus', 'hence', 'meanwhile', 'besides', 'so', 'because'
]

forbidden_words = ['sipesat', 'terbukti', 'audit log']

all_clean = True

for fp in target_files:
    print(f"\n==========================================")
    print(f"Checking: {fp}")
    with open(fp, 'r', encoding='utf-8') as f:
        text = f.read()

    # 1. Check forbidden words
    for fw in forbidden_words:
        matches = re.findall(rf'\b{fw}\b', text, re.IGNORECASE)
        if matches:
            print(f"❌ Forbidden word '{fw}' found ({len(matches)}x): {matches}")
            all_clean = False
        else:
            print(f"✅ Forbidden word '{fw}': 0 occurrences")

    # 2. Check sentences
    lines = text.split('\n')
    in_bib = False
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
        if line_str.startswith('|') or line_str.startswith('#') or line_str.startswith('!') or line_str.startswith('---'):
            continue
        if line_str.startswith('* Tahun') or line_str.startswith('* Penerbit') or line_str.startswith('* Tautan') or line_str.startswith('**Keywords'):
            continue

        sentences = re.split(r'(?<=[.!?])\s+', line_str)
        for s in sentences:
            s_clean = s.strip()
            if not s_clean:
                continue
            sentence_count += 1

            first_word = s_clean.split()[0].lower().strip("*,._()\"'")
            first_two = " ".join(s_clean.split()[:2]).lower().strip("*,._()\"'")

            for c in conjunctions_id:
                if first_word == c or first_two == c:
                    print(f"❌ Line {line_idx} ID sentence starts with '{c}': {s_clean}")
                    all_clean = False
            for c in conjunctions_en:
                if first_word == c or first_two == c:
                    print(f"❌ Line {line_idx} EN sentence starts with '{c}': {s_clean}")
                    all_clean = False

            citations = re.findall(r'\[\d+\]', s_clean)
            if len(citations) > 1:
                print(f"❌ Line {line_idx} has multiple citations ({len(citations)}): {s_clean}")
                all_clean = False
                multi_citation_count += 1

    print(f"Checked {sentence_count} body sentences. Multi-citation count: {multi_citation_count}")

if all_clean:
    print("\n🎉 ALL FILES PASSED 100% PERFECTLY!")
else:
    print("\n⚠️ SOME CHECKS FAILED!")
    sys.exit(1)
