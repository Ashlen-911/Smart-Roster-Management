import React, { useState } from 'react';
import {
  X,
  Download,
  FileSpreadsheet,
  Copy,
  Check,
  ExternalLink,
  FileText,
  Table,
} from 'lucide-react';
import {
  Employee,
  Pod,
  Brand,
  Assignment,
  EmployeeDaySchedule,
  PublicHoliday,
  RosterEntry,
} from '../types';
import {
  generateRosterCSV,
  generateRosterTSV,
  downloadFile,
} from '../engine/exporter';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  month: string;
  employees: Employee[];
  pods: Pod[];
  brands: Brand[];
  assignments: Assignment[];
  publicHolidays: PublicHoliday[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
  rosterEntries: RosterEntry[];
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  month,
  employees,
  pods,
  brands,
  assignments,
  publicHolidays,
  employeeSchedules,
  rosterEntries,
}) => {
  const [copiedType, setCopiedType] = useState<string | null>(null);

  if (!isOpen) return null;

  const exportParams = {
    month,
    employees,
    pods,
    brands,
    assignments,
    publicHolidays,
    employeeSchedules,
    rosterEntries,
  };

  const handleDownloadCSV = () => {
    const csv = generateRosterCSV(exportParams);
    downloadFile(csv, `DataStraw_Roster_${month}.csv`, 'text/csv;charset=utf-8;');
  };

  const handleDownloadExcel = () => {
    const tsv = generateRosterTSV(exportParams);
    downloadFile(tsv, `DataStraw_Roster_${month}.tsv`, 'text/tab-separated-values;charset=utf-8;');
  };

  const handleCopyGoogleSheets = () => {
    const tsv = generateRosterTSV(exportParams);
    navigator.clipboard.writeText(tsv);
    setCopiedType('sheets');
    setTimeout(() => setCopiedType(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Export Monthly Roster</h3>
              <p className="text-xs text-slate-400">
                Generate CSV, Microsoft Excel, or Google Sheets compatible schedules
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Export Options Cards */}
        <div className="p-6 space-y-3.5">
          {/* Option 1: CSV */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition flex items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Standard CSV File (.csv)</h4>
                <p className="text-[11px] text-slate-500">
                  Universal comma-separated format formatted to RFC 4180 standards.
                </p>
              </div>
            </div>
            <button
              onClick={handleDownloadCSV}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-2xs transition flex items-center space-x-1 shrink-0"
            >
              <Download className="w-3.5 h-3.5 mr-1" />
              Download
            </button>
          </div>

          {/* Option 2: Excel TSV */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition flex items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Microsoft Excel (.tsv / spreadsheet)</h4>
                <p className="text-[11px] text-slate-500">
                  Tab-separated structure with summary columns for total working days and rest cycles.
                </p>
              </div>
            </div>
            <button
              onClick={handleDownloadExcel}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs transition flex items-center space-x-1 shrink-0"
            >
              <Download className="w-3.5 h-3.5 mr-1" />
              Download
            </button>
          </div>

          {/* Option 3: Google Sheets Copy */}
          <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 hover:bg-indigo-50/60 transition flex items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <Table className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Google Sheets Direct Paste</h4>
                <p className="text-[11px] text-slate-600">
                  Copies formatted spreadsheet data to your clipboard. Paste into any Google Sheet (Ctrl+V).
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                onClick={handleCopyGoogleSheets}
                className={`px-3 py-2 text-xs font-bold rounded-lg transition flex items-center space-x-1 ${
                  copiedType === 'sheets'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {copiedType === 'sheets' ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 mr-1" />
                    Copy Data
                  </>
                )}
              </button>
              <a
                href="https://sheets.new"
                target="_blank"
                rel="noreferrer"
                className="p-2 text-indigo-700 bg-white hover:bg-indigo-100 rounded-lg border border-indigo-200 transition"
                title="Open new Google Sheet"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Exporting period: <strong>{month}</strong> ({employees.length} specialists, {brands.length} partner brands)</span>
          <button onClick={onClose} className="text-slate-600 hover:text-slate-900 font-semibold">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
