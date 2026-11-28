import React from 'react';
import {
  X,
  Bell,
  CheckCircle,
  AlertTriangle,
  Clock,
  Send,
  Trash2,
  ExternalLink,
  MessageSquare,
  Mail,
} from 'lucide-react';
import { RosterChangeNotification } from '../types';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: RosterChangeNotification[];
  onClearAll: () => void;
  onMarkRead: (id: string) => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onClearAll,
  onMarkRead,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold">Published Roster Change Feed</h3>
                <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-semibold border border-amber-500/30">
                  {notifications.length} Updates
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Automated multi-channel notifications dispatched to affected specialists and pod leads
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
        <div className="p-6 overflow-y-auto flex-1 space-y-3">
          {notifications.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <Bell className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-700">No published changes yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Any modifications made to a published roster (approved leaves, shift swaps, backup assignments) will be logged here and dispatched to staff.
              </p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => onMarkRead(notif.id)}
                className={`p-4 rounded-xl border transition cursor-pointer space-y-1.5 ${
                  notif.read
                    ? 'bg-white border-slate-200 opacity-75'
                    : 'bg-amber-50/40 border-amber-300 ring-1 ring-amber-500/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <h4 className="text-xs font-bold text-slate-900">{notif.title}</h4>
                  </div>
                  <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono">
                    <Clock className="w-3 h-3" />
                    <span>{notif.timestamp}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {notif.message}
                </p>

                {/* Dispatch confirmation badges */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
                  <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200">
                    Date: {notif.date}
                  </span>
                  <div className="flex items-center space-x-2 text-emerald-700 font-semibold">
                    <span className="flex items-center space-x-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      <MessageSquare className="w-3 h-3 text-emerald-600" />
                      <span>Slack: #ops-announcements</span>
                    </span>
                    <span className="flex items-center space-x-1 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 text-blue-700">
                      <Mail className="w-3 h-3 text-blue-600" />
                      <span>Email Dispatched</span>
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              {notifications.filter((n) => !n.read).length} unread updates
            </span>
            <button
              onClick={onClearAll}
              className="text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center space-x-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Feed</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
