'use client';

import { useState } from 'react';
import { Report, AgentStep } from '@/lib/types';
import InputForm from '@/components/InputForm';
import AgentSteps from '@/components/AgentSteps';
import ReportSectionComponent from '@/components/ReportSection';
import ExportButtons from '@/components/ExportButtons';
import { Brain } from 'lucide-react';

export default function Home() {
  const [report, setReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [agentSteps, setAgentSteps] = useState<AgentStep[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (problemStatement: string) => {
    setIsLoading(true);
    setError(null);
    setReport(null);

    const steps: AgentStep[] = [
      { agent: 'Planner Agent', status: 'pending', description: 'Breaking problem into components and objectives' },
      { agent: 'Insight Agent', status: 'pending', description: 'Enriching with stakeholder analysis and deep reasoning' },
      { agent: 'Execution Agent', status: 'pending', description: 'Generating solution approach and action plan' },
    ];
    setAgentSteps([...steps]);

    // Simulate step progression for better UX
    const stepTimers: ReturnType<typeof setTimeout>[] = [];
    stepTimers.push(
      setTimeout(() => {
        steps[0].status = 'running';
        setAgentSteps([...steps]);
      }, 500)
    );
    stepTimers.push(
      setTimeout(() => {
        steps[0].status = 'completed';
        steps[1].status = 'running';
        setAgentSteps([...steps]);
      }, 8000)
    );
    stepTimers.push(
      setTimeout(() => {
        steps[1].status = 'completed';
        steps[2].status = 'running';
        setAgentSteps([...steps]);
      }, 16000)
    );

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemStatement }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to generate report');
      }

      const data: Report = await response.json();

      stepTimers.forEach(clearTimeout);
      steps.forEach((s) => (s.status = 'completed'));
      setAgentSteps([...steps]);

      setReport(data);
    } catch (err) {
      stepTimers.forEach(clearTimeout);
      steps.forEach((s) => {
        if (s.status !== 'completed') s.status = 'error';
      });
      setAgentSteps([...steps]);
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSectionUpdate = (sectionId: string, newContent: string) => {
    if (!report) return;
    setReport({
      ...report,
      sections: report.sections.map((s) =>
        s.id === sectionId ? { ...s, content: newContent } : s
      ),
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center shadow-md shadow-blue-200">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">AI Planning Agent</h1>
              <p className="text-xs text-gray-500">Multi-agent execution planning</p>
            </div>
          </div>
          {report && (
            <ExportButtons
              problemStatement={report.problemStatement}
              sections={report.sections}
            />
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        <InputForm onSubmit={handleGenerate} isLoading={isLoading} />

        {agentSteps.length > 0 && <AgentSteps steps={agentSteps} />}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8">
            <p className="text-red-700 text-sm font-medium">{error}</p>
            <p className="text-red-500 text-xs mt-1">
              Make sure your OPENAI_API_KEY environment variable is set correctly.
            </p>
          </div>
        )}

        {report && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Execution Plan</h2>
              <p className="text-sm text-gray-500 mt-1">
                Click &ldquo;AI Edit&rdquo; on any section to modify it with AI assistance
              </p>
            </div>

            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white shadow-lg shadow-blue-200">
              <p className="text-sm font-medium text-blue-200 uppercase tracking-wider mb-2">
                Problem Statement
              </p>
              <p className="text-lg font-medium">&ldquo;{report.problemStatement}&rdquo;</p>
            </div>

            {report.sections.map((section) => (
              <ReportSectionComponent
                key={section.id}
                section={section}
                onUpdate={handleSectionUpdate}
              />
            ))}

            <div className="flex justify-center pt-4 pb-8">
              <ExportButtons
                problemStatement={report.problemStatement}
                sections={report.sections}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-gray-200 bg-white/50 mt-auto">
        <div className="max-w-5xl mx-auto px-6 py-4 text-center text-xs text-gray-400">
          AI Planning Agent &mdash; Powered by multi-agent orchestration
        </div>
      </footer>
    </div>
  );
}
