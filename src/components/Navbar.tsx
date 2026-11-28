import React from 'react';
import {
  Calendar,
  Building2,
  Users2,
  Briefcase,
  Layers,
  UserCheck,
  RotateCcw,
  RefreshCw,
  AlertTriangle,
  Sliders,
  CheckCircle2,
  History,
  Sparkles,
  Bell,
  Scale,
  Download,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { ActiveView, Conflict, RosterWorkflowStatus } from '../types';

interface NavbarProps {
  currentMonth: string;
  onMonthChange: (month: string) => void;
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
  conflicts: Conflict[];
  appliedAuditsCount?: number;
  workflowStatus?: RosterWorkflowStatus;
  unreadNotificationsCount?: number;
  onOpenConflicts: () => void;
  onOpenAuditSummary?: () => void;
  onOpenApprovalWorkflow?: () => void;
  onOpenNotifications?: () => void;
  onOpenPlanComparator?: () => void;
  onOpenFairness?: () => void;
  onOpenExport?: () => void;
  onRegenerate: () => void;
  onResetSeedData: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentMonth,
  onMonthChange,
  activeView,
  onViewChange,
  conflicts,
  appliedAuditsCount = 0,
  workflowStatus = 'DRAFT',
  unreadNotificationsCount = 0,
  onOpenConflicts,
  onOpenAuditSummary,
  onOpenApprovalWorkflow,
  onOpenNotifications,
  onOpenPlanComparator,
  onOpenFairness,
  onOpenExport,
  onRegenerate,
  onResetSeedData,
}) => {
  const hardConflicts = conflicts.filter((c) => c.severity === 'HARD');
  const softViolations = conflicts.filter((c) => c.severity === 'SOFT');

  const navItems: { view: ActiveView; label: string; icon: React.ReactNode }[] = [
    { view: 'company', label: 'Company-Wide', icon: <Building2 className="w-3.5 h-3.5 mr-1.5" /> },
    { view: 'pod', label: 'Pod-Wise', icon: <Users2 className="w-3.5 h-3.5 mr-1.5" /> },
    { view: 'brand', label: 'Brand-Wise', icon: <Briefcase className="w-3.5 h-3.5 mr-1.5" /> },
    { view: 'process', label: 'Process-Wise', icon: <Layers className="w-3.5 h-3.5 mr-1.5" /> },
    { view: 'employee', label: 'Employee-Wise', icon: <UserCheck className="w-3.5 h-3.5 mr-1.5" /> },
    { view: 'config', label: 'Settings & Rules', icon: <Sliders className="w-3.5 h-3.5 mr-1.5" /> },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {/* Top tier brand & action controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand identity */}
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 ring-1 ring-emerald-400/30">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                DataStraw <span className="text-emerald-600 font-black">Roster</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 uppercase tracking-wider">
                Enterprise CX
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              Deterministic 365-Day Operations • Labor Fairness & SLA Validation
            </p>
          </div>
        </div>

        {/* Global Controls & Tools */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Month Selector */}
          <div className="flex items-center bg-slate-50 rounded-lg p-1 border border-slate-200 text-xs shadow-2xs">
            <span className="px-2 text-slate-500 font-semibold text-[11px]">Period:</span>
            <input
              type="month"
              value={currentMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="bg-white border border-slate-300 text-slate-800 rounded px-2 py-0.5 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/30 cursor-pointer text-xs"
            />
          </div>

          {/* Workflow Status Pill */}
          {onOpenApprovalWorkflow && (
            <button
              onClick={onOpenApprovalWorkflow}
              className={`flex items-center px-2.5 py-1.5 rounded-lg text-xs font-bold border transition shadow-2xs ${
                workflowStatus === 'PUBLISHED'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                  : workflowStatus === 'PENDING_OPS_MANAGER_APPROVAL'
                  ? 'bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100'
                  : workflowStatus === 'PENDING_POD_LEAD_REVIEW'
                  ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                  : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
              }`}
              title="Open Roster Approval & Publishing Governance"
            >
              {workflowStatus === 'PUBLISHED' ? (
                <Lock className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
              )}
              <span className="capitalize">{workflowStatus.replace(/_/g, ' ').toLowerCase()}</span>
            </button>
          )}

          {/* Conflict Status Pill */}
          <button
            onClick={onOpenConflicts}
            className={`flex items-center px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-2xs ${
              hardConflicts.length > 0
                ? 'bg-rose-50 text-rose-800 border border-rose-300 hover:bg-rose-100 ring-2 ring-rose-500/20'
                : softViolations.length > 0
                ? 'bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
            }`}
          >
            {hardConflicts.length > 0 ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 mr-1.5 text-rose-600 animate-pulse" />
                <span>
                  <strong>{hardConflicts.length}</strong> Gaps
                </span>
                {softViolations.length > 0 && (
                  <span className="ml-1 text-[11px] text-rose-600/80">
                    +{softViolations.length} soft
                  </span>
                )}
              </>
            ) : softViolations.length > 0 ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
                <span>
                  <strong>{softViolations.length}</strong> Trade-offs
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                <span>100% SLA Compliant</span>
              </>
            )}
            <span className="ml-2 px-1.5 py-0.5 rounded bg-white text-[10px] text-slate-600 border border-slate-200">
              Review
            </span>
          </button>

          {/* Notification Bell */}
          {onOpenNotifications && (
            <button
              onClick={onOpenNotifications}
              title="Published roster change notifications"
              className="relative p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition shadow-2xs"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
          )}

          {/* Compare Plans button */}
          {onOpenPlanComparator && (
            <button
              onClick={onOpenPlanComparator}
              title="Compare alternative roster scenarios side-by-side"
              className="flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100 transition shadow-2xs"
            >
              <Layers className="w-3.5 h-3.5 mr-1 text-indigo-600" />
              <span>Compare Plans</span>
            </button>
          )}

          {/* Fairness Analytics button */}
          {onOpenFairness && (
            <button
              onClick={onOpenFairness}
              title="Labor fairness, rest days distribution, and preference analytics"
              className="flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100 transition shadow-2xs"
            >
              <Scale className="w-3.5 h-3.5 mr-1 text-purple-600" />
              <span>Fairness</span>
            </button>
          )}

          {/* Export button */}
          {onOpenExport && (
            <button
              onClick={onOpenExport}
              title="Export roster to CSV, Microsoft Excel, or Google Sheets"
              className="flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              <span>Export</span>
            </button>
          )}

          {/* Changelog Audit button */}
          {appliedAuditsCount > 0 && onOpenAuditSummary && (
            <button
              onClick={onOpenAuditSummary}
              title="View changelog of all resolved conflicts"
              className="flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 transition shadow-2xs"
            >
              <History className="w-3.5 h-3.5 mr-1 text-slate-500" />
              <span>Audit ({appliedAuditsCount})</span>
            </button>
          )}

          {/* Re-plan */}
          <button
            onClick={onRegenerate}
            title="Re-run deterministic scheduler with current assignments and preferences"
            className="flex items-center px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition shadow-2xs"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1 text-slate-500" />
            Re-plan
          </button>

          {/* Reset */}
          <button
            onClick={() => {
              if (
                window.confirm(
                  'Reset all roster data to the original realistic seed dataset (33 staff, 15 brands, 4 pods)?'
                )
              ) {
                onResetSeedData();
              }
            }}
            title="Reset system to pristine seed dataset"
            className="flex items-center px-2 py-1.5 text-xs font-medium text-rose-700 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 transition shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-500" />
          </button>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-100">
        <nav className="flex space-x-1 py-1.5 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => onViewChange(item.view)}
                className={`flex items-center whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
