import React, { useState } from 'react';
import {
  Brand,
  Employee,
  Assignment,
  RosterEntry,
  Conflict,
  PublicHoliday,
  PROCESS_LABELS,
  ProcessType,
} from '../types';
import { getDaysInMonth, isProcessOperatingOnDate, getOperatingRuleLabel } from '../engine/calendar';
import {
  Briefcase,
  CheckCircle,
  AlertOctagon,
  Clock,
  ShieldAlert,
  User,
  Layers,
  Filter,
} from 'lucide-react';

interface BrandViewProps {
  month: string;
  brands: Brand[];
  employees: Employee[];
  assignments: Assignment[];
  publicHolidays: PublicHoliday[];
  rosterEntries: RosterEntry[];
  conflicts: Conflict[];
  onOpenConflictDetails?: (conflict: Conflict) => void;
  onInspectConflict?: (date: string, employee?: Employee, brand?: Brand, conflict?: Conflict) => void;
}

export const BrandView: React.FC<BrandViewProps> = ({
  month,
  brands,
  employees,
  assignments,
  publicHolidays,
  rosterEntries,
  conflicts,
  onOpenConflictDetails,
  onInspectConflict,
}) => {
  const [selectedBrandId, setSelectedBrandId] = useState<string>('ALL');
  const [selectedTier, setSelectedTier] = useState<string>('ALL');

  const days = getDaysInMonth(month, publicHolidays);

  const employeeMap = new Map<string, Employee>();
  for (const emp of employees) {
    employeeMap.set(emp.id, emp);
  }

  const filteredBrands = brands.filter((b) => {
    const matchesBrand = selectedBrandId === 'ALL' || b.id === selectedBrandId;
    const matchesTier = selectedTier === 'ALL' || b.tier === selectedTier;
    return matchesBrand && matchesTier;
  });

  return (
    <div className="space-y-4">
      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3 flex-wrap gap-2">
          <div className="flex items-center space-x-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-700">Brand:</span>
            <select
              value={selectedBrandId}
              onChange={(e) => setSelectedBrandId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="ALL">All Brands ({brands.length})</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="font-semibold text-slate-700">Staffing Tier:</span>
            <select
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="ALL">All Tiers</option>
              <option value="DEDICATED_SINGLE_STAFF">Dedicated Single-Staff (~80%)</option>
              <option value="HIGH_VOLUME_MULTI_STAFF">High-Volume Multi-Staff (~20%)</option>
            </select>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-3 text-[11px] text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>Covered (Full SLA)</span>
          </span>
          <span className="flex items-center space-x-1 text-rose-600 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
            <span>Shortage / Gap</span>
          </span>
          <span className="flex items-center space-x-1 text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
            <span>Closed / Off</span>
          </span>
        </div>
      </div>

      {/* Brands Cards / Tables */}
      <div className="space-y-4">
        {filteredBrands.map((brand) => {
          const brandAssignments = assignments.filter((a) => a.brandId === brand.id);
          const primaryStaff = brandAssignments
            .filter((a) => a.role === 'PRIMARY')
            .map((a) => employeeMap.get(a.employeeId))
            .filter(Boolean) as Employee[];
          const backupStaff = brandAssignments
            .filter((a) => a.role !== 'PRIMARY')
            .map((a) => employeeMap.get(a.employeeId))
            .filter(Boolean) as Employee[];

          const brandConflicts = conflicts.filter((c) => c.brandId === brand.id);

          return (
            <div
              key={brand.id}
              className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
            >
              {/* Brand Header */}
              <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center space-x-2.5">
                    <h3 className="text-sm font-bold text-slate-900">{brand.name}</h3>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        brand.tier === 'HIGH_VOLUME_MULTI_STAFF'
                          ? 'bg-purple-100 text-purple-800 border border-purple-200'
                          : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}
                    >
                      {brand.tier === 'HIGH_VOLUME_MULTI_STAFF'
                        ? 'High-Volume Multi-Staff'
                        : 'Dedicated Single-Staff'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{brand.description}</p>
                </div>

                {/* Assigned Staff Pills */}
                <div className="flex items-center flex-wrap gap-2 text-xs">
                  <div className="bg-white px-2.5 py-1 rounded-md border border-slate-200 flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-semibold text-slate-700">Primary:</span>
                    <span className="font-bold text-slate-900">
                      {primaryStaff.map((p) => p.name).join(', ') || 'Unassigned'}
                    </span>
                  </div>
                  {backupStaff.length > 0 && (
                    <div className="bg-white px-2.5 py-1 rounded-md border border-slate-200 flex items-center space-x-1.5">
                      <span className="text-slate-500 text-[11px]">Backups:</span>
                      <span className="font-medium text-slate-700">
                        {backupStaff.map((b) => b.name).join(', ')}
                      </span>
                    </div>
                  )}
                  {brandConflicts.length > 0 && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 px-2.5 py-1 rounded-md flex items-center space-x-1 font-bold text-xs">
                      <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
                      <span>{brandConflicts.length} Active Gaps</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Processes Daily Coverage Matrix */}
              <div className="p-4 space-y-3">
                {brand.processConfigs.map((config) => {
                  const meta = PROCESS_LABELS[config.processType];

                  return (
                    <div
                      key={config.id}
                      className="rounded-lg border border-slate-200 bg-white p-3 space-y-2"
                    >
                      {/* Process info row */}
                      <div className="flex flex-wrap items-center justify-between text-xs gap-2">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-0.5 rounded font-bold text-[10px] border ${meta.badgeBg}`}
                          >
                            {meta.label}
                          </span>
                          <span className="text-slate-500 font-medium">
                            Operating: <strong>{getOperatingRuleLabel(config.operatingCalendarType)}</strong>
                          </span>
                          <span className="text-slate-500 font-medium">
                            Min Staff: <strong>{config.minDailyStaff} / day</strong>
                          </span>
                        </div>
                      </div>

                      {/* Daily 30-day coverage track */}
                      <div className="overflow-x-auto pb-1">
                        <div className="flex items-center space-x-1 min-w-[700px]">
                          {days.map((d) => {
                            const isOperating = isProcessOperatingOnDate(config, d);

                            // Find roster entries for this brand, process, and date
                            const workingEntries = rosterEntries.filter(
                              (re) =>
                                re.brandId === brand.id &&
                                re.processType === config.processType &&
                                re.date === d.date &&
                                re.status === 'WORKING'
                            );
                            const activeCount = workingEntries.length;
                            const isCovered = activeCount >= config.minDailyStaff;

                            // Check conflict on this day
                            const conflict = conflicts.find(
                              (c) =>
                                c.brandId === brand.id &&
                                c.processType === config.processType &&
                                c.date === d.date
                            );

                            if (!isOperating) {
                              return (
                                <div
                                  key={d.date}
                                  title={`${d.date} (${d.dayOfWeek}): Closed / Non-Operating`}
                                  className="w-7 h-7 rounded bg-slate-100 flex items-center justify-center text-[9px] font-mono text-slate-400 shrink-0 border border-slate-200/50"
                                >
                                  -
                                </div>
                              );
                            }

                            if (isCovered) {
                              return (
                                <div
                                  key={d.date}
                                  title={`${d.date} (${d.dayOfWeek}): Covered (${activeCount}/${config.minDailyStaff} active staff)`}
                                  className="w-7 h-7 rounded bg-emerald-50 border border-emerald-300 flex flex-col items-center justify-center text-[9px] font-bold text-emerald-800 shrink-0 shadow-2xs hover:bg-emerald-100 transition cursor-pointer"
                                >
                                  <span>{activeCount}</span>
                                </div>
                              );
                            }

                            // Shortage / Gap
                            return (
                              <div
                                key={d.date}
                                onClick={() => {
                                  if (conflict && onInspectConflict) {
                                    onInspectConflict(d.date, undefined, brand, conflict);
                                  } else if (conflict && onOpenConflictDetails) {
                                    onOpenConflictDetails(conflict);
                                  }
                                }}
                                title={`${d.date} (${d.dayOfWeek}): Staffing Gap! ${activeCount}/${config.minDailyStaff} staff available. Click to inspect issue & recommended solution.`}
                                className="w-7 h-7 rounded bg-rose-100 border-2 border-rose-500 flex flex-col items-center justify-center text-[9px] font-bold text-rose-800 shrink-0 shadow-xs hover:bg-rose-200 transition cursor-pointer animate-pulse"
                              >
                                <span>{activeCount}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
