import React from 'react';
import {
  X,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  BrainCircuit,
  Building2,
  User,
  Calendar,
} from 'lucide-react';
import {
  Conflict,
  Brand,
  Employee,
  Assignment,
  ResolutionSuggestion,
} from '../types';
import { explainConflictWithAI } from '../engine/aiAdvisor';

interface AIConflictModalProps {
  isOpen: boolean;
  onClose: () => void;
  conflict?: Conflict;
  brands: Brand[];
  employees: Employee[];
  assignments: Assignment[];
  onApplySuggestion: (suggestion: ResolutionSuggestion, conflict?: Conflict) => void;
}

export const AIConflictModal: React.FC<AIConflictModalProps> = ({
  isOpen,
  onClose,
  conflict,
  brands,
  employees,
  assignments,
  onApplySuggestion,
}) => {
  if (!isOpen || !conflict) return null;

  const explanation = explainConflictWithAI({
    conflict,
    brands,
    employees,
    assignments,
  });

  const isHard = conflict.severity === 'HARD';
  const brand = brands.find((b) => b.id === conflict.brandId);
  const employee = employees.find((e) => e.id === conflict.employeeId);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 border border-indigo-400/40 uppercase tracking-wider">
                  AI Roster Intelligence
                </span>
                <span className="text-xs text-slate-400 font-mono">{conflict.date}</span>
              </div>
              <h3 className="text-sm font-bold mt-0.5">Automated Conflict Diagnostic & Explainer</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {/* Target Metadata Pills */}
          <div className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
            {brand && (
              <span className="flex items-center text-slate-700 font-semibold">
                <Building2 className="w-3.5 h-3.5 mr-1 text-slate-400" />
                Brand: <strong className="ml-1 text-slate-900">{brand.name}</strong>
              </span>
            )}
            {employee && (
              <span className="flex items-center text-slate-700 font-semibold">
                <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
                Staff: <strong className="ml-1 text-slate-900">{employee.name}</strong>
              </span>
            )}
            <span className="flex items-center text-slate-700 font-semibold">
              <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
              Date: <strong className="ml-1 text-slate-900">{conflict.date}</strong>
            </span>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                isHard ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {conflict.severity} Severity
            </span>
          </div>

          {/* Section 1: AI Root Cause Diagnostic */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center">
              <BrainCircuit className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
              1. Root Cause Diagnostic
            </h4>
            <div className="p-3.5 rounded-xl bg-indigo-50/50 border border-indigo-200/70 text-xs text-slate-800 leading-relaxed font-medium">
              {explanation.rootCauseAnalysis}
            </div>
          </div>

          {/* Section 2: Downstream SLA & Client Impact */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center">
              <ShieldAlert className="w-3.5 h-3.5 mr-1.5 text-rose-600" />
              2. Downstream SLA & Operational Impact
            </h4>
            <div className="p-3.5 rounded-xl bg-rose-50/50 border border-rose-200/70 text-xs text-rose-900 leading-relaxed font-medium">
              {explanation.slaImpactAnalysis}
            </div>
          </div>

          {/* Section 3: AI Evaluated Decision Options */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center">
              <TrendingUp className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
              3. AI Trade-off Comparison of Alternatives
            </h4>
            <div className="space-y-2">
              {explanation.optionsComparison.map((opt, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border transition ${
                    idx === 0
                      ? 'bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-500/20'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-slate-900 flex items-center">
                      {idx === 0 && (
                        <span className="bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded mr-1.5">
                          Top AI Pick
                        </span>
                      )}
                      {opt.option}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      Match: {opt.recommendationScore}%
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] mt-1.5">
                    <p className="text-emerald-800 bg-white/70 p-1.5 rounded border border-emerald-100">
                      <strong>Pros:</strong> {opt.pros}
                    </p>
                    <p className="text-slate-600 bg-white/70 p-1.5 rounded border border-slate-100">
                      <strong>Cons:</strong> {opt.cons}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Recommended Decision Banner & Execution */}
          <div className="p-4 bg-slate-900 text-white rounded-xl flex items-center justify-between gap-3 shadow-md">
            <div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                Deterministic Recommendation
              </span>
              <p className="text-xs text-slate-200 mt-0.5 font-medium">
                {explanation.recommendedAction}
              </p>
            </div>
            {conflict.suggestions && conflict.suggestions.length > 0 && (
              <button
                onClick={() => {
                  onApplySuggestion(conflict.suggestions[0], conflict);
                  onClose();
                }}
                className="shrink-0 inline-flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-bold rounded-lg shadow-sm transition"
              >
                Execute Top Pick
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
