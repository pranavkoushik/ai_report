import jsPDF from 'jspdf';
import { ReportSection } from './types';

export function generatePDF(problemStatement: string, sections: ReportSection[]) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  const checkPage = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = 20;
    }
  };

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(30, 64, 175);
  doc.text('AI Planning Report', pageWidth / 2, y, { align: 'center' });
  y += 14;

  // Problem Statement subtitle
  doc.setFontSize(12);
  doc.setTextColor(107, 114, 128);
  doc.setFont('helvetica', 'normal');
  doc.text('Problem Statement', pageWidth / 2, y, { align: 'center' });
  y += 8;

  doc.setFontSize(11);
  doc.setTextColor(55, 65, 81);
  doc.setFont('helvetica', 'italic');
  const problemLines = doc.splitTextToSize(`"${problemStatement}"`, contentWidth - 20);
  doc.text(problemLines, pageWidth / 2, y, { align: 'center' });
  y += problemLines.length * 6 + 8;

  // Blue divider
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.8);
  doc.line(margin, y, pageWidth - margin, y);
  y += 12;

  // Sections
  for (const section of sections) {
    checkPage(30);

    // Section heading
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(30, 64, 175);
    doc.text(section.title, margin, y);
    y += 2;

    // Section underline
    doc.setDrawColor(219, 234, 254);
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;

    // Section content
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(55, 65, 81);

    const lines = section.content.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        y += 3;
        continue;
      }

      checkPage(8);

      // Handle markdown headings
      if (trimmed.startsWith('### ')) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(30, 64, 175);
        const heading = trimmed.replace(/^###\s*/, '');
        doc.text(heading, margin, y);
        y += 7;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(55, 65, 81);
      } else if (trimmed.startsWith('## ')) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(30, 64, 175);
        const heading = trimmed.replace(/^##\s*/, '');
        doc.text(heading, margin, y);
        y += 8;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(55, 65, 81);
      }
      // Bullet points
      else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const text = trimmed.replace(/^[-*]\s*/, '').replace(/\*\*/g, '');
        const wrapped = doc.splitTextToSize(text, contentWidth - 10);
        checkPage(wrapped.length * 5);
        doc.text('  \u2022  ', margin, y);
        doc.text(wrapped, margin + 8, y);
        y += wrapped.length * 5 + 2;
      }
      // Table rows (pipe-separated)
      else if (trimmed.includes('|') && !trimmed.match(/^[-|:\s]+$/)) {
        const cells = trimmed.split('|').filter(c => c.trim()).map(c => c.trim().replace(/\*\*/g, ''));
        if (cells.length > 0) {
          const cellWidth = contentWidth / cells.length;
          checkPage(8);

          // Detect header row (first table row after section heading)
          const isHeader = trimmed.includes('**') || (lines.indexOf(line) > 0 && lines[lines.indexOf(line) + 1]?.match(/^[-|:\s]+$/));

          if (isHeader) {
            doc.setFillColor(37, 99, 235);
            doc.rect(margin, y - 4, contentWidth, 7, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFont('helvetica', 'bold');
          }

          cells.forEach((cell, idx) => {
            const cellText = doc.splitTextToSize(cell, cellWidth - 4);
            doc.text(cellText, margin + idx * cellWidth + 2, y);
          });

          if (isHeader) {
            doc.setTextColor(55, 65, 81);
            doc.setFont('helvetica', 'normal');
          }
          y += 7;
        }
      }
      // Separator lines (skip)
      else if (trimmed.match(/^[-|:\s]+$/)) {
        continue;
      }
      // Regular text
      else {
        const cleanText = trimmed.replace(/\*\*/g, '');
        const wrapped = doc.splitTextToSize(cleanText, contentWidth);
        checkPage(wrapped.length * 5);
        doc.text(wrapped, margin, y);
        y += wrapped.length * 5 + 2;
      }
    }

    y += 10;
  }

  // Footer
  checkPage(15);
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(156, 163, 175);
  doc.text(
    `Generated by AI Planning Agent | ${new Date().toLocaleDateString()}`,
    pageWidth / 2,
    y,
    { align: 'center' }
  );

  doc.save('AI_Planning_Report.pdf');
}
