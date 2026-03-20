import { NextRequest, NextResponse } from 'next/server';
import { runAgentPipeline } from '@/lib/agents';
import { AgentStep, Report, ReportSection } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const { problemStatement } = await req.json();

    if (!problemStatement || typeof problemStatement !== 'string') {
      return NextResponse.json(
        { error: 'Problem statement is required' },
        { status: 400 }
      );
    }

    const agentSteps: AgentStep[] = [
      { agent: 'Planner Agent', status: 'pending', description: 'Breaking problem into components and objectives' },
      { agent: 'Insight Agent', status: 'pending', description: 'Enriching with stakeholder analysis and deep reasoning' },
      { agent: 'Execution Agent', status: 'pending', description: 'Generating solution approach and action plan' },
    ];

    const stepResults: string[] = [];

    const sections: ReportSection[] = await runAgentPipeline(
      problemStatement,
      (stepIndex: number, status: string, result?: string) => {
        agentSteps[stepIndex].status = status as AgentStep['status'];
        if (result) {
          agentSteps[stepIndex].result = result;
          stepResults[stepIndex] = result;
        }
      }
    );

    const report: Report = {
      id: Date.now().toString(),
      problemStatement,
      sections,
      agentSteps,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json(report);
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate report. Please check your API key and try again.' },
      { status: 500 }
    );
  }
}
