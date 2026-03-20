import { NextRequest, NextResponse } from 'next/server';
import { editSectionAgent } from '@/lib/agents';

export async function POST(req: NextRequest) {
  try {
    const { sectionId, sectionTitle, currentContent, instruction } = await req.json();

    if (!sectionId || !currentContent || !instruction) {
      return NextResponse.json(
        { error: 'Section ID, current content, and instruction are required' },
        { status: 400 }
      );
    }

    const updatedContent = await editSectionAgent(sectionTitle, currentContent, instruction);

    return NextResponse.json({
      sectionId,
      updatedContent,
    });
  } catch (error) {
    console.error('Edit error:', error);
    return NextResponse.json(
      { error: 'Failed to edit section' },
      { status: 500 }
    );
  }
}
