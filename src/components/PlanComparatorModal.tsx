import React from 'react';
import {
  X,
  Layers,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  HeartHandshake,
  Sparkles,
} from 'lucide-react';
import { RosterPlanScenario } from '../types';

interface PlanComparatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  scenarios: RosterPlanScenario[];
  activePlanId: string;
  onSelectPlan: (planId: string) => void;
}

export const PlanComparatorModal: React.FC<PlanComparatorModalProps> = ({
  isOpen,
  onClose,
  scenarios,
  activePlanId,
  onSelectPlan,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold">Roster Plan Scenarios & Comparator</h3>
                <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-semibold border border-emerald-500/30">
                  {scenarios.length} Scenarios Evaluated
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Compare trade-offs between SLA coverage, specialist preferences, and labor fairness before publishing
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

        {/* Content Body: Side-by-side cards */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {scenarios.map((plan) => {
              const isActive = plan.id === activePlanId;

              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between transition-all shadow-xs relative ${
                    isActive
                      ? 'bg-emerald-50/40 border-emerald-400 ring-2 ring-emerald-500/30'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {isActive && (
                    <span className="absolute -top-2.5 right-4 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs uppercase tracking-wider flex items-center space-x-1">
                      <CheckCircle2 className="w-3 h-3 mr-0.5" />
                      <span>Active Roster</span>
                    </span>
                  )}

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {plan.strategy.replace('_', ' ')}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-2">{plan.name}</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {plan.description}
                    </p>

                    {/* Metric Cards */}
                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">SLA Compliance:</span>
                        <span
                          className={`font-black text-sm ${
                            plan.slaCompliance === 100 ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {plan.slaCompliance}%
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Hard Gaps:</span>
                        <span
                          className={`font-bold ${
                            plan.hardConflictsCount === 0 ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {plan.hardConflictsCount} breaches
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Preference Match:</span>
                        <span className="font-bold text-indigo-700">
                          {plan.preferenceMatchRate}%
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Weekend Equity Score:</span>
                        <span className="font-bold text-purple-700">
                          {plan.fairnessScore}%
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Total Scheduled Shifts:</span>
                        <span className="font-semibold text-slate-800">
                          {plan.totalWorkingShifts} shifts
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100">
                    {isActive ? (
                      <button
                        disabled
                        className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 cursor-default flex items-center justify-center space-x-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Currently Active</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          onSelectPlan(plan.id);
                          onClose();
                        }}
                        className="w-full py-2 px-3 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition flex items-center justify-center space-x-1 shadow-xs"
                      >
                        <span>Activate This Plan</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Decision Matrix Table */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Decision Analysis: Which plan should you choose?
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] text-slate-600">
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <strong className="text-slate-900 block mb-1">When to choose Plan A:</strong>
                Use during initial draft stages or when reviewing standard pod lead roster submissions.
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <strong className="text-slate-900 block mb-1">When to choose Plan B (Recommended):</strong>
                Prioritizes client SLAs by automatically filling single-owner SPOF gaps with verified peer backups.
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <strong className="text-slate-900 block mb-1">When to choose Plan C:</strong>
                Best for non-peak periods where staff morale, burnout prevention, and preferred rest days are prioritized.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
