import re
import sys
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

# Load Indonesian and English test cases
from check_15_cases import test_cases_15
from generate_english_table import test_cases_15_en, col_widths, headers_en

print("Imported test cases successfully.")
