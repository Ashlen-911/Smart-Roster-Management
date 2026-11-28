import React from 'react';
import {
  X,
  CheckCircle2,
  Calendar,
  Briefcase,
  User,
  ArrowRight,
  ExternalLink,
  History,
  ShieldCheck,
} from 'lucide-react';
import { AppliedResolutionAudit, PROCESS_LABELS } from '../types';

interface ResolutionSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  audits: AppliedResolutionAudit[];
  onInspectInSchedule: (audit: AppliedResolutionAudit) => void;
}

export const ResolutionSummaryModal: React.FC<ResolutionSummaryModalProps> = ({
  isOpen,
  onClose,
  audits,
  onInspectInSchedule,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold">Roster Resolution & Change Audit Log</h3>
                <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-semibold border border-emerald-500/30">
                  {audits.length} Fixes Applied
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Detailed record of what was changed, where, and how client SLAs were safeguarded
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

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {audits.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <History className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-700">No active audit logs yet</p>
              <p className="text-xs text-slate-400 mt-1">
                When conflicts are resolved either individually or via Auto-Resolve, details will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {audits.map((a, idx) => {
                const meta = a.processType ? PROCESS_LABELS[a.processType] : undefined;

                return (
                  <div
                    key={a.id || idx}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition shadow-2xs space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900">{a.actionTitle}</h4>
                        {meta && (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${meta.badgeBg}`}
                          >
                            {meta.short}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 bg-white border border-slate-200 rounded text-slate-700">
                          {a.date}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{a.timestamp}</span>
                      </div>
                    </div>

                    {/* What was changed and where */}
                    <div className="bg-white p-3 rounded-lg border border-slate-200/80 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center gap-4 text-slate-600">
                        <span>
                          <strong>Client Brand:</strong> {a.brandName || 'Partner Brand'}
                        </span>
                        <span>
                          <strong>Deployed Specialist:</strong>{' '}
                          <span className="text-emerald-700 font-bold">
                            {a.targetEmployeeName || 'Backup'}
                          </span>
                        </span>
                        {a.replacedEmployeeName && (
                          <span>
                            <strong>Covering For:</strong>{' '}
                            <span className="text-amber-700 font-medium">
                              {a.replacedEmployeeName}
                            </span>
                          </span>
                        )}
                      </div>

                      <p className="text-slate-700 text-[11px] leading-relaxed pt-1 border-t border-slate-100">
                        {a.description}
                      </p>
                    </div>

                    {/* Before vs After Status & Jump to schedule action */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-rose-700 font-medium">
                          <strong>Before:</strong> {a.beforeState}
                        </span>
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                        <span className="text-emerald-700 font-bold">
                          <strong>After:</strong> {a.afterState}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          onInspectInSchedule(a);
                          onClose();
                        }}
                        className="inline-flex items-center text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5 mr-1" />
                        Inspect in Schedule Table
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>Every change preserves deterministic consistency across downstream schedules.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition"
          >
            Close Audit Log
          </button>
        </div>
      </div>
    </div>
  );
};
