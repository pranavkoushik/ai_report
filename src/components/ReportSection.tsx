'use client';

import { useState } from 'react';
import { ReportSection as ReportSectionType } from '@/lib/types';
import { Pencil, Loader2, X, Send, RotateCcw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ReportSectionProps {
  section: ReportSectionType;
  onUpdate: (sectionId: string, newContent: string) => void;
}

const sectionColors: Record<string, { bg: string; border: string; icon: string; accent: string }> = {
  problem_breakdown: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    icon: '🔍',
    accent: 'text-red-700',
  },
  stakeholders: {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    icon: '👥',
    accent: 'text-purple-700',
  },
  solution_approach: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    icon: '💡',
    accent: 'text-emerald-700',
  },
  action_plan: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    icon: '📋',
    accent: 'text-amber-700',
  },
};

const quickActions = [
  { label: 'More detailed', instruction: 'Make this more detailed with specific examples and deeper analysis' },
  { label: 'Professional tone', instruction: 'Rewrite in a more professional and formal tone' },
  { label: 'Shorten', instruction: 'Shorten this section to be more concise while keeping key points' },
  { label: 'Add examples', instruction: 'Add real-world examples and case studies to illustrate the points' },
];

export default function ReportSectionComponent({ section, onUpdate }: ReportSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [instruction, setInstruction] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [previousContent, setPreviousContent] = useState<string | null>(null);

  const colors = sectionColors[section.type] || sectionColors.problem_breakdown;

  const handleEdit = async (editInstruction: string) => {
    if (!editInstruction.trim()) return;

    setIsLoading(true);
    setPreviousContent(section.content);

    try {
      const response = await fetch('/api/edit-section', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionId: section.id,
          sectionTitle: section.title,
          currentContent: section.content,
          instruction: editInstruction,
        }),
      });

      const data = await response.json();

      if (data.updatedContent) {
        onUpdate(section.id, data.updatedContent);
      }
    } catch (error) {
      console.error('Edit failed:', error);
    } finally {
      setIsLoading(false);
      setInstruction('');
      setIsEditing(false);
    }
  };

  const handleUndo = () => {
    if (previousContent) {
      onUpdate(section.id, previousContent);
      setPreviousContent(null);
    }
  };

  return (
    <div
      className={`rounded-xl border ${colors.border} ${colors.bg} overflow-hidden transition-all duration-300 shadow-sm hover:shadow-md`}
    >
      {/* Section Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200/50">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{colors.icon}</span>
          <h3 className={`text-xl font-bold ${colors.accent}`}>{section.title}</h3>
        </div>
        <div className="flex items-center gap-2">
          {previousContent && (
            <button
              onClick={handleUndo}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 bg-white px-3 py-1.5 rounded-lg border border-gray-200 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              Undo
            </button>
          )}
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-all ${
              isEditing
                ? 'bg-gray-800 text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {isEditing ? (
              <>
                <X className="w-3.5 h-3.5" />
                Cancel
              </>
            ) : (
              <>
                <Pencil className="w-3.5 h-3.5" />
                AI Edit
              </>
            )}
          </button>
        </div>
      </div>

      {/* AI Edit Panel */}
      {isEditing && (
        <div className="px-6 py-4 bg-white/80 border-b border-gray-200/50">
          <p className="text-sm text-gray-600 mb-3">Quick actions:</p>
          <div className="flex flex-wrap gap-2 mb-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => handleEdit(action.instruction)}
                disabled={isLoading}
                className="text-xs px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all disabled:opacity-50"
              >
                {action.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Or type a custom instruction..."
              className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900 placeholder-gray-400"
              onKeyDown={(e) => e.key === 'Enter' && handleEdit(instruction)}
              disabled={isLoading}
            />
            <button
              onClick={() => handleEdit(instruction)}
              disabled={isLoading || !instruction.trim()}
              className="px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* Loading overlay */}
      {isLoading && (
        <div className="px-6 py-3 bg-blue-50 border-b border-blue-100 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          <span className="text-sm text-blue-700">AI is rewriting this section...</span>
        </div>
      )}

      {/* Content */}
      <div className="px-6 py-5 prose prose-sm max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-li:text-gray-700 prose-strong:text-gray-900 prose-table:text-sm">
        <ReactMarkdown
          components={{
            table: ({ children }) => (
              <div className="overflow-x-auto my-4">
                <table className="min-w-full border-collapse border border-gray-300 rounded-lg overflow-hidden">
                  {children}
                </table>
              </div>
            ),
            thead: ({ children }) => (
              <thead className="bg-blue-600 text-white">{children}</thead>
            ),
            th: ({ children }) => (
              <th className="px-4 py-2 text-left text-sm font-semibold border border-blue-500 text-white">
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className="px-4 py-2 text-sm border border-gray-200">{children}</td>
            ),
            tr: ({ children }) => (
              <tr className="even:bg-gray-50 hover:bg-blue-50/30 transition-colors">{children}</tr>
            ),
          }}
        >
          {section.content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
