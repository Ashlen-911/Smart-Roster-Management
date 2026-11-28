import React from 'react';
import {
  X,
  AlertOctagon,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  User,
  Calendar,
  Briefcase,
  Sliders,
  BrainCircuit,
  Award,
} from 'lucide-react';
import {
  Conflict,
  ResolutionSuggestion,
  Employee,
  Brand,
  PROCESS_LABELS,
} from '../types';

interface InPlaceConflictInspectorProps {
  isOpen: boolean;
  onClose: () => void;
  date: string;
  employee?: Employee;
  brand?: Brand;
  conflict?: Conflict;
  allConflictsOnDate: Conflict[];
  onApplySuggestion: (suggestion: ResolutionSuggestion, conflict?: Conflict) => void;
  onOpenManualEdit: () => void;
  onOpenAIExplainer?: (conflict: Conflict) => void;
}

export const InPlaceConflictInspector: React.FC<InPlaceConflictInspectorProps> = ({
  isOpen,
  onClose,
  date,
  employee,
  brand,
  conflict,
  allConflictsOnDate,
  onApplySuggestion,
  onOpenManualEdit,
  onOpenAIExplainer,
}) => {
  if (!isOpen) return null;

  // The primary conflict to show (either passed directly or first matching on this date)
  const activeConflict =
    conflict ||
    allConflictsOnDate.find((c) => (employee ? c.employeeId === employee.id : false)) ||
    allConflictsOnDate.find((c) => (brand ? c.brandId === brand.id : false)) ||
    allConflictsOnDate[0];

  const isHard = activeConflict?.severity === 'HARD';
  const processMeta = activeConflict?.processType
    ? PROCESS_LABELS[activeConflict.processType]
    : undefined;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
        {/* Header */}
        <div
          className={`px-6 py-4 flex items-center justify-between text-white ${
            isHard ? 'bg-rose-900' : 'bg-amber-900'
          }`}
        >
          <div className="flex items-center space-x-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border shadow-xs ${
                isHard
                  ? 'bg-rose-600/40 border-rose-400 text-rose-200'
                  : 'bg-amber-600/40 border-amber-400 text-amber-200'
              }`}
            >
              {isHard ? (
                <AlertOctagon className="w-5 h-5 text-rose-300 animate-pulse" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-300" />
              )}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    isHard
                      ? 'bg-rose-500/30 text-rose-200 border border-rose-400/40'
                      : 'bg-amber-500/30 text-amber-200 border border-amber-400/40'
                  }`}
                >
                  {isHard ? 'HARD COVERAGE GAP' : 'SOFT TRADE-OFF'}
                </span>
                <span className="font-mono text-xs opacity-80">{date}</span>
                {activeConflict && onOpenAIExplainer && (
                  <button
                    onClick={() => {
                      onOpenAIExplainer(activeConflict);
                      onClose();
                    }}
                    className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white hover:bg-white/30 transition border border-white/30"
                  >
                    <Sparkles className="w-3 h-3 mr-1 text-amber-300" />
                    Explain with AI
                  </button>
                )}
              </div>
              <h3 className="text-sm font-bold mt-0.5">
                {activeConflict?.title || 'Operational Issue on Schedule'}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {/* Issue Breakdown Card */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">
                Problem Description & Root Cause:
              </span>
              {processMeta && (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${processMeta.badgeBg}`}
                >
                  {processMeta.short}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-800 leading-relaxed font-medium">
              {activeConflict?.message ||
                'This day has an active operational constraint breach impacting client SLA.'}
            </p>

            {/* Targeted Entities */}
            <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
              {employee && (
                <span className="flex items-center">
                  <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  Staff: <strong className="ml-1 text-slate-800">{employee.name}</strong>
                </span>
              )}
              {brand && (
                <span className="flex items-center">
                  <Briefcase className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  Brand: <strong className="ml-1 text-slate-800">{brand.name}</strong>
                </span>
              )}
              <span className="flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                Date: <strong className="ml-1 text-slate-800">{date}</strong>
              </span>
            </div>
          </div>

          {/* Actionable Solutions Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-900">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Multi-Tier Backup Recommendations:</span>
              </div>
              <span className="text-[10px] text-slate-400">Deterministic Ranking</span>
            </div>

            {activeConflict &&
            activeConflict.suggestions &&
            activeConflict.suggestions.length > 0 ? (
              <div className="space-y-2">
                {activeConflict.suggestions.map((sug, idx) => {
                  const isOpsManager = sug.actionType === 'FLAG_OPS_MANAGER';

                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border transition shadow-2xs flex items-center justify-between gap-3 ${
                        idx === 0
                          ? 'bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-500/20'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900 flex items-center flex-wrap gap-1">
                            {idx === 0 && (
                              <span className="bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                                Tier 1 Optimal (96%)
                              </span>
                            )}
                            {idx === 1 && (
                              <span className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                                Tier 2 Cross-Pod (88%)
                              </span>
                            )}
                            {sug.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-normal">
                          {sug.description}
                        </p>
                      </div>

                      {!isOpsManager ? (
                        <button
                          onClick={() => {
                            onApplySuggestion(sug, activeConflict);
                            onClose();
                          }}
                          className="shrink-0 inline-flex items-center px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition"
                        >
                          Deploy Backup
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </button>
                      ) : (
                        <span className="shrink-0 text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1.5 rounded border border-slate-200">
                          Manager Action
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500 text-center">
                No automated backup available for this combination. Please adjust shifts manually below.
              </div>
            )}
          </div>

          {/* Fallback Manual Action */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              Need custom shift hours or different status?
            </span>
            <button
              onClick={() => {
                onClose();
                onOpenManualEdit();
              }}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              <Sliders className="w-3.5 h-3.5 mr-1 text-slate-500" />
              Manual Shift Editor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
