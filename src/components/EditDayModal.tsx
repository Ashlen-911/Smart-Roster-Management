import React, { useState } from 'react';
import { X, Calendar, User, Save, AlertCircle } from 'lucide-react';
import { ScheduleDayStatus, Employee } from '../types';

interface EditDayModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee;
  date: string;
  currentStatus: ScheduleDayStatus;
  currentNotes?: string;
  onSave: (employeeId: string, date: string, newStatus: ScheduleDayStatus, notes: string) => void;
}

export const EditDayModal: React.FC<EditDayModalProps> = ({
  isOpen,
  onClose,
  employee,
  date,
  currentStatus,
  currentNotes = '',
  onSave,
}) => {
  const [status, setStatus] = useState<ScheduleDayStatus>(currentStatus);
  const [notes, setNotes] = useState<string>(currentNotes);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(employee.id, date, status, notes);
    onClose();
  };

  const statusOptions: { value: ScheduleDayStatus; label: string; desc: string }[] = [
    { value: 'WORKING', label: 'Working Shift', desc: 'Active operational duty on assigned brand/process.' },
    { value: 'WEEKLY_OFF', label: 'Weekly Off', desc: 'Rotational or fixed weekly rest day.' },
    { value: 'PLANNED_LEAVE', label: 'Planned Leave', desc: 'Approved casual, medical, or annual time off.' },
    { value: 'COMP_OFF', label: 'Compensatory Off (Comp-Off)', desc: 'Earned rest day for previous holiday or surge shift.' },
    { value: 'PUBLIC_HOLIDAY', label: 'Public Holiday', desc: 'Designated company/gazetted holiday off.' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Edit Schedule Shift</h3>
              <p className="text-xs text-slate-400">Live operational change & re-planning</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-slate-500" />
              <div>
                <p className="text-xs font-bold text-slate-900">{employee.name}</p>
                <p className="text-[11px] text-slate-500">{employee.role.replace('_', ' ')} • {employee.email}</p>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold px-2 py-1 bg-white border border-slate-200 rounded text-slate-700">
              {date}
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Select Shift Status:
            </label>
            <div className="space-y-2">
              {statusOptions.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-start p-2.5 rounded-xl border cursor-pointer transition ${
                    status === opt.value
                      ? 'bg-emerald-50 border-emerald-400 ring-1 ring-emerald-500'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="shiftStatus"
                    value={opt.value}
                    checked={status === opt.value}
                    onChange={() => setStatus(opt.value)}
                    className="mt-0.5 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                  />
                  <div className="ml-2.5 text-xs">
                    <span className="font-bold text-slate-900">{opt.label}</span>
                    <p className="text-slate-500 text-[11px]">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Notes / Override Reason:
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Swapped rest day with peer, emergency dental leave, etc."
              rows={2}
              className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>

          <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-lg flex items-start space-x-2 text-[11px] text-amber-800">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Saving will immediately trigger live re-validation across all pod brands, process SLAs, and conflict detectors.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition"
            >
              <Save className="w-3.5 h-3.5 mr-1.5" />
              Save & Re-validate
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
