"""Build a public, source-bounded research/experience resume; never read private application data.

Source record (already public before this draft):
- src/atlas/data.ts `career`: employers, broad roles, dates, degrees and fund leadership.
- src/projectSelection.ts: public email and LinkedIn destinations.
- public/assets/no-gold-summary.csv + portfolio-provenance.json: historical customization.
- src/housingForestProject.ts: matched 61-observation forecast comparison and timing boundary.
- src/content.ts / public research pages: Pure News frozen source-linked workflow.

This asset contains public portfolio facts only; it is not an application-specific resume.
Run with Python + ReportLab. The script is not a runtime/site build dependency.
"""
from pathlib import Path
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "public/assets/josh-gutierrez-public-resume.pdf"
font_pairs = [
    (Path("C:/Windows/Fonts/segoeui.ttf"), Path("C:/Windows/Fonts/segoeuib.ttf")),
    (Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"), Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")),
]
font_pair = next((pair for pair in font_pairs if all(path.exists() for path in pair)), None)
if font_pair:
    pdfmetrics.registerFont(TTFont("PublicResume", str(font_pair[0])))
    pdfmetrics.registerFont(TTFont("PublicResumeBold", str(font_pair[1])))
else:
    pdfmetrics.registerFont(pdfmetrics.Font("PublicResume", "Helvetica", "WinAnsiEncoding"))
    pdfmetrics.registerFont(pdfmetrics.Font("PublicResumeBold", "Helvetica-Bold", "WinAnsiEncoding"))
pdfmetrics.registerFontFamily("PublicResume", normal="PublicResume", bold="PublicResumeBold", italic="PublicResume", boldItalic="PublicResumeBold")
NAVY = colors.HexColor("#263348")
BLUE = colors.HexColor("#254da4")
MUTED = colors.HexColor("#52627b")
styles = {
    "name": ParagraphStyle("name", fontName="PublicResumeBold", fontSize=24, leading=28, textColor=NAVY, spaceAfter=5),
    "sub": ParagraphStyle("sub", fontName="PublicResume", fontSize=10, leading=15, textColor=NAVY, spaceAfter=6),
    "contact": ParagraphStyle("contact", fontName="PublicResume", fontSize=8.3, leading=13, textColor=BLUE, spaceAfter=13),
    "section": ParagraphStyle("section", fontName="PublicResumeBold", fontSize=10.1, leading=14, textColor=BLUE, spaceBefore=11, spaceAfter=6),
    "role": ParagraphStyle("role", fontName="PublicResumeBold", fontSize=9.8, leading=13.8, textColor=NAVY, spaceAfter=3),
    "body": ParagraphStyle("body", fontName="PublicResume", fontSize=9.5, leading=13.5, textColor=NAVY, spaceAfter=7),
    "fine": ParagraphStyle("fine", fontName="PublicResume", fontSize=7.6, leading=10.6, textColor=MUTED, spaceAfter=4),
}

def p(text, kind="body"):
    return Paragraph(text, styles[kind])

def entry(title, text):
    return KeepTogether([p(title,"role"),p(text)])

story = [
    p("JOSH GUTIERREZ", "name"),
    p("Investment research · Portfolio analytics · Quantitative finance", "sub"),
    p('<link href="https://joshgutierrez56.github.io/" color="#254da4">joshgutierrez56.github.io</link>  ·  <link href="mailto:gutierrez.jos@northeastern.edu" color="#254da4">gutierrez.jos@northeastern.edu</link>  ·  <link href="https://www.linkedin.com/in/josh-gutierrez-mba-msf-55375a142/" color="#254da4">LinkedIn</link>',"contact"),
    p("Institutional portfolio-analytics and fixed-income context, with independent research on implementation trade-offs, forecast baselines and source-linked evidence."),
    p("PROFESSIONAL EXPERIENCE", "section"),
    entry("AEW Capital Management · Associate · Aug 2024–Sep 2026", "Institutional portfolio analytics and real-estate context."),
    entry("Wellington Management / Loomis Sayles · Fixed-income associate roles", "Fixed-income communication and investment reasoning. Wellington: Feb 2022–Jun 2023. Loomis Sayles: Nov 2023–Aug 2024."),
    entry("Prime Buchholz · Performance Analyst · Aug 2019–Feb 2022", "Performance analysis, portfolio outcomes and their interpretation."),
    p("EDUCATION & STUDENT-FUND LEADERSHIP", "section"),
    entry("Northeastern University · MBA + MS in Finance · Awarded Aug 2026", "Graduate study in Investments and Mutual Fund Management. Head of Equity Research, 360 Huntington Fund, through May 2026."),
    entry("Hamilton College · BA in Economics · May 2019", "Economic foundations for evaluating markets, incentives and investment assumptions."),
    p("SELECTED INDEPENDENT & STUDENT RESEARCH", "section"),
    entry('<link href="https://joshgutierrez56.github.io/research/customization/" color="#254da4">Portfolio customization — implementation cost versus active risk</link>', "In the historical no-gold account, lower turnover saved about $110 in modeled annual cost per constant $1m and added about 27bp of gross tracking error versus minimum risk. Retrospective 2014–2025 study; assumed costs, not live execution or return improvement."),
    entry('<link href="https://joshgutierrez56.github.io/research/pure-news/" color="#254da4">Pure News — traceable disclosure-change research</link>', "Source-linked workflow with 995 changes in the frozen filing study. Prototype; source traceability does not establish analyst usefulness, time savings or investment value."),
    entry('<link href="https://joshgutierrez56.github.io/research/housing-forest/" color="#254da4">Housing forecasts — challenge complexity with a baseline</link>', "On the same 61 historical observations, persistence RMSE was 2.782 versus 5.579 index points for the random forest. Current-vintage evaluation; release timing and revisions are not controlled. Not real-time forecast performance."),
    Spacer(1,4),
    p("Research is independent/student work, not employer deliverables or endorsements. Research questions, interpretation and project development are directed by Josh; implementation uses AI assistance.","fine"),
    p("Public research & experience résumé · December 2026. Facts and research scope follow the linked public portfolio. No live trading-performance claim.","fine"),
]

doc = SimpleDocTemplate(str(DEST), pagesize=(612,792), leftMargin=42, rightMargin=42, topMargin=35, bottomMargin=29, title="Josh Gutierrez — Public research & experience résumé", author="Josh Gutierrez")
doc.build(story)
print(DEST)
