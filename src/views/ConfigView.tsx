import React, { useState } from 'react';
import {
  Brand,
  Employee,
  Assignment,
  EmployeeAvailability,
  PublicHoliday,
  ProcessType,
  OperatingCalendarType,
  PROCESS_LABELS,
  AssignmentRole,
} from '../types';
import {
  Sliders,
  Plus,
  Trash2,
  Calendar,
  Briefcase,
  Users,
  ShieldCheck,
  Save,
  Check,
} from 'lucide-react';

interface ConfigViewProps {
  brands: Brand[];
  employees: Employee[];
  assignments: Assignment[];
  availabilities: EmployeeAvailability[];
  publicHolidays: PublicHoliday[];
  onUpdateAssignments: (assignments: Assignment[]) => void;
  onUpdateAvailabilities: (availabilities: EmployeeAvailability[]) => void;
  onUpdateBrands: (brands: Brand[]) => void;
  onUpdatePublicHolidays: (holidays: PublicHoliday[]) => void;
}

export const ConfigView: React.FC<ConfigViewProps> = ({
  brands,
  employees,
  assignments,
  availabilities,
  publicHolidays,
  onUpdateAssignments,
  onUpdateAvailabilities,
  onUpdateBrands,
  onUpdatePublicHolidays,
}) => {
  const [activeTab, setActiveTab] = useState<'assignments' | 'leaves' | 'rules' | 'holidays'>('assignments');

  // Form states for adding items
  const [newAsgEmpId, setNewAsgEmpId] = useState(employees[0]?.id || '');
  const [newAsgBrandId, setNewAsgBrandId] = useState(brands[0]?.id || '');
  const [newAsgProcess, setNewAsgProcess] = useState<ProcessType>('CUSTOMER_SUPPORT');
  const [newAsgRole, setNewAsgRole] = useState<AssignmentRole>('PRIMARY');
  const [newAsgFTE, setNewAsgFTE] = useState<number>(1.0);

  const [newLeaveEmpId, setNewLeaveEmpId] = useState(employees[0]?.id || '');
  const [newLeaveDate, setNewLeaveDate] = useState('2026-11-15');
  const [newLeaveType, setNewLeaveType] = useState<'PLANNED_LEAVE' | 'COMP_OFF'>('PLANNED_LEAVE');
  const [newLeaveReason, setNewLeaveReason] = useState('');

  const [newHolidayDate, setNewHolidayDate] = useState('2026-11-28');
  const [newHolidayName, setNewHolidayName] = useState('');

  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(null), 2500);
  };

  const employeeMap = new Map<string, Employee>();
  for (const emp of employees) {
    employeeMap.set(emp.id, emp);
  }

  const brandMap = new Map<string, Brand>();
  for (const b of brands) {
    brandMap.set(b.id, b);
  }

  // Handle Add Assignment
  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const newAssignment: Assignment = {
      id: `asg-user-${Date.now()}`,
      employeeId: newAsgEmpId,
      brandId: newAsgBrandId,
      processType: newAsgProcess,
      role: newAsgRole,
      allocatedFTE: newAsgFTE,
    };
    onUpdateAssignments([...assignments, newAssignment]);
    showNotification('New assignment created and re-validated!');
  };

  const handleRemoveAssignment = (id: string) => {
    onUpdateAssignments(assignments.filter((a) => a.id !== id));
    showNotification('Assignment removed and re-validated!');
  };

  // Handle Add Leave
  const handleAddLeave = (e: React.FormEvent) => {
    e.preventDefault();
    const newAvail: EmployeeAvailability = {
      id: `avail-user-${Date.now()}`,
      employeeId: newLeaveEmpId,
      date: newLeaveDate,
      type: newLeaveType,
      reason: newLeaveReason || (newLeaveType === 'COMP_OFF' ? 'Comp-off rest day' : 'Personal leave'),
    };
    onUpdateAvailabilities([...availabilities, newAvail]);
    setNewLeaveReason('');
    showNotification('Leave record registered and re-validated!');
  };

  const handleRemoveLeave = (id: string) => {
    onUpdateAvailabilities(availabilities.filter((a) => a.id !== id));
    showNotification('Leave record deleted and re-validated!');
  };

  // Handle Add Holiday
  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolidayName) return;
    const newHol: PublicHoliday = {
      date: newHolidayDate,
      name: newHolidayName,
    };
    onUpdatePublicHolidays([...publicHolidays, newHol]);
    setNewHolidayName('');
    showNotification('Public holiday added and re-validated!');
  };

  const handleRemoveHoliday = (date: string) => {
    onUpdatePublicHolidays(publicHolidays.filter((h) => h.date !== date));
    showNotification('Public holiday removed and re-validated!');
  };

  // Handle Operating Rule change
  const handleRuleChange = (
    brandId: string,
    processId: string,
    calendarType: OperatingCalendarType,
    minStaff: number
  ) => {
    const updatedBrands = brands.map((b) => {
      if (b.id !== brandId) return b;
      return {
        ...b,
        processConfigs: b.processConfigs.map((cfg) => {
          if (cfg.id !== processId) return cfg;
          return {
            ...cfg,
            operatingCalendarType: calendarType,
            minDailyStaff: minStaff,
          };
        }),
      };
    });
    onUpdateBrands(updatedBrands);
    showNotification('Brand operating rule updated and re-validated!');
  };

  return (
    <div className="space-y-4">
      {/* Banner */}
      {savedBanner && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs flex items-center space-x-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-1 flex space-x-1">
        <button
          onClick={() => setActiveTab('assignments')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
            activeTab === 'assignments'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Employee Assignments ({assignments.length})
        </button>
        <button
          onClick={() => setActiveTab('leaves')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
            activeTab === 'leaves'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Leaves & Comp-Offs ({availabilities.length})
        </button>
        <button
          onClick={() => setActiveTab('rules')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
            activeTab === 'rules'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Brand Operating Rules & Staffing SLAs
        </button>
        <button
          onClick={() => setActiveTab('holidays')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
            activeTab === 'holidays'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          Public Holidays ({publicHolidays.length})
        </button>
      </div>

      {/* Tab 1: Assignments */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          {/* Add Assignment Form */}
          <form
            onSubmit={handleAddAssignment}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3"
          >
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
              <Plus className="w-4 h-4 mr-1 text-emerald-600" />
              Add Employee-Brand Assignment
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">
                  Staff Member
                </label>
                <select
                  value={newAsgEmpId}
                  onChange={(e) => setNewAsgEmpId(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.role.replace('_', ' ')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">
                  Client Brand
                </label>
                <select
                  value={newAsgBrandId}
                  onChange={(e) => setNewAsgBrandId(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">
                  Process
                </label>
                <select
                  value={newAsgProcess}
                  onChange={(e) => setNewAsgProcess(e.target.value as ProcessType)}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                >
                  <option value="CUSTOMER_SUPPORT">Customer Support (CS)</option>
                  <option value="ABANDONED_CART">Abandoned Cart (ACC)</option>
                  <option value="RETENTION">Retention</option>
                  <option value="NDR">Non-Delivery Report (NDR)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">
                  Role & FTE
                </label>
                <div className="flex space-x-1 mt-1">
                  <select
                    value={newAsgRole}
                    onChange={(e) => setNewAsgRole(e.target.value as AssignmentRole)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                  >
                    <option value="PRIMARY">PRIMARY</option>
                    <option value="BACKUP">BACKUP</option>
                    <option value="SHARED">SHARED</option>
                  </select>
                  <select
                    value={newAsgFTE}
                    onChange={(e) => setNewAsgFTE(Number(e.target.value))}
                    className="w-20 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                  >
                    <option value={1.0}>100%</option>
                    <option value={0.5}>50%</option>
                  </select>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-lg text-xs transition shadow-xs flex items-center justify-center"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Assign
                </button>
              </div>
            </div>
          </form>

          {/* Assignments List */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto max-h-[500px]">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px] sticky top-0">
                  <tr>
                    <th className="py-2.5 px-4">Employee</th>
                    <th className="py-2.5 px-4">Brand</th>
                    <th className="py-2.5 px-4">Process</th>
                    <th className="py-2.5 px-4">Role</th>
                    <th className="py-2.5 px-4">FTE Allocation</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.map((a) => {
                    const emp = employeeMap.get(a.employeeId);
                    const brand = brandMap.get(a.brandId);
                    const meta = PROCESS_LABELS[a.processType];

                    return (
                      <tr key={a.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-2 px-4 font-bold text-slate-900">
                          {emp?.name || a.employeeId}
                        </td>
                        <td className="py-2 px-4 text-slate-700">
                          {brand?.name || a.brandId}
                        </td>
                        <td className="py-2 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${meta.badgeBg}`}
                          >
                            {meta.short}
                          </span>
                        </td>
                        <td className="py-2 px-4">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              a.role === 'PRIMARY'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {a.role}
                          </span>
                        </td>
                        <td className="py-2 px-4 font-mono text-slate-600">
                          {a.allocatedFTE * 100}%
                        </td>
                        <td className="py-2 px-4 text-right">
                          <button
                            onClick={() => handleRemoveAssignment(a.id)}
                            className="text-rose-600 hover:text-rose-800 p-1 rounded hover:bg-rose-50 transition"
                            title="Remove assignment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Leaves & Comp-Offs */}
      {activeTab === 'leaves' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddLeave}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3"
          >
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
              <Plus className="w-4 h-4 mr-1 text-emerald-600" />
              Register Planned Leave or Comp-Off
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">
                  Staff Member
                </label>
                <select
                  value={newLeaveEmpId}
                  onChange={(e) => setNewLeaveEmpId(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">
                  Date
                </label>
                <input
                  type="date"
                  value={newLeaveDate}
                  onChange={(e) => setNewLeaveDate(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">
                  Type
                </label>
                <select
                  value={newLeaveType}
                  onChange={(e) => setNewLeaveType(e.target.value as 'PLANNED_LEAVE' | 'COMP_OFF')}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                >
                  <option value="PLANNED_LEAVE">Planned Leave</option>
                  <option value="COMP_OFF">Compensatory Off (Comp-Off)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">
                  Reason
                </label>
                <input
                  type="text"
                  placeholder="e.g. Wedding, surgery, festival"
                  value={newLeaveReason}
                  onChange={(e) => setNewLeaveReason(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-lg text-xs transition shadow-xs flex items-center justify-center"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Register
                </button>
              </div>
            </div>
          </form>

          {/* Leaves Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">Staff Member</th>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Reason</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {availabilities.map((av) => {
                  const emp = employeeMap.get(av.employeeId);
                  return (
                    <tr key={av.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-2 px-4 font-bold text-slate-900">
                        {emp?.name || av.employeeId}
                      </td>
                      <td className="py-2 px-4 font-mono font-semibold text-slate-700">
                        {av.date}
                      </td>
                      <td className="py-2 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            av.type === 'COMP_OFF'
                              ? 'bg-cyan-100 text-cyan-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {av.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-2 px-4 text-slate-600">
                        {av.reason || 'No description provided'}
                      </td>
                      <td className="py-2 px-4 text-right">
                        <button
                          onClick={() => handleRemoveLeave(av.id)}
                          className="text-rose-600 hover:text-rose-800 p-1 rounded hover:bg-rose-50 transition"
                          title="Delete leave"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Brand Operating Rules */}
      {activeTab === 'rules' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="border-b border-slate-200 pb-2">
            <h4 className="text-sm font-bold text-slate-900">
              Brand Operating Calendars & Minimum Staffing SLAs
            </h4>
            <p className="text-xs text-slate-500">
              Configure 365-day operations, Sunday/Public Holiday policies, and required staff per shift. Changes re-trigger conflict detectors immediately.
            </p>
          </div>

          <div className="space-y-4">
            {brands.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 text-sm">{b.name}</div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">
                    {b.tier}
                  </span>
                </div>

                <div className="space-y-2">
                  {b.processConfigs.map((cfg) => {
                    const meta = PROCESS_LABELS[cfg.processType];
                    return (
                      <div
                        key={cfg.id}
                        className="bg-white p-3 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${meta.badgeBg}`}
                          >
                            {meta.label}
                          </span>
                        </div>

                        <div className="flex items-center space-x-3 flex-wrap gap-2">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-slate-500 text-[11px] font-medium">
                              Operating Calendar:
                            </span>
                            <select
                              value={cfg.operatingCalendarType}
                              onChange={(e) =>
                                handleRuleChange(
                                  b.id,
                                  cfg.id,
                                  e.target.value as OperatingCalendarType,
                                  cfg.minDailyStaff
                                )
                              }
                              className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-semibold"
                            >
                              <option value="ALL_365">365-Day Operations (Incl. Sundays & Holidays)</option>
                              <option value="DAILY_EXCEPT_PUBLIC_HOLIDAYS">Daily (Public Holidays Off)</option>
                              <option value="MON_SAT_EXCEPT_HOLIDAYS">Mon–Sat (Sundays & Holidays Off)</option>
                              <option value="MON_FRI_EXCEPT_HOLIDAYS">Mon–Fri (Weekends & Holidays Off)</option>
                            </select>
                          </div>

                          <div className="flex items-center space-x-1.5">
                            <span className="text-slate-500 text-[11px] font-medium">
                              Min Staff / Day:
                            </span>
                            <input
                              type="number"
                              min={1}
                              max={10}
                              value={cfg.minDailyStaff}
                              onChange={(e) =>
                                handleRuleChange(
                                  b.id,
                                  cfg.id,
                                  cfg.operatingCalendarType,
                                  Number(e.target.value)
                                )
                              }
                              className="w-14 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs font-bold text-center"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Public Holidays */}
      {activeTab === 'holidays' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddHoliday}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3"
          >
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
              <Plus className="w-4 h-4 mr-1 text-emerald-600" />
              Add Gazetted Public Holiday
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">
                  Holiday Date
                </label>
                <input
                  type="date"
                  value={newHolidayDate}
                  onChange={(e) => setNewHolidayDate(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase">
                  Holiday Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Christmas Day, Republic Day"
                  value={newHolidayName}
                  onChange={(e) => setNewHolidayName(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-xs font-medium"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-lg text-xs transition shadow-xs flex items-center justify-center"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Holiday
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px]">
                <tr>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Holiday Name</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {publicHolidays.map((h) => (
                  <tr key={h.date} className="hover:bg-slate-50/70 transition">
                    <td className="py-2 px-4 font-mono font-bold text-slate-800">
                      {h.date}
                    </td>
                    <td className="py-2 px-4 font-semibold text-slate-900">
                      {h.name}
                    </td>
                    <td className="py-2 px-4 text-right">
                      <button
                        onClick={() => handleRemoveHoliday(h.date)}
                        className="text-rose-600 hover:text-rose-800 p-1 rounded hover:bg-rose-50 transition"
                        title="Remove holiday"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
