'use client';

import { AgentStep } from '@/lib/types';
import { CheckCircle2, Loader2, Circle, AlertCircle, Brain, Lightbulb, Rocket } from 'lucide-react';

interface AgentStepsProps {
  steps: AgentStep[];
}

const agentIcons: Record<string, React.ReactNode> = {
  'Planner Agent': <Brain className="w-5 h-5" />,
  'Insight Agent': <Lightbulb className="w-5 h-5" />,
  'Execution Agent': <Rocket className="w-5 h-5" />,
};

export default function AgentSteps({ steps }: AgentStepsProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-blue-600" />
        Agent Pipeline
      </h3>
      <div className="space-y-1">
        {steps.map((step, index) => (
          <div key={index} className="flex items-start gap-4">
            {/* Vertical connector */}
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                  step.status === 'completed'
                    ? 'bg-green-100 text-green-600'
                    : step.status === 'running'
                    ? 'bg-blue-100 text-blue-600 animate-pulse'
                    : step.status === 'error'
                    ? 'bg-red-100 text-red-600'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {step.status === 'completed' ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : step.status === 'running' ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : step.status === 'error' ? (
                  <AlertCircle className="w-5 h-5" />
                ) : (
                  <Circle className="w-5 h-5" />
                )}
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-0.5 h-8 transition-colors duration-500 ${
                    step.status === 'completed' ? 'bg-green-300' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>

            {/* Step content */}
            <div className="flex-1 pb-4">
              <div className="flex items-center gap-2">
                <span
                  className={`text-sm font-medium ${
                    step.status === 'completed'
                      ? 'text-green-700'
                      : step.status === 'running'
                      ? 'text-blue-700'
                      : 'text-gray-500'
                  }`}
                >
                  {agentIcons[step.agent]}
                </span>
                <span
                  className={`font-semibold ${
                    step.status === 'completed'
                      ? 'text-green-700'
                      : step.status === 'running'
                      ? 'text-blue-700'
                      : 'text-gray-500'
                  }`}
                >
                  {step.agent}
                </span>
                {step.status === 'running' && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                    Processing...
                  </span>
                )}
                {step.status === 'completed' && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                    Complete
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 mt-1">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
