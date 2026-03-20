'use client';

import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface InputFormProps {
  onSubmit: (problemStatement: string) => void;
  isLoading: boolean;
}

const examples = [
  'Build a creator marketplace platform',
  'Design a real-time analytics dashboard for e-commerce',
  'Create an AI-powered customer support system',
  'Build a decentralized social media platform',
];

export default function InputForm({ onSubmit, isLoading }: InputFormProps) {
  const [problem, setProblem] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (problem.trim() && !isLoading) {
      onSubmit(problem.trim());
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-8 mb-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">What do you want to build?</h2>
        <p className="text-gray-500">Enter a problem statement and our AI agents will create a detailed execution plan</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="e.g., Build a creator marketplace platform..."
            className="w-full px-5 py-4 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-base bg-gray-50 transition-all focus:bg-white"
            rows={3}
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={!problem.trim() || isLoading}
          className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md shadow-blue-200"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Agents are working...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate Execution Plan
            </>
          )}
        </button>
      </form>

      <div className="mt-6">
        <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider font-medium">Try an example:</p>
        <div className="flex flex-wrap gap-2">
          {examples.map((example) => (
            <button
              key={example}
              onClick={() => setProblem(example)}
              disabled={isLoading}
              className="text-xs px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-all border border-gray-200 hover:border-blue-200 disabled:opacity-50"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
