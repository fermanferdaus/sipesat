import re
import sys
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

# 15 English Test Cases
test_cases_15_en = [
    (
        1,
        "New Applicant Account Registration",
        "Submitting a valid 16-digit National Identification Number (NIK), full name, email, phone number, and password",
        "The system validates the 16-digit NIK format, prevents registered account duplication, and encrypts the password",
        "The system successfully validates the 16-digit NIK format, rejects duplicate data, and stores the encrypted account",
        "Valid"
    ),
    (
        2,
        "User Authentication & Route Protection (RBAC)",
        "Submitting valid email and password credentials, and attempting unauthorized access to internal URL routes",
        "The system authenticates the user and restricts unauthorized internal route access via security middleware",
        "The system directs users to authorized interfaces and blocks unauthorized route access attempts",
        "Valid"
    ),
    (
        3,
        "Applicant Profile Completeness Verification",
        "Accessing the new application menu while demographic profile identification data remains incomplete",
        "The system intercepts application submission via profile.complete middleware and redirects to the profile form",
        "The system intercepts the submission and requires applicants to complete demographic data prior to applying",
        "Valid"
    ),
    (
        4,
        "Service Selection & Dynamic Form Rendering",
        "Selecting 1 of 5 police document services (SKCK, SKTLK, SIK, Drug Clearance, Traffic Escort)",
        "The system loads a specific form page with dynamic input fields tailored to the characteristics of the selected service",
        "The dynamic form successfully renders specific parameter fields according to the selected service type",
        "Valid"
    ),
    (
        5,
        "Valid Digital Requirement File Upload",
        "Uploading scanned prerequisite documents in PDF, JPG, or PNG format with file size ≤ 5 MB",
        "The system validates the file MIME type, encrypts randomized filenames, and stores files in an isolated directory",
        "Prerequisite files are successfully stored in an isolated storage directory with encrypted randomized identifiers",
        "Valid"
    ),
    (
        6,
        "Rejection of Invalid Prerequisite Files",
        "Uploading non-standard file formats (e.g., .exe, .sh) or files exceeding the 5 MB capacity limit",
        "The system rejects the file, cancels the upload process, and displays an appropriate error validation message",
        "The system displays an invalid file rejection alert and prevents storage execution on the server",
        "Valid"
    ),
    (
        7,
        "Automated Unique Registration Number Generation",
        "Submitting a fully completed application form accompanied by valid prerequisite scanned documents",
        "The system generates a unique registration code (SPS-YYYYMMDD-XXXX), assigns Pending status, and dispatches a notification",
        "A unique registration number is generated automatically, and the application is registered with initial Pending status",
        "Valid"
    ),
    (
        8,
        "Applicant Self-Cancellation of Application",
        "Clicking the cancel application button on a submission holding Pending status",
        "The system updates the application status to Cancelled and terminates the service counter verification workflow",
        "Application status is successfully updated to Cancelled, and the record is deactivated from the processing queue",
        "Valid"
    ),
    (
        9,
        "Digital Document Examination via Interactive Viewer",
        "Opening incoming queue application details and selecting applicant digital prerequisite documents",
        "The system displays complete previews of scanned prerequisite files via an embedded document viewer",
        "The document viewer successfully renders scanned files with high clarity without requiring manual file downloads",
        "Valid"
    ),
    (
        10,
        "Document Revision Note Issuance (Revision Cycle)",
        "Selecting the revision required action, entering correction instructions in the modal dialog, and submitting the decision",
        "The system updates status to Needs Correction, logs the transition history, and delivers revision notes to the applicant",
        "Application status changes to Needs Correction, and detailed revision instructions appear on the applicant dashboard",
        "Valid"
    ),
    (
        11,
        "Applicant Document Re-upload (Resubmission)",
        "Uploading revised prerequisite document scans per officer instructions and clicking the resubmit button",
        "Outdated files are replaced with new uploads, and application status automatically transitions back to Pending",
        "Revised files successfully overwrite previous documents, and application status re-activates as Pending in the queue",
        "Valid"
    ),
    (
        12,
        "Online Verification Approval & Physical Processing",
        "Selecting the approve verification action (Verified) after all digital documents are confirmed valid and complete",
        "Status updates to Verified, transitions to physical printing (Processing), and issues an issuance pickup slip",
        "Status successfully updates to Verified and advances to Processing, providing a downloadable registration proof slip",
        "Valid"
    ),
    (
        13,
        "Registration Code Barcode Scanning at Service Counter",
        "Scanning the barcode or QR code on the applicant physical registration receipt using the counter scanner device",
        "The system recognizes the registration number and automatically opens the applicant physical verification sheet",
        "The system immediately retrieves the application record upon scanning the registration code",
        "Valid"
    ),
    (
        14,
        "Physical Document Verification & Final Document Handover",
        "Matching original physical documents with archival records and clicking the confirm document handover button",
        "The system validates physical authenticity, concludes the service lifecycle, and updates final status to Picked Up",
        "The final status is successfully updated to Picked Up, and the service administrative transaction is concluded",
        "Valid"
    ),
    (
        15,
        "Service Report Recapitulation Export by Administrator",
        "Filtering date ranges, police document service categories, and processing statuses on the administrative report panel",
        "The system accurately calculates summary metrics and exports transaction data in structured tabular format",
        "The service recapitulation report is successfully downloaded with valid, structured transaction records",
        "Valid"
    )
]

# Check forbidden words
forbidden = ['sipesat', 'terbukti', 'audit log']
for no, scen, inp, exp, act, stat in test_cases_15_en:
    row_text = f"{scen} {inp} {exp} {act} {stat}"
    for f in forbidden:
        if re.search(rf'\b{f}\b', row_text, re.IGNORECASE):
            print(f"Forbidden word '{f}' in case {no}")
            sys.exit(1)

# English conjunctions at start of sentence
conjunctions_en = [
    'and', 'however', 'but', 'furthermore', 'in addition', 'moreover', 'although',
    'therefore', 'thus', 'hence', 'meanwhile', 'besides', 'so', 'because'
]

for no, scen, inp, exp, act, stat in test_cases_15_en:
    for field_val in [scen, inp, exp, act]:
        sentences = re.split(r'(?<=[.!?])\s+', field_val)
        for s in sentences:
            s_clean = s.strip()
            if not s_clean:
                continue
            w1 = s_clean.split()[0].lower().strip("*,._()\"'")
            w2 = " ".join(s_clean.split()[:2]).lower().strip("*,._()\"'")
            for c in conjunctions_en:
                if w1 == c or w2 == c:
                    print(f"Starts with conjunction '{c}' in case {no}: {s_clean}")
                    sys.exit(1)

print("All English test cases passed linguistic and constraint checks!")

# 1. Generate Word Document (tabel_pengujian_blackbox_english.docx)
doc = docx.Document()

# Page setup: A4, 1-inch margins
section = doc.sections[0]
section.page_width = Inches(8.26875)
section.page_height = Inches(11.69375)
section.top_margin = Inches(1.0)
section.bottom_margin = Inches(1.0)
section.left_margin = Inches(1.0)
section.right_margin = Inches(1.0)

# Lead paragraph (MUST BE ABOVE TABLE)
p_lead = doc.add_paragraph()
p_lead.paragraph_format.line_spacing = 1.15
p_lead.paragraph_format.space_after = Pt(8)
p_lead.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
r_lead = p_lead.add_run(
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
r_lead.font.name = "Times New Roman"
r_lead.font.size = Pt(10)

# Caption paragraph
p_cap = doc.add_paragraph()
p_cap.paragraph_format.space_before = Pt(6)
p_cap.paragraph_format.space_after = Pt(4)
p_cap.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
r_cap1 = p_cap.add_run("Table 1. ")
r_cap1.bold = True
r_cap1.font.name = "Times New Roman"
r_cap1.font.size = Pt(10)
r_cap2 = p_cap.add_run("System Functionality Testing Results Using the ")
r_cap2.font.name = "Times New Roman"
r_cap2.font.size = Pt(10)
r_cap3 = p_cap.add_run("Black-Box Testing")
r_cap3.italic = True
r_cap3.font.name = "Times New Roman"
r_cap3.font.size = Pt(10)
r_cap4 = p_cap.add_run(" Method")
r_cap4.font.name = "Times New Roman"
r_cap4.font.size = Pt(10)

headers_en = [
    "No",
    "Module / Test Scenario",
    "Input",
    "Expected Result",
    "Actual Result",
    "Status"
]
col_widths = [Inches(0.35), Inches(1.20), Inches(1.45), Inches(1.45), Inches(1.35), Inches(0.46)]

table = doc.add_table(rows=1 + len(test_cases_15_en), cols=6)
table.alignment = WD_TABLE_ALIGNMENT.CENTER
table.autofit = False

tblPr = table._tbl.tblPr
tblCellMar = parse_xml(r'''
    <w:tblCellMar %s>
        <w:top w:w="80" w:type="dxa"/>
        <w:left w:w="100" w:type="dxa"/>
        <w:bottom w:w="80" w:type="dxa"/>
        <w:right w:w="100" w:type="dxa"/>
    </w:tblCellMar>
''' % nsdecls('w'))
tblPr.append(tblCellMar)

# Header Row
hdr_row = table.rows[0]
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

# Data Rows
for r_idx, (no, scen, inp, exp, act, stat) in enumerate(test_cases_15_en, start=1):
    row = table.rows[r_idx]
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

def apply_cell_border(cell, top=None, bottom=None):
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = parse_xml(r'<w:tcBorders %s/>' % nsdecls('w'))
    tcBorders.append(parse_xml(r'<w:left %s w:val="nil"/>' % nsdecls('w')))
    tcBorders.append(parse_xml(r'<w:right %s w:val="nil"/>' % nsdecls('w')))

    if top:
        tcBorders.append(parse_xml(rf'<w:top %s w:val="{top.get("val","single")}" w:sz="{top.get("sz","4")}" w:space="0" w:color="{top.get("color","000000")}"/>' % nsdecls('w')))
    else:
        tcBorders.append(parse_xml(r'<w:top %s w:val="nil"/>' % nsdecls('w')))

    if bottom:
        tcBorders.append(parse_xml(rf'<w:bottom %s w:val="{bottom.get("val","single")}" w:sz="{bottom.get("sz","4")}" w:space="0" w:color="{bottom.get("color","000000")}"/>' % nsdecls('w')))
    else:
        tcBorders.append(parse_xml(r'<w:bottom %s w:val="nil"/>' % nsdecls('w')))

    tcPr.append(tcBorders)

border_thick = {"val": "single", "sz": "10", "color": "000000"}
border_med = {"val": "single", "sz": "6", "color": "000000"}
border_light = {"val": "single", "sz": "2", "color": "CCCCCC"}

for c in range(6):
    apply_cell_border(table.rows[0].cells[c], top=border_thick, bottom=border_med)
    for r in range(1, 15):
        apply_cell_border(table.rows[r].cells[c], top=None, bottom=border_light)
    apply_cell_border(table.rows[15].cells[c], top=None, bottom=border_thick)

docx_path_en = r"D:\Ferman Ferdaus\client\karin\tabel_pengujian_blackbox_english.docx"
doc.save(docx_path_en)
print(f"Successfully generated English Word table document: {docx_path_en}")

# 2. Generate English TSV file (tabel_pengujian_word_ready_english.txt)
tsv_lines_en = [
    "No\tModule / Test Scenario\tInput\tExpected Result\tActual Result\tStatus"
]
for no, scen, inp, exp, act, stat in test_cases_15_en:
    tsv_lines_en.append(f"{no}\t{scen}\t{inp}\t{exp}\t{act}\t{stat}")

txt_path_en = r"D:\Ferman Ferdaus\client\karin\tabel_pengujian_word_ready_english.txt"
with open(txt_path_en, 'w', encoding='utf-8') as f:
    f.write("\n".join(tsv_lines_en))
print(f"Successfully generated English TSV text: {txt_path_en}")

# 3. Insert into artikel_english.docx under Discussion (paragraph 111)
doc_main_en = docx.Document(r"D:\Ferman Ferdaus\client\karin\artikel_english.docx")

# Find Discussion index
disc_idx = -1
for i, p in enumerate(doc_main_en.paragraphs):
    if p.text.strip() == "Discussion":
        disc_idx = i
        break

if disc_idx != -1:
    print(f"Found 'Discussion' heading in artikel_english.docx at paragraph {disc_idx}")
    # Replace placeholder text at disc_idx + 1
    p_target = doc_main_en.paragraphs[disc_idx + 1]
    p_target.text = (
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
    p_target.paragraph_format.line_spacing = 1.0
    p_target.paragraph_format.space_after = Pt(6)
    p_target.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    for r in p_target.runs:
        r.font.name = "Times New Roman"
        r.font.size = Pt(10)

    # Insert caption paragraph after p_target
    p_tbl_cap = doc_main_en.add_paragraph()
    # Move p_tbl_cap right after p_target in XML
    p_target._p.addnext(p_tbl_cap._p)
    p_tbl_cap.paragraph_format.space_before = Pt(6)
    p_tbl_cap.paragraph_format.space_after = Pt(4)
    r1 = p_tbl_cap.add_run("Table 1. ")
    r1.bold = True
    r1.font.name = "Times New Roman"
    r1.font.size = Pt(10)
    r2 = p_tbl_cap.add_run("System Functionality Testing Results Using the ")
    r2.font.name = "Times New Roman"
    r2.font.size = Pt(10)
    r3 = p_tbl_cap.add_run("Black-Box Testing")
    r3.italic = True
    r3.font.name = "Times New Roman"
    r3.font.size = Pt(10)
    r4 = p_tbl_cap.add_run(" Method")
    r4.font.name = "Times New Roman"
    r4.font.size = Pt(10)

    # Insert table after p_tbl_cap in XML
    new_tbl = doc_main_en.add_table(rows=1 + len(test_cases_15_en), cols=6)
    p_tbl_cap._p.addnext(new_tbl._tbl)

    new_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    new_tbl.autofit = False

    tblPr_new = new_tbl._tbl.tblPr
    tblCellMar_new = parse_xml(r'''
        <w:tblCellMar %s>
            <w:top w:w="80" w:type="dxa"/>
            <w:left w:w="100" w:type="dxa"/>
            <w:bottom w:w="80" w:type="dxa"/>
            <w:right w:w="100" w:type="dxa"/>
        </w:tblCellMar>
    ''' % nsdecls('w'))
    tblPr_new.append(tblCellMar_new)

    # Format header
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

    # Format data rows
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

    for c in range(6):
        apply_cell_border(new_tbl.rows[0].cells[c], top=border_thick, bottom=border_med)
        for r in range(1, 15):
            apply_cell_border(new_tbl.rows[r].cells[c], top=None, bottom=border_light)
        apply_cell_border(new_tbl.rows[15].cells[c], top=None, bottom=border_thick)

    try:
        doc_main_en.save(r"D:\Ferman Ferdaus\client\karin\artikel_english_with_table.docx")
        print("Successfully saved backup: artikel_english_with_table.docx")
    except Exception as e:
        print(f"Could not save artikel_english_with_table.docx: {e}")

print("All English tasks completed successfully!")
