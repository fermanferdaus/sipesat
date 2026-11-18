import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

from check_15_cases import test_cases_15
from generate_english_table import test_cases_15_en, col_widths, headers_en

# Function to apply academic borders
def apply_academic_borders(table, total_rows):
    border_thick = {"val": "single", "sz": "10", "color": "000000"}
    border_med = {"val": "single", "sz": "6", "color": "000000"}
    border_light = {"val": "single", "sz": "2", "color": "CCCCCC"}

    for c in range(6):
        # Header top & bottom
        tcPr = table.rows[0].cells[c]._tc.get_or_add_tcPr()
        tcBorders = parse_xml(r'<w:tcBorders %s/>' % nsdecls('w'))
        tcBorders.append(parse_xml(r'<w:left %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:right %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:top %s w:val="single" w:sz="10" w:space="0" w:color="000000"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:bottom %s w:val="single" w:sz="6" w:space="0" w:color="000000"/>' % nsdecls('w')))
        tcPr.append(tcBorders)

        # Inner rows
        for r in range(1, total_rows - 1):
            tcPr = table.rows[r].cells[c]._tc.get_or_add_tcPr()
            tcBorders = parse_xml(r'<w:tcBorders %s/>' % nsdecls('w'))
            tcBorders.append(parse_xml(r'<w:left %s w:val="nil"/>' % nsdecls('w')))
            tcBorders.append(parse_xml(r'<w:right %s w:val="nil"/>' % nsdecls('w')))
            tcBorders.append(parse_xml(r'<w:top %s w:val="nil"/>' % nsdecls('w')))
            tcBorders.append(parse_xml(r'<w:bottom %s w:val="single" w:sz="2" w:space="0" w:color="CCCCCC"/>' % nsdecls('w')))
            tcPr.append(tcBorders)

        # Bottom row
        tcPr = table.rows[total_rows - 1].cells[c]._tc.get_or_add_tcPr()
        tcBorders = parse_xml(r'<w:tcBorders %s/>' % nsdecls('w'))
        tcBorders.append(parse_xml(r'<w:left %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:right %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:top %s w:val="nil"/>' % nsdecls('w')))
        tcBorders.append(parse_xml(r'<w:bottom %s w:val="single" w:sz="10" w:space="0" w:color="000000"/>' % nsdecls('w')))
        tcPr.append(tcBorders)

# Build artikel_english_with_table.docx
doc_en = docx.Document(r"D:\Ferman Ferdaus\client\karin\artikel_english.docx")

# Find 'Discussion'
disc_idx = -1
for i, p in enumerate(doc_en.paragraphs):
    if p.text.strip() == "Discussion":
        disc_idx = i
        break

print(f"Discussion index in artikel_english.docx: {disc_idx}")

# Narrative 1: Lead to table
narrative_1_en = (
    "System functionality testing was comprehensively conducted using the Black-Box Testing method "
    "with the equivalence partitioning technique to ensure that every essential feature operates in accordance with "
    "the specified requirements [20]. The application of equivalence partitioning evaluates valid and invalid input class "
    "partitions to guarantee form data integrity prior to database execution [21]. The evaluation focuses on fifteen crucial "
    "scenarios representing critical milestones across the service delivery lifecycle, encompassing identity registration, "
    "role-based access control, applicant profile completeness verification, multi-service dynamic forms, prerequisite file upload "
    "validation, the document revision cycle, online verification approval, counter barcode scanning, and administrative reporting. "
    "All testing scenarios demonstrated complete alignment between expected results and actual test outcomes without logical flaws "
    "or interface execution failures. The comprehensive test scenarios, input values, expected outputs, actual outputs, and execution "
    "statuses are presented in Table 1."
)

# Narrative 2: Discussion of operational impact
narrative_2_en = (
    "The implementation of this web-based document submission information system has brought significant transformation to the administrative governance "
    "of public services at the West Tulang Bawang Resort Police. The geographical characteristics of West Tulang Bawang Regency, spanning nine sub-districts "
    "across extensive rural distances, previously incurred high transportation costs and severe time inefficiencies for applicants. The absence of preliminary document "
    "verification frequently forced citizens to return home without service due to missing administrative prerequisites. Empirical evaluations of police public services "
    "emphasize the need for clear status notification workflows to eliminate applicant uncertainty during administrative processing [23]. This hybrid operational model "
    "preserves the evidential legal force of physical documentation through counter verification of original credentials during final document collection, aligning with "
    "prudential administrative principles in law enforcement governance [1]. Furthermore, integrating five multi-unit administrative products into a single centralized digital "
    "platform expands operational capabilities far beyond previous single-unit applications [8], bridging the regional e-government divide for grassroots resort-level "
    "communities [10]. Component-based architectural responsiveness and isolated prerequisite file storage uphold data confidentiality and sub-second processing responsiveness, "
    "demonstrating that modernizing resort-level police bureaucracy substantially improves accountability, transparency, and public service operational efficiency [18]."
)

# In doc_en, replace placeholder paragraph at disc_idx + 1
p_curr = doc_en.paragraphs[disc_idx + 1]
p_curr.text = narrative_1_en
p_curr.style = 'PARAGRAF-BUFNETS'
p_curr.paragraph_format.line_spacing = 1.0
p_curr.paragraph_format.space_after = Pt(6)
p_curr.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
for r in p_curr.runs:
    r.font.name = "Times New Roman"
    r.font.size = Pt(10)

# Add Table Caption after p_curr
p_cap = doc_en.add_paragraph()
p_curr._p.addnext(p_cap._p)
p_cap.style = 'table and figure title-BUFNETS'
p_cap.paragraph_format.space_before = Pt(6)
p_cap.paragraph_format.space_after = Pt(4)
r1 = p_cap.add_run("Table 1. ")
r1.bold = True
r1.font.name = "Times New Roman"
r1.font.size = Pt(10)
r2 = p_cap.add_run("System Functionality Testing Results Using the ")
r2.font.name = "Times New Roman"
r2.font.size = Pt(10)
r3 = p_cap.add_run("Black-Box Testing")
r3.italic = True
r3.font.name = "Times New Roman"
r3.font.size = Pt(10)
r4 = p_cap.add_run(" Method")
r4.font.name = "Times New Roman"
r4.font.size = Pt(10)

# Add Table after p_cap
new_tbl = doc_en.add_table(rows=1 + len(test_cases_15_en), cols=6)
p_cap._p.addnext(new_tbl._tbl)

new_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
new_tbl.autofit = False

tblPr = new_tbl._tbl.tblPr
tblCellMar = parse_xml(r'''
    <w:tblCellMar %s>
        <w:top w:w="80" w:type="dxa"/>
        <w:left w:w="100" w:type="dxa"/>
        <w:bottom w:w="80" w:type="dxa"/>
        <w:right w:w="100" w:type="dxa"/>
    </w:tblCellMar>
''' % nsdecls('w'))
tblPr.append(tblCellMar)

hdr_row = new_tbl.rows[0]
trPr = hdr_row._tr.get_or_add_trPr()
trPr.append(parse_xml(r'<w:tblHeader %s/>' % nsdecls('w')))
trPr.append(parse_xml(r'<w:cantSplit %s/>' % nsdecls('w')))

for i, title in enumerate(headers_en):
    cell = hdr_row.cells[i]
    cell.width = col_widths[i]
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

    shading = parse_xml(r'<w:shd %s w:fill="F2F4F7"/>' % nsdecls('w'))
    cell._tc.get_or_add_tcPr().append(shading)

    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.05
    run = p.add_run(title)
    run.bold = True
    run.font.name = "Times New Roman"
    run.font.size = Pt(8.5)

for r_idx, (no, scen, inp, exp, act, stat) in enumerate(test_cases_15_en, start=1):
    row = new_tbl.rows[r_idx]
    trPr = row._tr.get_or_add_trPr()
    trPr.append(parse_xml(r'<w:cantSplit %s/>' % nsdecls('w')))

    data = [str(no), scen, inp, exp, act, stat]
    for c_idx, val in enumerate(data):
        cell = row.cells[c_idx]
        cell.width = col_widths[c_idx]
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

        p = cell.paragraphs[0]
        p.paragraph_format.space_before = Pt(3)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.line_spacing = 1.05

        if c_idx in [0, 5]:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        else:
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT

        run = p.add_run(val)
        run.font.name = "Times New Roman"
        run.font.size = Pt(8.5)

        if c_idx == 5:
            run.bold = True
            run.font.color.rgb = RGBColor(16, 128, 48)

apply_academic_borders(new_tbl, 16)

# Add Narrative 2 after the table
p_post = doc_en.add_paragraph()
new_tbl._tbl.addnext(p_post._p)
p_post.style = 'PARAGRAF-BUFNETS'
p_post.paragraph_format.line_spacing = 1.0
p_post.paragraph_format.space_before = Pt(6)
p_post.paragraph_format.space_after = Pt(6)
p_post.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
r_post = p_post.add_run(narrative_2_en)
r_post.font.name = "Times New Roman"
r_post.font.size = Pt(10)

doc_en.save(r"D:\Ferman Ferdaus\client\karin\artikel_english_with_table.docx")
print("Saved artikel_english_with_table.docx successfully!")
