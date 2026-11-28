import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileCheck,
  Send,
  RotateCcw,
  UserCheck,
  Users2,
  Lock,
} from 'lucide-react';
import {
  Pod,
  Employee,
  RosterWorkflowState,
  ApprovalSignOff,
  Conflict,
} from '../types';

interface ApprovalWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  workflow: RosterWorkflowState;
  pods: Pod[];
  employees: Employee[];
  conflicts: Conflict[];
  onUpdateWorkflow: (newWorkflow: RosterWorkflowState) => void;
  onPublishRoster: () => void;
}

export const ApprovalWorkflowModal: React.FC<ApprovalWorkflowModalProps> = ({
  isOpen,
  onClose,
  workflow,
  pods,
  employees,
  conflicts,
  onUpdateWorkflow,
  onPublishRoster,
}) => {
  const [revisionNote, setRevisionNote] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState(pods[0]?.leadEmployeeId || '');

  if (!isOpen) return null;

  const hardConflicts = conflicts.filter((c) => c.severity === 'HARD');

  // Handle Pod Lead Sign-off
  const handlePodLeadSignOff = (pod: Pod) => {
    const lead = employees.find((e) => e.id === pod.leadEmployeeId);
    const newSignOff: ApprovalSignOff = {
      id: `signoff-${Date.now()}`,
      role: 'POD_LEAD',
      podId: pod.id,
      podName: pod.name,
      signedBy: lead?.name || 'Pod Lead',
      signedByEmail: lead?.email || 'lead@datastraw.io',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'APPROVED',
      notes: 'Pod coverage, rotation rules, and specialist allocations verified.',
    };

    const existingWithoutThisPod = workflow.signOffs.filter((s) => s.podId !== pod.id);
    const updatedSignOffs = [...existingWithoutThisPod, newSignOff];

    // If all pods signed off, transition to PENDING_OPS_MANAGER_APPROVAL
    const allSigned = pods.every((p) => updatedSignOffs.some((s) => s.podId === p.id && s.status === 'APPROVED'));

    onUpdateWorkflow({
      ...workflow,
      status: allSigned ? 'PENDING_OPS_MANAGER_APPROVAL' : 'PENDING_POD_LEAD_REVIEW',
      signOffs: updatedSignOffs,
    });
  };

  // Handle Operations Manager Final Publish
  const handleFinalPublish = () => {
    onPublishRoster();
  };

  // Handle Request Revision
  const handleRequestRevision = () => {
    if (!revisionNote) return;
    onUpdateWorkflow({
      ...workflow,
      status: 'REVISION_REQUESTED',
      revisionComments: revisionNote,
    });
    setRevisionNote('');
  };

  const statusBadges: Record<string, { label: string; color: string }> = {
    DRAFT: { label: 'Draft / In-Tuning', color: 'bg-slate-100 text-slate-800 border-slate-300' },
    PENDING_POD_LEAD_REVIEW: { label: 'Awaiting Pod Lead Sign-offs', color: 'bg-amber-100 text-amber-800 border-amber-300' },
    PENDING_OPS_MANAGER_APPROVAL: { label: 'Awaiting Ops Manager Approval', color: 'bg-blue-100 text-blue-800 border-blue-300' },
    PUBLISHED: { label: 'Published & Locked', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    REVISION_REQUESTED: { label: 'Revision Requested', color: 'bg-rose-100 text-rose-800 border-rose-300' },
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold">Roster Approval & Publishing Workflow</h3>
                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${statusBadges[workflow.status].color}`}>
                  {statusBadges[workflow.status].label}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Governance pipeline: Scheduler Draft → Pod Lead Endorsement → Ops Manager Publication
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

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* Workflow Stage Progress Bar */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              Approval Pipeline Progress
            </h4>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div
                className={`p-2.5 rounded-lg border font-semibold ${
                  workflow.status !== 'DRAFT'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : 'bg-white border-slate-200 text-slate-700 ring-2 ring-emerald-500/30'
                }`}
              >
                1. Roster Generation
                <span className="block text-[10px] text-slate-500 font-normal">Completed</span>
              </div>

              <div
                className={`p-2.5 rounded-lg border font-semibold ${
                  workflow.status === 'PENDING_OPS_MANAGER_APPROVAL' || workflow.status === 'PUBLISHED'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : workflow.status === 'PENDING_POD_LEAD_REVIEW'
                    ? 'bg-amber-50 border-amber-300 text-amber-900 ring-2 ring-amber-500/30'
                    : 'bg-slate-100 border-slate-200 text-slate-400'
                }`}
              >
                2. Pod Lead Sign-offs
                <span className="block text-[10px] font-normal">
                  {workflow.signOffs.filter((s) => s.role === 'POD_LEAD').length} of {pods.length} pods
                </span>
              </div>

              <div
                className={`p-2.5 rounded-lg border font-semibold ${
                  workflow.status === 'PUBLISHED'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                    : workflow.status === 'PENDING_OPS_MANAGER_APPROVAL'
                    ? 'bg-blue-50 border-blue-300 text-blue-900 ring-2 ring-blue-500/30'
                    : 'bg-slate-100 border-slate-200 text-slate-400'
                }`}
              >
                3. Ops Manager Publish
                <span className="block text-[10px] font-normal">
                  {workflow.status === 'PUBLISHED' ? 'Published' : 'Pending'}
                </span>
              </div>
            </div>
          </div>

          {/* Hard Conflict Warning */}
          {hardConflicts.length > 0 && (
            <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-800 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong>Warning: {hardConflicts.length} hard coverage gaps exist.</strong>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  Publishing now will flag SLA breaches on client accounts. Consider auto-resolving before publishing.
                </p>
              </div>
            </div>
          )}

          {/* Pod Leads Sign-Off Grid */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center">
              <Users2 className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
              Pod Lead Sign-Offs (Phase 2)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pods.map((pod) => {
                const lead = employees.find((e) => e.id === pod.leadEmployeeId);
                const signOff = workflow.signOffs.find((s) => s.podId === pod.id);
                const isSigned = Boolean(signOff);

                return (
                  <div
                    key={pod.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                      isSigned
                        ? 'bg-emerald-50/50 border-emerald-300 text-emerald-900'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold text-xs text-slate-900">
                          {pod.name.split('—')[0].trim()}
                        </span>
                        {isSigned ? (
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                            Signed Off
                          </span>
                        ) : (
                          <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded">
                            Pending
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Lead: {lead?.name || 'Unassigned'} ({lead?.email})
                      </p>
                      {signOff && (
                        <p className="text-[10px] text-slate-400 mt-1 font-mono">
                          Signed at {signOff.timestamp}
                        </p>
                      )}
                    </div>

                    {!isSigned && workflow.status !== 'PUBLISHED' && (
                      <button
                        onClick={() => handlePodLeadSignOff(pod)}
                        className="px-3 py-1.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-2xs transition shrink-0"
                      >
                        Sign-off Pod
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Operations Manager Final Action Bar */}
          <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center">
                  <UserCheck className="w-3.5 h-3.5 mr-1.5" />
                  Operations Manager Authority
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  Final authorization locks the schedule, enables change notifications, and pushes to client dashboards.
                </p>
              </div>

              {workflow.status === 'PUBLISHED' ? (
                <div className="flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1.5 rounded-lg text-xs font-bold">
                  <Lock className="w-4 h-4" />
                  <span>Published & Active</span>
                </div>
              ) : (
                <button
                  onClick={handleFinalPublish}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center space-x-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve & Publish Roster</span>
                </button>
              )}
            </div>

            {/* Revision Request Form */}
            {workflow.status !== 'PUBLISHED' && (
              <div className="pt-3 border-t border-slate-800 flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Need changes? Enter revision comments for planners..."
                  value={revisionNote}
                  onChange={(e) => setRevisionNote(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 text-white text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <button
                  onClick={handleRequestRevision}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs font-semibold rounded-lg border border-slate-700 transition"
                >
                  Request Revision
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
