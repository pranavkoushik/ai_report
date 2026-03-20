import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { problemStatement, sections } = await req.json();

    if (!sections || !Array.isArray(sections)) {
      return NextResponse.json({ error: 'Sections are required' }, { status: 400 });
    }

    // Return the data for client-side PDF generation
    return NextResponse.json({ problemStatement, sections });
  } catch (error) {
    console.error('PDF export error:', error);
    return NextResponse.json({ error: 'Failed to export PDF' }, { status: 500 });
  }
}
