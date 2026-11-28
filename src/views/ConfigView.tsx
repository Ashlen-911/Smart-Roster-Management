import React, { useState } from 'react';
import {
  Brand,
  Employee,
  Pod,
  Assignment,
  EmployeeAvailability,
  PublicHoliday,
  ProcessType,
  OperatingCalendarType,
  PROCESS_LABELS,
  AssignmentRole,
  DayOfWeek,
  DAYS_OF_WEEK,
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
  Building,
  Layers,
  Sparkles,
} from 'lucide-react';

interface ConfigViewProps {
  pods: Pod[];
  brands: Brand[];
  employees: Employee[];
  assignments: Assignment[];
  availabilities: EmployeeAvailability[];
  publicHolidays: PublicHoliday[];
  onUpdatePods: (pods: Pod[]) => void;
  onUpdateBrands: (brands: Brand[]) => void;
  onUpdateEmployees: (employees: Employee[]) => void;
  onUpdateAssignments: (assignments: Assignment[]) => void;
  onUpdateAvailabilities: (availabilities: EmployeeAvailability[]) => void;
  onUpdatePublicHolidays: (holidays: PublicHoliday[]) => void;
}

export const ConfigView: React.FC<ConfigViewProps> = ({
  pods,
  brands,
  employees,
  assignments,
  availabilities,
  publicHolidays,
  onUpdatePods,
  onUpdateBrands,
  onUpdateEmployees,
  onUpdateAssignments,
  onUpdateAvailabilities,
  onUpdatePublicHolidays,
}) => {
  const [activeTab, setActiveTab] = useState<
    'brands' | 'pods' | 'employees' | 'assignments' | 'leaves' | 'rules' | 'holidays'
  >('brands');

  // Form states for Brand
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandPodId, setNewBrandPodId] = useState(pods[0]?.id || '');
  const [newBrandTier, setNewBrandTier] = useState<'DEDICATED_SINGLE_STAFF' | 'HIGH_VOLUME_MULTI_STAFF'>(
    'DEDICATED_SINGLE_STAFF'
  );
  const [newBrandProcess, setNewBrandProcess] = useState<ProcessType>('CUSTOMER_SUPPORT');
  const [newBrandCalendar, setNewBrandCalendar] = useState<OperatingCalendarType>('ALL_365');
  const [newBrandMinStaff, setNewBrandMinStaff] = useState<number>(1);
  const [newBrandDesc, setNewBrandDesc] = useState('');

  // Form states for Pod
  const [newPodName, setNewPodName] = useState('');
  const [newPodLeadId, setNewPodLeadId] = useState(employees[0]?.id || '');
  const [newPodDesc, setNewPodDesc] = useState('');

  // Form states for Employee
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpPodId, setNewEmpPodId] = useState(pods[0]?.id || '');
  const [newEmpRole, setNewEmpRole] = useState<'SPECIALIST' | 'SENIOR_SPECIALIST' | 'POD_LEAD' | 'ASSOCIATE'>('SPECIALIST');
  const [newEmpPref, setNewEmpPref] = useState<DayOfWeek>('SUNDAY');
  const [newEmpSkill, setNewEmpSkill] = useState<ProcessType>('CUSTOMER_SUPPORT');

  // Form states for Assignment
  const [newAsgEmpId, setNewAsgEmpId] = useState(employees[0]?.id || '');
  const [newAsgBrandId, setNewAsgBrandId] = useState(brands[0]?.id || '');
  const [newAsgProcess, setNewAsgProcess] = useState<ProcessType>('CUSTOMER_SUPPORT');
  const [newAsgRole, setNewAsgRole] = useState<AssignmentRole>('PRIMARY');
  const [newAsgFTE, setNewAsgFTE] = useState<number>(1.0);

  // Form states for Leave
  const [newLeaveEmpId, setNewLeaveEmpId] = useState(employees[0]?.id || '');
  const [newLeaveDate, setNewLeaveDate] = useState('2026-11-15');
  const [newLeaveType, setNewLeaveType] = useState<'PLANNED_LEAVE' | 'COMP_OFF'>('PLANNED_LEAVE');
  const [newLeaveReason, setNewLeaveReason] = useState('');

  // Form states for Holiday
  const [newHolidayDate, setNewHolidayDate] = useState('2026-11-28');
  const [newHolidayName, setNewHolidayName] = useState('');

  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(null), 3000);
  };

  const employeeMap = new Map<string, Employee>();
  for (const emp of employees) employeeMap.set(emp.id, emp);

  const brandMap = new Map<string, Brand>();
  for (const b of brands) brandMap.set(b.id, b);

  const podMap = new Map<string, Pod>();
  for (const p of pods) podMap.set(p.id, p);

  // Add Brand
  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName) return;

    const brandId = `brand-${Date.now()}`;
    const newBrand: Brand = {
      id: brandId,
      name: newBrandName,
      podId: newBrandPodId || pods[0]?.id || 'pod-1',
      tier: newBrandTier,
      description: newBrandDesc || `${newBrandName} D2C partner account.`,
      processConfigs: [
        {
          id: `cfg-${brandId}-1`,
          brandId,
          processType: newBrandProcess,
          operatingCalendarType: newBrandCalendar,
          minDailyStaff: newBrandMinStaff,
          dailyShiftHours: 8,
        },
      ],
    };

    onUpdateBrands([...brands, newBrand]);
    setNewBrandName('');
    setNewBrandDesc('');
    showNotification(`New Brand "${newBrand.name}" registered and operating calendar scheduled!`);
  };

  const handleRemoveBrand = (id: string) => {
    onUpdateBrands(brands.filter((b) => b.id !== id));
    showNotification('Brand removed from roster and schedule recalculated.');
  };

  // Add Pod
  const handleAddPod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPodName) return;

    const newPod: Pod = {
      id: `pod-${Date.now()}`,
      name: newPodName,
      leadEmployeeId: newPodLeadId,
      description: newPodDesc || `Operations Pod managing dedicated and scaled D2C accounts.`,
    };

    onUpdatePods([...pods, newPod]);
    setNewPodName('');
    setNewPodDesc('');
    showNotification(`Pod "${newPod.name}" created successfully!`);
  };

  const handleRemovePod = (id: string) => {
    if (pods.length <= 1) {
      alert('Cannot delete the last remaining pod.');
      return;
    }
    onUpdatePods(pods.filter((p) => p.id !== id));
    showNotification('Pod removed and specialists re-allocated.');
  };

  // Add Employee
  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName) return;

    const newEmployee: Employee = {
      id: `emp-user-${Date.now()}`,
      name: newEmpName,
      email: newEmpEmail || `${newEmpName.toLowerCase().replace(/\s+/g, '.')}@datastraw.io`,
      podId: newEmpPodId || pods[0]?.id || 'pod-1',
      role: newEmpRole,
      weeklyOffPreference: newEmpPref,
      skills: [newEmpSkill],
      isBackupEligible: true,
      maxDailyHours: 8,
    };

    onUpdateEmployees([...employees, newEmployee]);
    setNewEmpName('');
    setNewEmpEmail('');
    showNotification(`Specialist "${newEmployee.name}" onboarded into ${podMap.get(newEmployee.podId)?.name.split('—')[0] || 'Pod'}!`);
  };

  // Add Assignment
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
    showNotification('New staff assignment created and live re-validated!');
  };

  const handleRemoveAssignment = (id: string) => {
    onUpdateAssignments(assignments.filter((a) => a.id !== id));
    showNotification('Assignment unlinked and schedule re-validated!');
  };

  // Add Leave with instant auto-regeneration
  const handleAddLeave = (e: React.FormEvent) => {
    e.preventDefault();
    const newAvail: EmployeeAvailability = {
      id: `avail-user-${Date.now()}`,
      employeeId: newLeaveEmpId,
      date: newLeaveDate,
      type: newLeaveType,
      reason: newLeaveReason || (newLeaveType === 'COMP_OFF' ? 'Comp-off rest day' : 'Approved leave'),
      status: 'APPROVED',
    };
    onUpdateAvailabilities([...availabilities, newAvail]);
    setNewLeaveReason('');
    showNotification(`Approved ${newLeaveType} registered! Roster automatically regenerated with backup checks.`);
  };

  const handleRemoveLeave = (id: string) => {
    onUpdateAvailabilities(availabilities.filter((a) => a.id !== id));
    showNotification('Leave record deleted and roster re-calculated!');
  };

  // Add Holiday
  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolidayName) return;
    const newHol: PublicHoliday = {
      date: newHolidayDate,
      name: newHolidayName,
    };
    onUpdatePublicHolidays([...publicHolidays, newHol]);
    setNewHolidayName('');
    showNotification('Public holiday registered and calendar updated!');
  };

  const handleRemoveHoliday = (date: string) => {
    onUpdatePublicHolidays(publicHolidays.filter((h) => h.date !== date));
    showNotification('Public holiday removed!');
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
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs flex items-center space-x-2 animate-in fade-in duration-200 shadow-2xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{savedBanner}</span>
        </div>
      )}

      {/* Settings Navigation Tabs Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-1 flex flex-wrap gap-1">
        <button
          onClick={() => setActiveTab('brands')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition min-w-[120px] ${
            activeTab === 'brands' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Brands ({brands.length})
        </button>
        <button
          onClick={() => setActiveTab('pods')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition min-w-[100px] ${
            activeTab === 'pods' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Pods ({pods.length})
        </button>
        <button
          onClick={() => setActiveTab('employees')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition min-w-[120px] ${
            activeTab === 'employees' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Specialists ({employees.length})
        </button>
        <button
          onClick={() => setActiveTab('assignments')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition min-w-[130px] ${
            activeTab === 'assignments' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Assignments ({assignments.length})
        </button>
        <button
          onClick={() => setActiveTab('leaves')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition min-w-[120px] ${
            activeTab === 'leaves' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Leaves & Comp-Offs ({availabilities.length})
        </button>
        <button
          onClick={() => setActiveTab('rules')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition min-w-[120px] ${
            activeTab === 'rules' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          SLA Operating Rules
        </button>
        <button
          onClick={() => setActiveTab('holidays')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition min-w-[110px] ${
            activeTab === 'holidays' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Holidays ({publicHolidays.length})
        </button>
      </div>

      {/* TAB 1: BRANDS DYNAMIC MANAGEMENT */}
      {activeTab === 'brands' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
              <Plus className="w-4 h-4 mr-1 text-emerald-600" />
              Add Partner Brand Dynamically
            </h3>
            <form onSubmit={handleAddBrand} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Brand Name:</label>
                <input
                  type="text"
                  placeholder="e.g. Foxtale Skincare, Blissclub"
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Assigned Pod:</label>
                <select
                  value={newBrandPodId}
                  onChange={(e) => setNewBrandPodId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                >
                  {pods.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Staffing Model Tier:</label>
                <select
                  value={newBrandTier}
                  onChange={(e) => setNewBrandTier(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                >
                  <option value="DEDICATED_SINGLE_STAFF">Dedicated Single-Staff (80% Model)</option>
                  <option value="HIGH_VOLUME_MULTI_STAFF">High-Volume Multi-Staff (20% Model)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Initial Process Config:</label>
                <select
                  value={newBrandProcess}
                  onChange={(e) => setNewBrandProcess(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                >
                  {Object.entries(PROCESS_LABELS).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Operating Calendar:</label>
                  <select
                    value={newBrandCalendar}
                    onChange={(e) => setNewBrandCalendar(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-[11px]"
                  >
                    <option value="ALL_365">365-Day Operations</option>
                    <option value="DAILY_EXCEPT_PUBLIC_HOLIDAYS">Daily (Public Holidays Off)</option>
                    <option value="MON_SAT_EXCEPT_HOLIDAYS">Mon-Sat (Sun & Hol Off)</option>
                    <option value="MON_FRI_EXCEPT_HOLIDAYS">Mon-Fri (Weekdays Only)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Min Staff / Day:</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={newBrandMinStaff}
                    onChange={(e) => setNewBrandMinStaff(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-2xs transition"
              >
                Create Brand & Operating Rule
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Partner Brands Catalog ({brands.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {brands.map((b) => (
                <div key={b.id} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900">{b.name}</span>
                      <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.2 rounded font-semibold">
                        {podMap.get(b.podId)?.name.split('—')[0] || 'Pod'}
                      </span>
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.2 rounded font-semibold">
                        {b.tier === 'DEDICATED_SINGLE_STAFF' ? 'Dedicated' : 'Multi-Staff'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{b.description}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveBrand(b.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PODS DYNAMIC MANAGEMENT */}
      {activeTab === 'pods' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
              <Plus className="w-4 h-4 mr-1 text-emerald-600" />
              Create Operations Pod
            </h3>
            <form onSubmit={handleAddPod} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Pod Name:</label>
                <input
                  type="text"
                  placeholder="e.g. Pod Epsilon — Premium D2C"
                  value={newPodName}
                  onChange={(e) => setNewPodName(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Assigned Pod Lead:</label>
                <select
                  value={newPodLeadId}
                  onChange={(e) => setNewPodLeadId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.role.replace('_', ' ')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Description:</label>
                <textarea
                  rows={2}
                  value={newPodDesc}
                  onChange={(e) => setNewPodDesc(e.target.value)}
                  placeholder="Focus area, client brand tier, SLA targets..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-2xs transition"
              >
                Create Pod
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Operations Pods Directory ({pods.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {pods.map((p) => {
                const lead = employeeMap.get(p.leadEmployeeId);
                const memberCount = employees.filter((e) => e.podId === p.id).length;
                const brandCount = brands.filter((b) => b.podId === p.id).length;

                return (
                  <div key={p.id} className="p-4 flex items-center justify-between text-xs hover:bg-slate-50">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 text-sm">{p.name}</span>
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">
                          Lead: {lead?.name || 'Unassigned'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">{p.description}</p>
                      <div className="flex items-center space-x-3 mt-2 text-[10px] text-slate-400">
                        <span>{memberCount} Specialists</span>
                        <span>•</span>
                        <span>{brandCount} Assigned Brands</span>
                      </div>
                    </div>
                    {pods.length > 1 && (
                      <button
                        onClick={() => handleRemovePod(p.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SPECIALISTS DYNAMIC MANAGEMENT */}
      {activeTab === 'employees' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
              <Plus className="w-4 h-4 mr-1 text-emerald-600" />
              Onboard Specialist
            </h3>
            <form onSubmit={handleAddEmployee} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Full Name:</label>
                <input
                  type="text"
                  placeholder="e.g. Vikramaditya Sen"
                  value={newEmpName}
                  onChange={(e) => setNewEmpName(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email Address:</label>
                <input
                  type="email"
                  placeholder="vikram@datastraw.io"
                  value={newEmpEmail}
                  onChange={(e) => setNewEmpEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Pod:</label>
                  <select
                    value={newEmpPodId}
                    onChange={(e) => setNewEmpPodId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                  >
                    {pods.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name.split('—')[0]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Role:</label>
                  <select
                    value={newEmpRole}
                    onChange={(e) => setNewEmpRole(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5"
                  >
                    <option value="SPECIALIST">Specialist</option>
                    <option value="SENIOR_SPECIALIST">Senior Specialist</option>
                    <option value="ASSOCIATE">Associate</option>
                    <option value="POD_LEAD">Pod Lead</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Rest Day Preference:</label>
                  <select
                    value={newEmpPref}
                    onChange={(e) => setNewEmpPref(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5"
                  >
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Primary Skill:</label>
                  <select
                    value={newEmpSkill}
                    onChange={(e) => setNewEmpSkill(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5"
                  >
                    {Object.entries(PROCESS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.short}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-2xs transition"
              >
                Onboard Specialist
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Active Specialists Directory ({employees.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {employees.map((emp) => (
                <div key={emp.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900">{emp.name}</span>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-semibold">
                        {podMap.get(emp.podId)?.name.split('—')[0] || 'Pod'}
                      </span>
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded font-semibold">
                        {emp.role.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {emp.email} • Prefers: {emp.weeklyOffPreference}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ASSIGNMENTS */}
      {activeTab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
              <Plus className="w-4 h-4 mr-1 text-emerald-600" />
              Link Staff Assignment
            </h3>
            <form onSubmit={handleAddAssignment} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Specialist:</label>
                <select
                  value={newAsgEmpId}
                  onChange={(e) => setNewAsgEmpId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({podMap.get(e.podId)?.name.split('—')[0]})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Partner Brand:</label>
                <select
                  value={newAsgBrandId}
                  onChange={(e) => setNewAsgBrandId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Process Type:</label>
                <select
                  value={newAsgProcess}
                  onChange={(e) => setNewAsgProcess(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                >
                  {Object.entries(PROCESS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Role:</label>
                  <select
                    value={newAsgRole}
                    onChange={(e) => setNewAsgRole(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5"
                  >
                    <option value="PRIMARY">PRIMARY</option>
                    <option value="BACKUP">BACKUP</option>
                    <option value="SHARED">SHARED</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">FTE Allocation:</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="1.0"
                    value={newAsgFTE}
                    onChange={(e) => setNewAsgFTE(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-2xs transition"
              >
                Create Assignment
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Current Staff Assignments ({assignments.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {assignments.map((asg) => {
                const emp = employeeMap.get(asg.employeeId);
                const brand = brandMap.get(asg.brandId);
                const meta = PROCESS_LABELS[asg.processType] || { label: asg.processType, short: 'PRC' };

                return (
                  <div key={asg.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900">{emp?.name || 'Staff'}</span>
                        <span className="text-slate-400">→</span>
                        <span className="font-semibold text-slate-800">{brand?.name || 'Brand'}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-bold">
                          {asg.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {meta.label} • Allocated FTE: {asg.allocatedFTE}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveAssignment(asg.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: LEAVES & COMP-OFFS */}
      {activeTab === 'leaves' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
              <Plus className="w-4 h-4 mr-1 text-emerald-600" />
              Approve Leave or Comp-Off
            </h3>
            <form onSubmit={handleAddLeave} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Specialist:</label>
                <select
                  value={newLeaveEmpId}
                  onChange={(e) => setNewLeaveEmpId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Date:</label>
                <input
                  type="date"
                  value={newLeaveDate}
                  onChange={(e) => setNewLeaveDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Type:</label>
                <select
                  value={newLeaveType}
                  onChange={(e) => setNewLeaveType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                >
                  <option value="PLANNED_LEAVE">Planned Leave (Approved PTO)</option>
                  <option value="COMP_OFF">Compensatory Off (Comp-Off)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Approval Notes:</label>
                <input
                  type="text"
                  placeholder="e.g. Medical appointment, weekend surge comp-off"
                  value={newLeaveReason}
                  onChange={(e) => setNewLeaveReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-2xs transition"
              >
                Approve & Trigger Auto-Regeneration
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Approved Leaves & Comp-Off Records ({availabilities.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {availabilities.map((av) => {
                const emp = employeeMap.get(av.employeeId);
                return (
                  <div key={av.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900">{emp?.name || 'Staff'}</span>
                        <span className="font-mono text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded text-[10px]">
                          {av.date}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                            av.type === 'COMP_OFF'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {av.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{av.reason || 'Approved leave'}</p>
                    </div>
                    <button
                      onClick={() => handleRemoveLeave(av.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: OPERATING RULES */}
      {activeTab === 'rules' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Brand Operating Calendars & Minimum Staffing SLAs
            </h3>
            <span className="text-[11px] text-slate-500">
              Changes immediately re-evaluate coverage gaps across all days
            </span>
          </div>

          <div className="space-y-3">
            {brands.map((brand) => (
              <div key={brand.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 text-sm">{brand.name}</span>
                  <span className="text-[10px] font-semibold bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-600">
                    {podMap.get(brand.podId)?.name.split('—')[0]}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {brand.processConfigs.map((cfg) => {
                    const meta = PROCESS_LABELS[cfg.processType] || { label: cfg.processType, short: 'PRC' };

                    return (
                      <div key={cfg.id} className="p-3 bg-white rounded-lg border border-slate-200 text-xs space-y-2">
                        <span className="font-bold text-slate-900 block">{meta.label}</span>
                        <div>
                          <label className="text-[10px] text-slate-500 block mb-0.5">Operating Calendar:</label>
                          <select
                            value={cfg.operatingCalendarType}
                            onChange={(e) =>
                              handleRuleChange(
                                brand.id,
                                cfg.id,
                                e.target.value as OperatingCalendarType,
                                cfg.minDailyStaff
                              )
                            }
                            className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-[11px]"
                          >
                            <option value="ALL_365">365-Day Operations</option>
                            <option value="DAILY_EXCEPT_PUBLIC_HOLIDAYS">Daily (Holidays Off)</option>
                            <option value="MON_SAT_EXCEPT_HOLIDAYS">Mon-Sat (Sun/Hol Off)</option>
                            <option value="MON_FRI_EXCEPT_HOLIDAYS">Mon-Fri (Weekdays Only)</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-500 block mb-0.5">Min Staff / Day:</label>
                          <input
                            type="number"
                            min="1"
                            max="5"
                            value={cfg.minDailyStaff}
                            onChange={(e) =>
                              handleRuleChange(
                                brand.id,
                                cfg.id,
                                cfg.operatingCalendarType,
                                Number(e.target.value)
                              )
                            }
                            className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs"
                          />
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

      {/* TAB 7: HOLIDAYS */}
      {activeTab === 'holidays' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
              <Plus className="w-4 h-4 mr-1 text-emerald-600" />
              Add Public Holiday
            </h3>
            <form onSubmit={handleAddHoliday} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Holiday Name:</label>
                <input
                  type="text"
                  placeholder="e.g. Republic Day, Diwali"
                  value={newHolidayName}
                  onChange={(e) => setNewHolidayName(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Date:</label>
                <input
                  type="date"
                  value={newHolidayDate}
                  onChange={(e) => setNewHolidayDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-2xs transition"
              >
                Register Holiday
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Recognized Public Holidays ({publicHolidays.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {publicHolidays.map((h) => (
                <div key={h.date} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50">
                  <div className="flex items-center space-x-2.5">
                    <span className="font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold text-[11px]">
                      {h.date}
                    </span>
                    <span className="font-bold text-slate-900">{h.name}</span>
                  </div>
                  <button
                    onClick={() => handleRemoveHoliday(h.date)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
