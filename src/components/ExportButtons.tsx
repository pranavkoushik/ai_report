'use client';

import { useState } from 'react';
import { FileText, FileDown, Loader2 } from 'lucide-react';
import { ReportSection } from '@/lib/types';

interface ExportButtonsProps {
  problemStatement: string;
  sections: ReportSection[];
}

export default function ExportButtons({ problemStatement, sections }: ExportButtonsProps) {
  const [exportingDocx, setExportingDocx] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const handleExportDocx = async () => {
    setExportingDocx(true);
    try {
      const response = await fetch('/api/export-docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemStatement, sections }),
      });

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'AI_Planning_Report.docx';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('DOCX export failed:', error);
    } finally {
      setExportingDocx(false);
    }
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const { generatePDF } = await import('@/lib/export-pdf-client');
      generatePDF(problemStatement, sections);
    } catch (error) {
      console.error('PDF export failed:', error);
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleExportDocx}
        disabled={exportingDocx}
        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium shadow-sm disabled:opacity-50"
      >
        {exportingDocx ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <FileText className="w-4 h-4" />
        )}
        Export DOCX
      </button>
      <button
        onClick={handleExportPdf}
        disabled={exportingPdf}
        className="flex items-center gap-2 px-5 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-all font-medium shadow-sm disabled:opacity-50"
      >
        {exportingPdf ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <FileDown className="w-4 h-4" />
        )}
        Export PDF
      </button>
    </div>
  );
}
