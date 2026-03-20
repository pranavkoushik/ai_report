import { callAI } from './ai-client';
import { ReportSection } from './types';

// Agent 1: Planner Agent - breaks problem into components
export async function plannerAgent(problemStatement: string): Promise<{
  components: string[];
  scope: string;
  objectives: string[];
}> {
  const systemPrompt = `You are a Planner Agent. Your job is to analyze a problem statement and break it down into its core components.

You MUST respond with ONLY valid JSON in this exact format:
{
  "components": ["component1", "component2", ...],
  "scope": "A brief description of the overall scope",
  "objectives": ["objective1", "objective2", ...]
}

Break the problem into 4-6 key components. Identify 3-5 clear objectives. Keep the scope description to 2-3 sentences.`;

  const result = await callAI(systemPrompt, `Analyze this problem and break it down:\n\n"${problemStatement}"`);

  try {
    const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      components: ['Core System Design', 'User Experience', 'Technical Architecture', 'Implementation Strategy'],
      scope: problemStatement,
      objectives: ['Deliver a working solution', 'Ensure scalability', 'Optimize user experience'],
    };
  }
}

// Agent 2: Insight Agent - enriches with reasoning and context
export async function insightAgent(
  problemStatement: string,
  plannerOutput: { components: string[]; scope: string; objectives: string[] }
): Promise<{
  stakeholders: string;
  problemBreakdown: string;
  insights: string[];
}> {
  const systemPrompt = `You are an Insight Agent. Given a problem and its component breakdown, you enrich the analysis with deeper reasoning, stakeholder analysis, and contextual insights.

You MUST respond with ONLY valid JSON in this exact format:
{
  "stakeholders": "A detailed markdown-formatted analysis of all stakeholders involved, their roles, needs, and how they interact with the system. Use bullet points and subheadings.",
  "problemBreakdown": "A detailed markdown-formatted breakdown of the problem, analyzing each component in depth. Include challenges, dependencies, and considerations for each. Use bullet points and subheadings.",
  "insights": ["insight1", "insight2", ...]
}

Be thorough and analytical. Each section should be multiple paragraphs with structured formatting.`;

  const result = await callAI(
    systemPrompt,
    `Problem: "${problemStatement}"

Components identified: ${JSON.stringify(plannerOutput.components)}
Scope: ${plannerOutput.scope}
Objectives: ${JSON.stringify(plannerOutput.objectives)}`
  );

  try {
    const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      stakeholders: 'Stakeholder analysis could not be generated. Please try again.',
      problemBreakdown: 'Problem breakdown could not be generated. Please try again.',
      insights: ['Analysis requires further processing'],
    };
  }
}

// Agent 3: Execution Agent - generates structured output
export async function executionAgent(
  problemStatement: string,
  plannerOutput: { components: string[]; scope: string; objectives: string[] },
  insightOutput: { stakeholders: string; problemBreakdown: string; insights: string[] }
): Promise<{
  solutionApproach: string;
  actionPlan: string;
}> {
  const systemPrompt = `You are an Execution Agent. Given a problem, its breakdown, and deep insights, you produce a concrete, actionable execution plan and solution approach.

You MUST respond with ONLY valid JSON in this exact format:
{
  "solutionApproach": "A detailed markdown-formatted solution approach covering architecture, technology choices, methodology, and implementation strategy. Use headings (###), bullet points, and numbered lists. Be specific and actionable. Include phases, milestones, and technical details.",
  "actionPlan": "A detailed markdown-formatted action plan with specific phases, timelines, tasks, owners, deliverables, and success metrics. Use tables where appropriate (markdown tables). Include at least 3-4 phases with specific tasks under each. Be concrete and executable."
}

Be very detailed and structured. Use markdown formatting extensively. Include tables, lists, and clear hierarchies.`;

  const result = await callAI(
    systemPrompt,
    `Problem: "${problemStatement}"

Components: ${JSON.stringify(plannerOutput.components)}
Scope: ${plannerOutput.scope}
Objectives: ${JSON.stringify(plannerOutput.objectives)}

Stakeholder Analysis: ${insightOutput.stakeholders}
Problem Breakdown: ${insightOutput.problemBreakdown}
Key Insights: ${JSON.stringify(insightOutput.insights)}`
  );

  try {
    const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      solutionApproach: 'Solution approach could not be generated. Please try again.',
      actionPlan: 'Action plan could not be generated. Please try again.',
    };
  }
}

// Orchestrator - runs all agents in sequence
export async function runAgentPipeline(
  problemStatement: string,
  onStepUpdate: (step: number, status: string, result?: string) => void
): Promise<ReportSection[]> {
  // Step 1: Planner Agent
  onStepUpdate(0, 'running');
  const plannerResult = await plannerAgent(problemStatement);
  onStepUpdate(0, 'completed', JSON.stringify(plannerResult));

  // Step 2: Insight Agent
  onStepUpdate(1, 'running');
  const insightResult = await insightAgent(problemStatement, plannerResult);
  onStepUpdate(1, 'completed', JSON.stringify(insightResult));

  // Step 3: Execution Agent
  onStepUpdate(2, 'running');
  const executionResult = await executionAgent(problemStatement, plannerResult, insightResult);
  onStepUpdate(2, 'completed', JSON.stringify(executionResult));

  // Build structured report sections
  const sections: ReportSection[] = [
    {
      id: 'problem_breakdown',
      title: 'Problem Breakdown',
      content: insightResult.problemBreakdown,
      type: 'problem_breakdown',
    },
    {
      id: 'stakeholders',
      title: 'Stakeholders',
      content: insightResult.stakeholders,
      type: 'stakeholders',
    },
    {
      id: 'solution_approach',
      title: 'Solution Approach',
      content: executionResult.solutionApproach,
      type: 'solution_approach',
    },
    {
      id: 'action_plan',
      title: 'Action Plan',
      content: executionResult.actionPlan,
      type: 'action_plan',
    },
  ];

  return sections;
}

// Edit Agent - re-processes a single section
export async function editSectionAgent(
  sectionTitle: string,
  currentContent: string,
  instruction: string
): Promise<string> {
  const systemPrompt = `You are an AI Editor Agent. You receive a section of a report and an editing instruction. Apply the instruction to rewrite or modify the content.

Rules:
- Only modify the content as instructed
- Keep the same general structure and markdown formatting
- Return ONLY the updated content (no JSON wrapping, no explanations)
- Maintain professional tone unless instructed otherwise
- Use markdown formatting (headings, bullet points, tables, etc.)`;

  const result = await callAI(
    systemPrompt,
    `Section Title: "${sectionTitle}"

Current Content:
${currentContent}

Instruction: ${instruction}`
  );

  return result;
}
