import os
import io
from pathlib import Path
from typing import Dict, Any, List
from datetime import datetime, timezone

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)

from app.core.config import settings

class SecurityReportPDFGenerator:
    """
    Generates professional, publication-quality executive cybersecurity reports in PDF format.
    Designed with a clean, modern aesthetic (ChatGPT/banking security style).
    """

    def generate_pdf(
        self,
        report_data: Dict[str, Any],
        output_filename: str
    ) -> str:
        reports_dir = Path(settings.STORAGE_DIR) / "reports"
        reports_dir.mkdir(parents=True, exist_ok=True)
        target_path = reports_dir / output_filename

        doc = SimpleDocTemplate(
            str(target_path),
            pagesize=letter,
            rightMargin=40,
            leftMargin=40,
            topMargin=40,
            bottomMargin=40
        )

        styles = getSampleStyleSheet()
        
        # Custom Typography Styles
        primary_color = colors.HexColor("#0F172A")    # Deep Slate
        accent_color = colors.HexColor("#0D9488")     # Sentinel Teal
        risk_critical = colors.HexColor("#DC2626")    # Red
        risk_high = colors.HexColor("#EA580C")        # Orange
        risk_guarded = colors.HexColor("#EAB308")     # Yellow
        risk_low = colors.HexColor("#16A34A")         # Green

        title_style = ParagraphStyle(
            "ReportTitle",
            parent=styles["Heading1"],
            fontSize=22,
            leading=26,
            textColor=primary_color,
            spaceAfter=6
        )

        subtitle_style = ParagraphStyle(
            "ReportSubtitle",
            parent=styles["Normal"],
            fontSize=10,
            leading=14,
            textColor=colors.HexColor("#64748B"),
            spaceAfter=15
        )

        h2_style = ParagraphStyle(
            "Heading2Custom",
            parent=styles["Heading2"],
            fontSize=13,
            leading=17,
            textColor=primary_color,
            spaceBefore=14,
            spaceAfter=6
        )

        body_style = ParagraphStyle(
            "BodyCustom",
            parent=styles["Normal"],
            fontSize=9.5,
            leading=14,
            textColor=colors.HexColor("#334155")
        )

        bold_label = ParagraphStyle(
            "BoldLabel",
            parent=styles["Normal"],
            fontSize=9,
            leading=12,
            fontName="Helvetica-Bold",
            textColor=primary_color
        )

        elements = []

        # 1. Header Banner
        elements.append(Paragraph("SENTINEL MOBILE", ParagraphStyle("Brand", fontSize=12, fontName="Helvetica-Bold", textColor=accent_color)))
        elements.append(Paragraph("Mobile Application Security Assessment Report", title_style))
        elements.append(Paragraph(f"Generated on {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')} • Audit Engine v{settings.VERSION}", subtitle_style))
        elements.append(HRFlowable(width="100%", thickness=1.5, color=accent_color, spaceBefore=0, spaceAfter=15))

        # 2. Application Metadata Card
        app_info = report_data.get("app_asset", {})
        risk_info = report_data.get("risk_assessment", {})
        
        meta_data = [
            [
                Paragraph("<b>Application:</b>", bold_label),
                Paragraph(str(app_info.get("app_name", "Unknown")), body_style),
                Paragraph("<b>Overall Risk Score:</b>", bold_label),
                Paragraph(f"<b>{risk_info.get('overall_score', 0.0)} / 100 ({risk_info.get('risk_level', 'Low')})</b>", body_style)
            ],
            [
                Paragraph("<b>Package / Bundle:</b>", bold_label),
                Paragraph(str(app_info.get("package_name", "N/A")), body_style),
                Paragraph("<b>Security Verdict:</b>", bold_label),
                Paragraph(f"<b>{risk_info.get('verdict', 'INCONCLUSIVE')}</b>", body_style)
            ],
            [
                Paragraph("<b>SHA-256 Checksum:</b>", bold_label),
                Paragraph(f"<font size=7>{app_info.get('sha256', 'N/A')}</font>", body_style),
                Paragraph("<b>Evidence Confidence:</b>", bold_label),
                Paragraph(str(report_data.get("evidence_confidence", "High")), body_style)
            ]
        ]

        meta_table = Table(meta_data, colWidths=[110, 180, 110, 132])
        meta_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
            ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
            ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        elements.append(meta_table)
        elements.append(Spacer(1, 15))

        # 3. Executive Summary
        elements.append(Paragraph("Executive Summary", h2_style))
        exec_summary = report_data.get("executive_summary", "No summary provided.")
        elements.append(Paragraph(exec_summary, body_style))
        elements.append(Spacer(1, 15))

        # 4. Multi-Dimensional Risk Breakdown Table
        elements.append(Paragraph("Risk Dimension Assessment", h2_style))
        dim_scores = risk_info.get("dimension_scores", {})
        
        dim_data = [
            [
                Paragraph("<b>Risk Dimension</b>", bold_label),
                Paragraph("<b>Weight</b>", bold_label),
                Paragraph("<b>Score (0-100)</b>", bold_label),
                Paragraph("<b>Weighted Score</b>", bold_label)
            ],
            [
                Paragraph("Static Analysis & Code Integrity", body_style),
                Paragraph("20%", body_style),
                Paragraph(str(dim_scores.get("static_analysis", {}).get("score", 0.0)), body_style),
                Paragraph(str(dim_scores.get("static_analysis", {}).get("weighted", 0.0)), body_style)
            ],
            [
                Paragraph("Runtime Behaviour & Sandbox", body_style),
                Paragraph("25%", body_style),
                Paragraph(str(dim_scores.get("runtime_behavior", {}).get("score", 0.0)), body_style),
                Paragraph(str(dim_scores.get("runtime_behavior", {}).get("weighted", 0.0)), body_style)
            ],
            [
                Paragraph("Network Intelligence & Endpoints", body_style),
                Paragraph("20%", body_style),
                Paragraph(str(dim_scores.get("network_intelligence", {}).get("score", 0.0)), body_style),
                Paragraph(str(dim_scores.get("network_intelligence", {}).get("weighted", 0.0)), body_style)
            ],
            [
                Paragraph("Data Exposure & Permissions", body_style),
                Paragraph("25%", body_style),
                Paragraph(str(dim_scores.get("data_exposure", {}).get("score", 0.0)), body_style),
                Paragraph(str(dim_scores.get("data_exposure", {}).get("weighted", 0.0)), body_style)
            ],
            [
                Paragraph("Reputation & Certificate Authenticity", body_style),
                Paragraph("10%", body_style),
                Paragraph(str(dim_scores.get("reputation", {}).get("score", 0.0)), body_style),
                Paragraph(str(dim_scores.get("reputation", {}).get("weighted", 0.0)), body_style)
            ]
        ]

        dim_table = Table(dim_data, colWidths=[232, 100, 100, 100])
        dim_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#F1F5F9")),
            ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
            ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        elements.append(dim_table)
        elements.append(Spacer(1, 15))

        # 5. Confirmed Security Findings
        findings = report_data.get("findings", [])
        elements.append(Paragraph(f"Security Findings ({len(findings)} Identified)", h2_style))

        if not findings:
            elements.append(Paragraph("No confirmed suspicious findings or malware signatures identified.", body_style))
        else:
            findings_data = [
                [
                    Paragraph("<b>Rule ID</b>", bold_label),
                    Paragraph("<b>Title & Category</b>", bold_label),
                    Paragraph("<b>Severity</b>", bold_label),
                    Paragraph("<b>Confidence</b>", bold_label)
                ]
            ]
            for f in findings[:10]:
                severity = f.get("severity", "medium").upper()
                sev_color = risk_critical if severity == "CRITICAL" else (risk_high if severity == "HIGH" else colors.HexColor("#475569"))
                findings_data.append([
                    Paragraph(f.get("rule_id", "RULE"), body_style),
                    Paragraph(f"<b>{f.get('title', '')}</b><br/><font color='#64748B'>{f.get('category', '')}</font>", body_style),
                    Paragraph(f"<font color='{sev_color.hexval()}'><b>{severity}</b></font>", body_style),
                    Paragraph(f.get("confidence", "confirmed").capitalize(), body_style)
                ])

            f_table = Table(findings_data, colWidths=[100, 252, 90, 90])
            f_table.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#F1F5F9")),
                ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]))
            elements.append(f_table)

        elements.append(Spacer(1, 15))

        # 6. Recommendations Roadmap
        recs = report_data.get("recommendations", [])
        if recs:
            elements.append(Paragraph("Remediation Guidance & Roadmap", h2_style))
            for i, r in enumerate(recs, 1):
                elements.append(Paragraph(f"<b>{i}.</b> {r}", body_style))
                elements.append(Spacer(1, 3))
            elements.append(Spacer(1, 10))

        # 7. Testing Limitations & Evidence Notice
        elements.append(Paragraph("Testing Limitations & Governance", h2_style))
        limitations = (
            "Static and dynamic analyses are performed in isolated sandboxes. Analysis does not claim unmonitored "
            "HTTPS decryption or inspection of private storage outside consent boundaries. "
            "Evidence confidence is mathematically derived from direct bytecode, certificate, and network observations."
        )
        elements.append(Paragraph(limitations, ParagraphStyle("Lim", parent=body_style, fontSize=8, textColor=colors.HexColor("#64748B"))))

        # Build Document
        doc.build(elements)
        return str(target_path)

pdf_generator = SecurityReportPDFGenerator()
