import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  TableRow,
  TableCell,
  Table,
  WidthType,
  ShadingType,
} from 'docx';
import { ReportSection } from './types';

function parseMarkdownLine(line: string): TextRun[] {
  const runs: TextRun[] = [];
  // Handle bold text
  const boldRegex = /\*\*(.*?)\*\*/g;
  let lastIndex = 0;
  let match;

  const text = line.replace(/^[#]+\s*/, '').replace(/^\*\s*/, '').replace(/^-\s*/, '').replace(/^\d+\.\s*/, '');

  while ((match = boldRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push(new TextRun({ text: text.slice(lastIndex, match.index), size: 22 }));
    }
    runs.push(new TextRun({ text: match[1], bold: true, size: 22 }));
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    runs.push(new TextRun({ text: text.slice(lastIndex), size: 22 }));
  }

  if (runs.length === 0) {
    runs.push(new TextRun({ text: text || ' ', size: 22 }));
  }

  return runs;
}

function parseMarkdownToTable(lines: string[]): Table | null {
  // Find table start
  const tableLines = lines.filter(l => l.includes('|') && !l.match(/^\s*\|[-\s|]+\|\s*$/));
  if (tableLines.length < 2) return null;

  const parseRow = (line: string) =>
    line.split('|').filter(cell => cell.trim() !== '').map(cell => cell.trim());

  const headerCells = parseRow(tableLines[0]);
  const rows = tableLines.slice(1).map(parseRow);

  try {
    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: headerCells.map(
            (cell) =>
              new TableCell({
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: cell, bold: true, size: 20, color: 'FFFFFF' })],
                    alignment: AlignmentType.CENTER,
                  }),
                ],
                shading: { type: ShadingType.SOLID, color: '2563EB' },
              })
          ),
        }),
        ...rows.map(
          (row) =>
            new TableRow({
              children: row.map(
                (cell) =>
                  new TableCell({
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: cell, size: 20 })],
                      }),
                    ],
                  })
              ),
            })
        ),
      ],
    });
  } catch {
    return null;
  }
}

function markdownToParagraphs(markdown: string): (Paragraph | Table)[] {
  const elements: (Paragraph | Table)[] = [];
  const lines = markdown.split('\n');

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    // Skip empty lines
    if (!line) {
      i++;
      continue;
    }

    // Check for tables
    if (line.includes('|') && i + 1 < lines.length && lines[i + 1]?.includes('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i]?.includes('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const separatorFiltered = tableLines.filter(l => !l.match(/^\s*\|[-:\s|]+\|\s*$/));
      const table = parseMarkdownToTable(separatorFiltered);
      if (table) {
        elements.push(table);
        elements.push(new Paragraph({ children: [] }));
      }
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      elements.push(
        new Paragraph({
          text: line.replace(/^###\s*/, ''),
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 240, after: 120 },
        })
      );
    } else if (line.startsWith('## ')) {
      elements.push(
        new Paragraph({
          text: line.replace(/^##\s*/, ''),
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 120 },
        })
      );
    } else if (line.startsWith('# ')) {
      elements.push(
        new Paragraph({
          text: line.replace(/^#\s*/, ''),
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 360, after: 120 },
        })
      );
    }
    // Bullet points
    else if (line.startsWith('- ') || line.startsWith('* ')) {
      elements.push(
        new Paragraph({
          children: parseMarkdownLine(line),
          bullet: { level: 0 },
          spacing: { before: 60, after: 60 },
        })
      );
    }
    // Numbered list
    else if (/^\d+\.\s/.test(line)) {
      elements.push(
        new Paragraph({
          children: parseMarkdownLine(line),
          spacing: { before: 60, after: 60 },
          indent: { left: 360 },
        })
      );
    }
    // Regular text
    else {
      elements.push(
        new Paragraph({
          children: parseMarkdownLine(line),
          spacing: { before: 60, after: 60 },
        })
      );
    }

    i++;
  }

  return elements;
}

export async function generateDocx(problemStatement: string, sections: ReportSection[]): Promise<Buffer> {
  const children: (Paragraph | Table)[] = [];

  // Title
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'AI Planning Report',
          bold: true,
          size: 48,
          color: '1E40AF',
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    })
  );

  // Problem Statement
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'Problem Statement',
          bold: true,
          size: 28,
          color: '6B7280',
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `"${problemStatement}"`,
          italics: true,
          size: 24,
          color: '374151',
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  // Divider
  children.push(
    new Paragraph({
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 6, color: '2563EB' },
      },
      spacing: { after: 300 },
    })
  );

  // Sections
  for (const section of sections) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: section.title,
            bold: true,
            size: 32,
            color: '1E40AF',
          }),
        ],
        spacing: { before: 400, after: 200 },
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 2, color: 'DBEAFE' },
        },
      })
    );

    const contentElements = markdownToParagraphs(section.content);
    children.push(...contentElements);

    // Section spacing
    children.push(new Paragraph({ children: [], spacing: { after: 200 } }));
  }

  // Footer
  children.push(
    new Paragraph({
      border: {
        top: { style: BorderStyle.SINGLE, size: 4, color: '2563EB' },
      },
      spacing: { before: 400 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Generated by AI Planning Agent | ${new Date().toLocaleDateString()}`,
          size: 18,
          color: '9CA3AF',
          italics: true,
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { before: 100 },
    })
  );

  const doc = new Document({
    sections: [
      {
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return buffer as Buffer;
}
