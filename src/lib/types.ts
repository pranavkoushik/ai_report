export interface ReportSection {
  id: string;
  title: string;
  content: string;
  type: 'problem_breakdown' | 'stakeholders' | 'solution_approach' | 'action_plan';
}

export interface AgentStep {
  agent: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  description: string;
  result?: string;
}

export interface Report {
  id: string;
  problemStatement: string;
  sections: ReportSection[];
  agentSteps: AgentStep[];
  createdAt: string;
}

export interface EditRequest {
  sectionId: string;
  instruction: string;
  currentContent: string;
  sectionTitle: string;
}

export interface GenerateRequest {
  problemStatement: string;
}
