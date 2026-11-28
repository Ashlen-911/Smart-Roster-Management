import React, { useState } from 'react';
import {
  X,
  AlertOctagon,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  ShieldAlert,
  UserCheck,
  CalendarDays,
  Sparkles,
  MapPin,
  Wand2,
} from 'lucide-react';
import { Conflict, ResolutionSuggestion } from '../types';

interface ConflictDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  conflicts: Conflict[];
  onApplySuggestion: (suggestion: ResolutionSuggestion, conflict?: Conflict) => void;
  onAutoResolveAll?: () => void;
  onTakeToSchedule?: (conflict: Conflict) => void;
}

export const ConflictDrawer: React.FC<ConflictDrawerProps> = ({
  isOpen,
  onClose,
  conflicts,
  onApplySuggestion,
  onAutoResolveAll,
  onTakeToSchedule,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'HARD' | 'SOFT'>('ALL');
  const [appliedSuggestionTitle, setAppliedSuggestionTitle] = useState<string | null>(null);

  if (!isOpen) return null;

  const hardCount = conflicts.filter((c) => c.severity === 'HARD').length;
  const softCount = conflicts.filter((c) => c.severity === 'SOFT').length;

  const filteredConflicts = conflicts.filter((c) => {
    if (filterSeverity === 'ALL') return true;
    return c.severity === filterSeverity;
  });

  const handleApply = (sug: ResolutionSuggestion, conflict: Conflict) => {
    setAppliedSuggestionTitle(sug.title);
    onApplySuggestion(sug, conflict);
    setTimeout(() => {
      setAppliedSuggestionTitle(null);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-sm flex justify-end transition-opacity">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col transform transition ease-in-out duration-300">
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">
                Roster Conflicts & Resolution Engine
              </h2>
              <p className="text-xs text-slate-400">
                Deterministic validation against SLAs, operating rules, and availability
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Severity Filter Tabs & Metric Pills */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setFilterSeverity('ALL')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                filterSeverity === 'ALL'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              All ({conflicts.length})
            </button>
            <button
              onClick={() => setFilterSeverity('HARD')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                filterSeverity === 'HARD'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-white text-rose-700 border border-rose-200 hover:bg-rose-50'
              }`}
            >
              Hard Gaps ({hardCount})
            </button>
            <button
              onClick={() => setFilterSeverity('SOFT')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                filterSeverity === 'SOFT'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white text-amber-700 border border-amber-200 hover:bg-amber-50'
              }`}
            >
              Soft Trade-offs ({softCount})
            </button>
          </div>

          {hardCount > 0 && onAutoResolveAll && (
            <button
              onClick={() => {
                onAutoResolveAll();
              }}
              className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white text-xs font-bold rounded-md shadow-xs transition"
            >
              <Wand2 className="w-3.5 h-3.5 mr-1.5" />
              Auto-Resolve All ({hardCount})
            </button>
          )}
        </div>

        {/* Content List */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {appliedSuggestionTitle && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-800 text-xs flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Applied action: <strong>{appliedSuggestionTitle}</strong>. Downstream schedules immediately re-calculated.
              </span>
            </div>
          )}

          {filteredConflicts.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-8">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">
                No active conflicts in this view
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                All 365-day coverage rules, process minimums, and employee leaves are satisfactorily harmonized.
              </p>
            </div>
          ) : (
            filteredConflicts.map((c) => {
              const isHard = c.severity === 'HARD';
              return (
                <div
                  key={c.id}
                  className={`rounded-xl border p-4 transition-all shadow-sm ${
                    isHard
                      ? 'bg-rose-50/40 border-rose-200 hover:border-rose-300'
                      : 'bg-amber-50/40 border-amber-200 hover:border-amber-300'
                  }`}
                >
                  {/* Conflict Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start space-x-2.5">
                      {isHard ? (
                        <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="flex items-center space-x-2">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              isHard
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {c.severity} CONFLICT
                          </span>
                          <span className="text-[10px] font-mono font-medium text-slate-500">
                            {c.category.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mt-1">
                          {c.title}
                        </h4>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="inline-flex items-center text-xs font-mono font-medium text-slate-600 bg-white px-2 py-1 rounded border border-slate-200">
                        <CalendarDays className="w-3 h-3 mr-1 text-slate-400" />
                        {c.date}
                      </span>
                    </div>
                  </div>

                  {/* Conflict Explanation */}
                  <p className="text-xs text-slate-700 mt-2.5 leading-relaxed bg-white/70 p-2.5 rounded-lg border border-slate-200/60">
                    {c.message}
                  </p>

                  {/* Take to Schedule Button */}
                  {onTakeToSchedule && (
                    <div className="mt-2.5 flex items-center justify-between">
                      <button
                        onClick={() => {
                          onTakeToSchedule(c);
                          onClose();
                        }}
                        className="inline-flex items-center text-xs font-bold text-rose-700 bg-rose-100 hover:bg-rose-200 px-2.5 py-1 rounded-md transition"
                      >
                        <MapPin className="w-3.5 h-3.5 mr-1" />
                        Take to Schedule Table (Inspect & Solve)
                      </button>
                      <span className="text-[11px] text-slate-500 font-mono">
                        Date: {c.date}
                      </span>
                    </div>
                  )}

                  {/* Actionable Suggestions */}
                  {c.suggestions && c.suggestions.length > 0 && (
                    <div className="mt-3.5 pt-3 border-t border-slate-200/80">
                      <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-800 mb-2">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Suggested Resolution Paths:</span>
                      </div>

                      <div className="space-y-2">
                        {c.suggestions.map((sug, sIdx) => (
                          <div
                            key={sIdx}
                            className="bg-white rounded-lg p-3 border border-slate-200 hover:border-indigo-300 transition shadow-xs flex items-center justify-between gap-3"
                          >
                            <div className="text-xs">
                              <div className="font-semibold text-slate-900 flex items-center">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mr-2"></span>
                                {sug.title}
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                                {sug.description}
                              </p>
                            </div>

                            {sug.actionType !== 'FLAG_OPS_MANAGER' ? (
                              <button
                                onClick={() => handleApply(sug, c)}
                                className="shrink-0 inline-flex items-center px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-xs transition"
                              >
                                Apply Fix
                                <ArrowRight className="w-3 h-3 ml-1" />
                              </button>
                            ) : (
                              <span className="shrink-0 text-[10px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                                Escalation Required
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
          <span>Resolving conflicts automatically preserves deterministic consistency.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-medium transition"
          >
            Close Panel
          </button>
        </div>
      </div>
    </div>
  );
};
