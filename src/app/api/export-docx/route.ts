import { NextRequest, NextResponse } from 'next/server';
import { generateDocx } from '@/lib/export-docx';

export async function POST(req: NextRequest) {
  try {
    const { problemStatement, sections } = await req.json();

    if (!sections || !Array.isArray(sections)) {
      return NextResponse.json({ error: 'Sections are required' }, { status: 400 });
    }

    const buffer = await generateDocx(problemStatement, sections);
    const uint8 = new Uint8Array(buffer);

    return new NextResponse(uint8, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': 'attachment; filename="AI_Planning_Report.docx"',
      },
    });
  } catch (error) {
    console.error('DOCX export error:', error);
    return NextResponse.json({ error: 'Failed to generate DOCX' }, { status: 500 });
  }
}
