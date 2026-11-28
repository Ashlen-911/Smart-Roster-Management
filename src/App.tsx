import React, { useState, useEffect, useMemo } from 'react';
import {
  ActiveView,
  Employee,
  Pod,
  ScheduleDayStatus,
  Conflict,
  ResolutionSuggestion,
  Assignment,
  EmployeeAvailability,
  Brand,
  PublicHoliday,
  AppliedResolutionAudit,
  RosterWorkflowState,
  RosterChangeNotification,
} from './types';
import {
  loadPersistentState,
  savePersistentState,
  resetPersistentState,
  PersistentState,
} from './engine/storage';
import {
  generateRoster,
  applySuggestion,
  autoResolveAllHardConflicts,
} from './engine/scheduler';
import { generatePlanScenarios } from './engine/scenarios';
import { Navbar } from './components/Navbar';
import { ConflictDrawer } from './components/ConflictDrawer';
import { EditDayModal } from './components/EditDayModal';
import { InPlaceConflictInspector } from './components/InPlaceConflictInspector';
import { ResolutionSummaryModal } from './components/ResolutionSummaryModal';
import { PlanComparatorModal } from './components/PlanComparatorModal';
import { ApprovalWorkflowModal } from './components/ApprovalWorkflowModal';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { ExportModal } from './components/ExportModal';
import { FairnessModal } from './components/FairnessModal';
import { AIConflictModal } from './components/AIConflictModal';
import { CompanyView } from './views/CompanyView';
import { PodView } from './views/PodView';
import { BrandView } from './views/BrandView';
import { ProcessView } from './views/ProcessView';
import { EmployeeView } from './views/EmployeeView';
import { ConfigView } from './views/ConfigView';
import {
  AlertOctagon,
  CheckCircle2,
  Sparkles,
  Shield,
  Info,
  MapPin,
  Wand2,
  History,
  Activity,
  Users,
  Building,
  ShieldCheck,
  CheckCheck,
  Layers,
  Scale,
  Download,
  Lock,
} from 'lucide-react';

export const App: React.FC = () => {
  // Load persistent state or seed data
  const [persistentState, setPersistentState] = useState<PersistentState>(() =>
    loadPersistentState('2026-11')
  );

  const [activeView, setActiveView] = useState<ActiveView>('company');
  const [isConflictDrawerOpen, setIsConflictDrawerOpen] = useState<boolean>(false);
  const [isAuditSummaryOpen, setIsAuditSummaryOpen] = useState<boolean>(false);

  // New enterprise modal states
  const [isPlanComparatorOpen, setIsPlanComparatorOpen] = useState<boolean>(false);
  const [isApprovalWorkflowOpen, setIsApprovalWorkflowOpen] = useState<boolean>(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isFairnessOpen, setIsFairnessOpen] = useState<boolean>(false);

  // Active Plan Scenario selection
  const [activePlanId, setActivePlanId] = useState<string>('plan-current');

  // AI Explainer Modal state
  const [aiExplainerData, setAiExplainerData] = useState<{
    isOpen: boolean;
    conflict?: Conflict;
  }>({ isOpen: false });

  // Applied Audits Changelog
  const [appliedAudits, setAppliedAudits] = useState<AppliedResolutionAudit[]>(() => {
    try {
      const stored = localStorage.getItem('datastraw_roster_audits');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Focused cell for smooth scrolling and spotlight effect
  const [focusedCell, setFocusedCell] = useState<
    | {
        employeeId?: string;
        date?: string;
        brandId?: string;
        processType?: string;
      }
    | undefined
  >(undefined);

  // Edit Day Modal state
  const [editModal, setEditModal] = useState<{
    isOpen: boolean;
    employee?: Employee;
    date?: string;
    currentStatus?: ScheduleDayStatus;
    currentNotes?: string;
  }>({ isOpen: false });

  // In-Place Conflict Inspector state
  const [inspectorData, setInspectorData] = useState<{
    isOpen: boolean;
    date: string;
    employee?: Employee;
    brand?: Brand;
    conflict?: Conflict;
    allConflictsOnDate: Conflict[];
  }>({ isOpen: false, date: '', allConflictsOnDate: [] });

  // Toast notification for applied fixes
  const [changeToast, setChangeToast] = useState<{
    title: string;
    description: string;
  } | null>(null);

  // Generate deterministic roster
  const rosterResult = useMemo(() => {
    return generateRoster({
      month: persistentState.month,
      brands: persistentState.brands,
      employees: persistentState.employees,
      assignments: persistentState.assignments,
      publicHolidays: persistentState.publicHolidays,
      availabilities: persistentState.availabilities,
      existingSchedules: persistentState.employeeSchedules,
    });
  }, [persistentState]);

  const { rosterEntries, employeeSchedules, conflicts } = rosterResult;

  // Save changes to persistent storage when key entities change
  useEffect(() => {
    savePersistentState({
      ...persistentState,
      employeeSchedules,
    });
  }, [persistentState, employeeSchedules]);

  useEffect(() => {
    try {
      localStorage.setItem('datastraw_roster_audits', JSON.stringify(appliedAudits));
    } catch (e) {
      console.error('Failed to save audits:', e);
    }
  }, [appliedAudits]);

  // Compute alternative plan scenarios for comparison
  const planScenariosResult = useMemo(() => {
    return generatePlanScenarios({
      month: persistentState.month,
      brands: persistentState.brands,
      employees: persistentState.employees,
      assignments: persistentState.assignments,
      publicHolidays: persistentState.publicHolidays,
      availabilities: persistentState.availabilities,
      currentSchedules: employeeSchedules,
      currentConflicts: conflicts,
      currentRosterEntries: rosterEntries,
      publishedPlanId: activePlanId,
    });
  }, [persistentState, employeeSchedules, conflicts, rosterEntries, activePlanId]);

  // Record a published roster change notification
  const recordPublishedChange = (
    title: string,
    message: string,
    date: string,
    employeeId?: string,
    brandId?: string
  ) => {
    const isPublished = persistentState.workflowState?.status === 'PUBLISHED';
    if (!isPublished) return;

    const newNotif: RosterChangeNotification = {
      id: `notif-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      title,
      message,
      changeType: 'MANUAL_OVERRIDE',
      employeeId,
      brandId,
      date,
      read: false,
      channel: 'IN_APP',
    };

    setPersistentState((prev) => ({
      ...prev,
      notifications: [newNotif, ...(prev.notifications || [])],
    }));
  };

  // Month change
  const handleMonthChange = (newMonth: string) => {
    setPersistentState((prev) => ({
      ...prev,
      month: newMonth,
      employeeSchedules: undefined,
    }));
    setFocusedCell(undefined);
  };

  // Re-generate fresh
  const handleRegenerate = () => {
    setPersistentState((prev) => ({
      ...prev,
      employeeSchedules: undefined,
    }));
    setFocusedCell(undefined);
    setChangeToast({
      title: 'Roster Re-Planned',
      description: 'Recalculated all brand staffing rules, weekly off rotations, and preferences.',
    });
    setTimeout(() => setChangeToast(null), 3000);
  };

  // Reset to seed data
  const handleResetSeedData = () => {
    const fresh = resetPersistentState(persistentState.month || '2026-11');
    setPersistentState(fresh);
    setAppliedAudits([]);
    localStorage.removeItem('datastraw_roster_audits');
    setFocusedCell(undefined);
    setActivePlanId('plan-current');
    setChangeToast({
      title: 'Reset to Pristine Seed Data',
      description: 'System restored to 33 specialists, 15 partner brands, and original test conflict scenarios.',
    });
    setTimeout(() => setChangeToast(null), 3500);
  };

  // Open standard edit modal for an employee shift
  const handleDayClick = (
    employee: Employee,
    date: string,
    currentStatus: ScheduleDayStatus,
    notes?: string
  ) => {
    setEditModal({
      isOpen: true,
      employee,
      date,
      currentStatus,
      currentNotes: notes,
    });
  };

  // Open In-Place Conflict Inspector when clicking a cell with an active conflict
  const handleInspectConflict = (
    date: string,
    employee?: Employee,
    brand?: Brand,
    conflict?: Conflict
  ) => {
    const allOnDate = conflicts.filter((c) => c.date === date);
    setInspectorData({
      isOpen: true,
      date,
      employee,
      brand,
      conflict,
      allConflictsOnDate: allOnDate,
    });
  };

  // Save edited day shift
  const handleSaveDay = (
    employeeId: string,
    date: string,
    newStatus: ScheduleDayStatus,
    notes: string
  ) => {
    const currentScheds = { ...employeeSchedules };
    const empSchedList = currentScheds[employeeId] ? [...currentScheds[employeeId]] : [];
    const idx = empSchedList.findIndex((s) => s.date === date);

    if (idx >= 0) {
      empSchedList[idx] = {
        ...empSchedList[idx],
        status: newStatus,
        notes,
        isOverridden: true,
        overrideReason: notes || 'Manual operational edit',
      };
    } else {
      empSchedList.push({
        date,
        status: newStatus,
        notes,
        isOverridden: true,
        overrideReason: notes || 'Manual operational edit',
      });
    }

    currentScheds[employeeId] = empSchedList;

    setPersistentState((prev) => ({
      ...prev,
      employeeSchedules: currentScheds,
    }));

    const emp = persistentState.employees.find((e) => e.id === employeeId);
    recordPublishedChange(
      `Shift Override: ${emp?.name || 'Specialist'}`,
      `Shift status adjusted to ${newStatus} on ${date}. Notes: ${notes || 'Manual operational edit'}.`,
      date,
      employeeId
    );

    setChangeToast({
      title: 'Manual Shift Updated & Re-Planned',
      description: `Shift status changed to ${newStatus}. Re-validated across all partner brands.`,
    });
    setTimeout(() => setChangeToast(null), 3000);
  };

  // Apply Actionable Resolution
  const handleApplySuggestion = (
    sug: ResolutionSuggestion,
    conflict?: Conflict
  ) => {
    const result = applySuggestion(
      sug,
      {
        month: persistentState.month,
        brands: persistentState.brands,
        employees: persistentState.employees,
        assignments: persistentState.assignments,
        publicHolidays: persistentState.publicHolidays,
        availabilities: persistentState.availabilities,
        rosterEntries,
        employeeSchedules,
      },
      conflict
    );

    setPersistentState((prev) => ({
      ...prev,
      assignments: result.newAssignments,
      employeeSchedules: result.employeeSchedules,
    }));

    setAppliedAudits((prev) => [result.audit, ...prev]);

    recordPublishedChange(
      `Backup Assigned: ${result.audit.actionTitle}`,
      `${result.audit.description} on ${result.audit.date}.`,
      result.audit.date,
      result.audit.targetEmployeeId,
      result.audit.brandId
    );

    setChangeToast({
      title: `Resolved: ${result.audit.actionTitle}`,
      description: `${result.audit.description} (Target: ${result.audit.brandName} on ${result.audit.date})`,
    });
    setTimeout(() => setChangeToast(null), 4000);
  };

  // Auto-Resolve All Hard Conflicts in One Click
  const handleAutoResolveAll = () => {
    const result = autoResolveAllHardConflicts({
      month: persistentState.month,
      brands: persistentState.brands,
      employees: persistentState.employees,
      assignments: persistentState.assignments,
      publicHolidays: persistentState.publicHolidays,
      availabilities: persistentState.availabilities,
      rosterEntries,
      employeeSchedules,
      conflicts,
    });

    setPersistentState((prev) => ({
      ...prev,
      assignments: result.newAssignments,
      employeeSchedules: result.employeeSchedules,
    }));

    setAppliedAudits((prev) => [...result.audits, ...prev]);
    setIsConflictDrawerOpen(false);
    setIsAuditSummaryOpen(true);

    setChangeToast({
      title: `All ${result.resolvedCount} Hard Conflicts Resolved!`,
      description: `Assigned certified backup specialists to restore 100% SLA compliance.`,
    });
    setTimeout(() => setChangeToast(null), 4000);
  };

  // "Take Me to Schedule" — Focuses and smooth scrolls to the exact cell in the schedule table
  const handleTakeToSchedule = (conflict: Conflict) => {
    setActiveView('company');

    let targetEmpId = conflict.employeeId;
    if (!targetEmpId && conflict.brandId && conflict.processType) {
      const primaryAsg = persistentState.assignments.find(
        (a) => a.brandId === conflict.brandId && a.processType === conflict.processType && a.role === 'PRIMARY'
      );
      if (primaryAsg) {
        targetEmpId = primaryAsg.employeeId;
      }
    }

    setFocusedCell({
      employeeId: targetEmpId,
      date: conflict.date,
      brandId: conflict.brandId,
      processType: conflict.processType,
    });

    setIsConflictDrawerOpen(false);

    setTimeout(() => {
      const targetEmp = persistentState.employees.find((e) => e.id === targetEmpId);
      const targetBrand = persistentState.brands.find((b) => b.id === conflict.brandId);
      handleInspectConflict(conflict.date, targetEmp, targetBrand, conflict);
    }, 350);
  };

  // Inspect in Schedule from Audit Log
  const handleInspectInScheduleFromAudit = (audit: AppliedResolutionAudit) => {
    setActiveView('company');
    const targetEmpId = audit.targetEmployeeId || audit.replacedEmployeeId;

    setFocusedCell({
      employeeId: targetEmpId,
      date: audit.date,
      brandId: audit.brandId,
      processType: audit.processType,
    });

    setIsAuditSummaryOpen(false);
  };

  // Plan Selection handler
  const handleSelectPlan = (planId: string) => {
    setActivePlanId(planId);
    const selected = planScenariosResult.planData[planId];
    if (selected) {
      setPersistentState((prev) => ({
        ...prev,
        assignments: selected.assignments,
        employeeSchedules: selected.schedules,
      }));
      setChangeToast({
        title: `Plan Activated`,
        description: `Switched active roster to ${
          planScenariosResult.scenarios.find((s) => s.id === planId)?.name
        }.`,
      });
      setTimeout(() => setChangeToast(null), 3000);
    }
  };

  // Publish Roster handler
  const handlePublishRoster = () => {
    const publishedAtStr =
      new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setPersistentState((prev) => ({
      ...prev,
      workflowState: {
        status: 'PUBLISHED',
        publishedAt: publishedAtStr,
        publishedBy: 'Operations Manager (Ashlen)',
        version: (prev.workflowState?.version || 0) + 1,
        signOffs: prev.workflowState?.signOffs || [],
      },
    }));

    setIsApprovalWorkflowOpen(false);

    setChangeToast({
      title: 'Roster Officially Published & Locked!',
      description: 'Client SLA baselines locked. Active change notifications enabled for all subsequent adjustments.',
    });
    setTimeout(() => setChangeToast(null), 4000);
  };

  // Notification handlers
  const handleClearNotifications = () => {
    setPersistentState((prev) => ({
      ...prev,
      notifications: [],
    }));
  };

  const handleMarkNotificationRead = (id: string) => {
    setPersistentState((prev) => ({
      ...prev,
      notifications: (prev.notifications || []).map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  // Dynamic configuration update handlers
  const handleUpdatePods = (newPods: Pod[]) => {
    setPersistentState((prev) => ({
      ...prev,
      pods: newPods,
    }));
  };

  const handleUpdateEmployees = (newEmployees: Employee[]) => {
    setPersistentState((prev) => ({
      ...prev,
      employees: newEmployees,
    }));
  };

  const handleUpdateAssignments = (newAssignments: Assignment[]) => {
    setPersistentState((prev) => ({
      ...prev,
      assignments: newAssignments,
    }));
  };

  const handleUpdateAvailabilities = (newAvail: EmployeeAvailability[]) => {
    setPersistentState((prev) => ({
      ...prev,
      availabilities: newAvail,
    }));
  };

  const handleUpdateBrands = (newBrands: Brand[]) => {
    setPersistentState((prev) => ({
      ...prev,
      brands: newBrands,
    }));
  };

  const handleUpdatePublicHolidays = (newHolidays: PublicHoliday[]) => {
    setPersistentState((prev) => ({
      ...prev,
      publicHolidays: newHolidays,
    }));
  };

  const hardConflicts = conflicts.filter((c) => c.severity === 'HARD');
  const softViolations = conflicts.filter((c) => c.severity === 'SOFT');

  // Operational KPI metrics
  const totalStaff = persistentState.employees.length;
  const totalBrands = persistentState.brands.length;
  const workingShiftsCount = rosterEntries.filter((r) => r.status === 'WORKING').length;
  const slaCompliance =
    hardConflicts.length === 0
      ? 100
      : Math.max(75, Math.round(((totalBrands * 30 - hardConflicts.length * 2) / (totalBrands * 30)) * 100));

  const unreadNotificationsCount = (persistentState.notifications || []).filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-emerald-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        currentMonth={persistentState.month}
        onMonthChange={handleMonthChange}
        activeView={activeView}
        onViewChange={setActiveView}
        conflicts={conflicts}
        appliedAuditsCount={appliedAudits.length}
        workflowStatus={persistentState.workflowState?.status || 'DRAFT'}
        unreadNotificationsCount={unreadNotificationsCount}
        onOpenConflicts={() => setIsConflictDrawerOpen(true)}
        onOpenAuditSummary={() => setIsAuditSummaryOpen(true)}
        onOpenApprovalWorkflow={() => setIsApprovalWorkflowOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenPlanComparator={() => setIsPlanComparatorOpen(true)}
        onOpenFairness={() => setIsFairnessOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onRegenerate={handleRegenerate}
        onResetSeedData={handleResetSeedData}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
        {/* Floating Change Toast */}
        {changeToast && (
          <div className="p-3.5 bg-slate-900 text-white rounded-xl shadow-lg border border-slate-700 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center space-x-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <h5 className="text-xs font-bold">{changeToast.title}</h5>
                <p className="text-[11px] text-slate-300">{changeToast.description}</p>
              </div>
            </div>
            <button
              onClick={() => setChangeToast(null)}
              className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Urgent Conflict Notification Banner with Direct Action */}
        {hardConflicts.length > 0 && (
          <div className="bg-rose-50 border border-rose-300 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <AlertOctagon className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-rose-900 flex items-center space-x-2">
                  <span>
                    {hardConflicts.length} Hard Coverage Gaps Detected in {persistentState.month}
                  </span>
                  <span className="bg-rose-200 text-rose-800 text-[10px] px-2 py-0.2 rounded-full font-mono">
                    SLA Breach
                  </span>
                </h4>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  Single-owner brands or 365-day client operations are understaffed due to unbacked leaves. Choose an actionable resolution below:
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setAiExplainerData({ isOpen: true, conflict: hardConflicts[0] })}
                className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold text-indigo-800 bg-indigo-100 hover:bg-indigo-200 border border-indigo-300 shadow-xs transition"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1 text-indigo-600" />
                AI Diagnostic
              </button>

              <button
                onClick={() => handleTakeToSchedule(hardConflicts[0])}
                className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-bold text-rose-800 bg-rose-100 hover:bg-rose-200 border border-rose-300 shadow-xs transition"
              >
                <MapPin className="w-3.5 h-3.5 mr-1 text-rose-600" />
                Inspect in Schedule
              </button>

              <button
                onClick={handleAutoResolveAll}
                className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-xs transition"
              >
                <Wand2 className="w-3.5 h-3.5 mr-1" />
                Auto-Resolve All ({hardConflicts.length})
              </button>
            </div>
          </div>
        )}

        {/* Operational KPI Dashboard Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Card 1: SLA Compliance */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                SLA Compliance Rate
              </span>
              <div className="flex items-baseline space-x-2 mt-0.5">
                <span
                  className={`text-2xl font-black ${
                    slaCompliance === 100 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {slaCompliance}%
                </span>
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.2 rounded ${
                    slaCompliance === 100 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {slaCompliance === 100 ? 'Healthy' : `${hardConflicts.length} SLA Risk`}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {hardConflicts.length === 0
                  ? 'All 15 client brand SLAs fully met'
                  : 'Requires specialist assignment'}
              </p>
            </div>
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                slaCompliance === 100 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          {/* Card 2: Staff Capacity */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Active Specialists
              </span>
              <div className="flex items-baseline space-x-2 mt-0.5">
                <span className="text-2xl font-black text-slate-900">{totalStaff}</span>
                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700">
                  {persistentState.pods.length} Pods
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {workingShiftsCount} working shifts scheduled
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </div>

          {/* Card 3: Brand Portfolio */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Partner Brands
              </span>
              <div className="flex items-baseline space-x-2 mt-0.5">
                <span className="text-2xl font-black text-slate-900">{totalBrands}</span>
                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-100 text-slate-600">
                  80/20 Model
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                12 dedicated • 3 scaled multi-staff
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <Building className="w-5 h-5" />
            </div>
          </div>

          {/* Card 4: Governance & Workflow Status */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Roster Governance
              </span>
              <div className="flex items-baseline space-x-1.5 mt-0.5">
                <span className="text-sm font-black text-slate-900 uppercase">
                  {persistentState.workflowState?.status?.replace(/_/g, ' ') || 'DRAFT'}
                </span>
              </div>
              <div className="mt-1">
                <button
                  onClick={() => setIsApprovalWorkflowOpen(true)}
                  className="inline-flex items-center text-[10px] font-bold text-indigo-700 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded border border-indigo-200 transition"
                >
                  <ShieldCheck className="w-3 h-3 mr-1" />
                  Approval Workflow
                </button>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* View Switcher Container */}
        {activeView === 'company' && (
          <CompanyView
            month={persistentState.month}
            pods={persistentState.pods}
            employees={persistentState.employees}
            brands={persistentState.brands}
            assignments={persistentState.assignments}
            publicHolidays={persistentState.publicHolidays}
            rosterEntries={rosterEntries}
            employeeSchedules={employeeSchedules}
            conflicts={conflicts}
            appliedAudits={appliedAudits}
            focusedCell={focusedCell}
            onDayClick={handleDayClick}
            onInspectConflict={handleInspectConflict}
          />
        )}

        {activeView === 'pod' && (
          <PodView
            month={persistentState.month}
            pods={persistentState.pods}
            employees={persistentState.employees}
            brands={persistentState.brands}
            publicHolidays={persistentState.publicHolidays}
            rosterEntries={rosterEntries}
            employeeSchedules={employeeSchedules}
            conflicts={conflicts}
            onDayClick={handleDayClick}
          />
        )}

        {activeView === 'brand' && (
          <BrandView
            month={persistentState.month}
            brands={persistentState.brands}
            employees={persistentState.employees}
            assignments={persistentState.assignments}
            publicHolidays={persistentState.publicHolidays}
            rosterEntries={rosterEntries}
            conflicts={conflicts}
            onOpenConflictDetails={() => setIsConflictDrawerOpen(true)}
            onInspectConflict={handleInspectConflict}
          />
        )}

        {activeView === 'process' && (
          <ProcessView
            month={persistentState.month}
            brands={persistentState.brands}
            employees={persistentState.employees}
            assignments={persistentState.assignments}
            publicHolidays={persistentState.publicHolidays}
            rosterEntries={rosterEntries}
            conflicts={conflicts}
          />
        )}

        {activeView === 'employee' && (
          <EmployeeView
            month={persistentState.month}
            employees={persistentState.employees}
            pods={persistentState.pods}
            brands={persistentState.brands}
            assignments={persistentState.assignments}
            publicHolidays={persistentState.publicHolidays}
            employeeSchedules={employeeSchedules}
            conflicts={conflicts}
            onDayClick={handleDayClick}
          />
        )}

        {activeView === 'config' && (
          <ConfigView
            pods={persistentState.pods}
            brands={persistentState.brands}
            employees={persistentState.employees}
            assignments={persistentState.assignments}
            availabilities={persistentState.availabilities}
            publicHolidays={persistentState.publicHolidays}
            onUpdatePods={handleUpdatePods}
            onUpdateBrands={handleUpdateBrands}
            onUpdateEmployees={handleUpdateEmployees}
            onUpdateAssignments={handleUpdateAssignments}
            onUpdateAvailabilities={handleUpdateAvailabilities}
            onUpdatePublicHolidays={handleUpdatePublicHolidays}
          />
        )}
      </main>

      {/* Side Conflict Drawer */}
      <ConflictDrawer
        isOpen={isConflictDrawerOpen}
        onClose={() => setIsConflictDrawerOpen(false)}
        conflicts={conflicts}
        onApplySuggestion={handleApplySuggestion}
        onAutoResolveAll={handleAutoResolveAll}
        onTakeToSchedule={handleTakeToSchedule}
        onOpenAIExplainer={(c) => setAiExplainerData({ isOpen: true, conflict: c })}
      />

      {/* In-Place Issue & Solution Inspector Modal */}
      <InPlaceConflictInspector
        isOpen={inspectorData.isOpen}
        onClose={() => setInspectorData((prev) => ({ ...prev, isOpen: false }))}
        date={inspectorData.date}
        employee={inspectorData.employee}
        brand={inspectorData.brand}
        conflict={inspectorData.conflict}
        allConflictsOnDate={inspectorData.allConflictsOnDate}
        onApplySuggestion={handleApplySuggestion}
        onOpenManualEdit={() => {
          if (inspectorData.employee) {
            handleDayClick(
              inspectorData.employee,
              inspectorData.date,
              employeeSchedules[inspectorData.employee.id]?.find((s) => s.date === inspectorData.date)?.status ||
                'WORKING'
            );
          }
        }}
        onOpenAIExplainer={(c) => setAiExplainerData({ isOpen: true, conflict: c })}
      />

      {/* AI-Assisted Conflict Explainer Modal */}
      <AIConflictModal
        isOpen={aiExplainerData.isOpen}
        onClose={() => setAiExplainerData({ isOpen: false })}
        conflict={aiExplainerData.conflict}
        brands={persistentState.brands}
        employees={persistentState.employees}
        assignments={persistentState.assignments}
        onApplySuggestion={handleApplySuggestion}
      />

      {/* Plan Scenarios Comparator Modal */}
      <PlanComparatorModal
        isOpen={isPlanComparatorOpen}
        onClose={() => setIsPlanComparatorOpen(false)}
        scenarios={planScenariosResult.scenarios}
        activePlanId={activePlanId}
        onSelectPlan={handleSelectPlan}
      />

      {/* Roster Approval Workflow Modal */}
      <ApprovalWorkflowModal
        isOpen={isApprovalWorkflowOpen}
        onClose={() => setIsApprovalWorkflowOpen(false)}
        workflow={
          persistentState.workflowState || {
            status: 'DRAFT',
            version: 1,
            signOffs: [],
          }
        }
        pods={persistentState.pods}
        employees={persistentState.employees}
        conflicts={conflicts}
        onUpdateWorkflow={(wf) => setPersistentState((prev) => ({ ...prev, workflowState: wf }))}
        onPublishRoster={handlePublishRoster}
      />

      {/* Notification Center Modal */}
      <NotificationCenterModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={persistentState.notifications || []}
        onClearAll={handleClearNotifications}
        onMarkRead={handleMarkNotificationRead}
      />

      {/* Labor Fairness & Preference Analytics Modal */}
      <FairnessModal
        isOpen={isFairnessOpen}
        onClose={() => setIsFairnessOpen(false)}
        month={persistentState.month}
        employees={persistentState.employees}
        pods={persistentState.pods}
        publicHolidays={persistentState.publicHolidays}
        employeeSchedules={employeeSchedules}
      />

      {/* Export Roster Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        month={persistentState.month}
        employees={persistentState.employees}
        pods={persistentState.pods}
        brands={persistentState.brands}
        assignments={persistentState.assignments}
        publicHolidays={persistentState.publicHolidays}
        employeeSchedules={employeeSchedules}
        rosterEntries={rosterEntries}
      />

      {/* Resolution Summary & Audit Log Modal */}
      <ResolutionSummaryModal
        isOpen={isAuditSummaryOpen}
        onClose={() => setIsAuditSummaryOpen(false)}
        audits={appliedAudits}
        onInspectInSchedule={handleInspectInScheduleFromAudit}
      />

      {/* Edit Day Shift Modal */}
      {editModal.isOpen && editModal.employee && editModal.date && (
        <EditDayModal
          isOpen={editModal.isOpen}
          onClose={() => setEditModal({ isOpen: false })}
          employee={editModal.employee}
          date={editModal.date}
          currentStatus={editModal.currentStatus || 'WORKING'}
          currentNotes={editModal.currentNotes}
          onSave={handleSaveDay}
        />
      )}

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 bg-white py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-800">DataStraw Operations</span>
            <span>•</span>
            <span>D2C Customer Experience & Operations Engine</span>
            <span>•</span>
            <span className="text-emerald-700 font-semibold">
              {persistentState.employees.length} Specialists • {persistentState.brands.length} Partner Brands •{' '}
              {persistentState.pods.length} Pods
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="flex items-center text-slate-600">
              <Shield className="w-3.5 h-3.5 mr-1 text-emerald-600" />
              Deterministic Consistency
            </span>
            <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded text-slate-600">
              v2.0.0
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
