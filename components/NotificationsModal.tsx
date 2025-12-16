
import React from 'react';
import { X, Bell, CheckCircle, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { Notification } from '../types';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({ isOpen, onClose, notifications }) => {
  if (!isOpen) return null;

  const getIcon = (type: Notification['type']) => {
    switch(type) {
        case 'success': return <CheckCircle size={16} className="text-emerald-500" />;
        case 'warning': return <AlertTriangle size={16} className="text-amber-500" />;
        case 'error': return <AlertCircle size={16} className="text-red-500" />;
        default: return <Info size={16} className="text-blue-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 sm:p-6 pointer-events-none">
      <div className="w-full max-w-sm bg-surface border border-border rounded-xl shadow-2xl overflow-hidden pointer-events-auto animate-in slide-in-from-right-5 duration-200">
        <div className="p-4 border-b border-border flex justify-between items-center bg-surfaceHighlight/50">
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-zinc-400" />
            <h2 className="font-semibold text-zinc-100 text-sm">Notifications</h2>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X size={16} />
          </button>
        </div>
        
        <div className="max-h-[400px] overflow-y-auto">
           {notifications.length === 0 ? (
               <div className="p-8 text-center text-zinc-500 text-sm">
                   No new notifications.
               </div>
           ) : (
               <div className="divide-y divide-border">
                   {notifications.map(note => (
                       <div key={note.id} className={`p-4 flex gap-3 hover:bg-zinc-800/30 transition-colors ${!note.read ? 'bg-zinc-800/10' : ''}`}>
                           <div className="mt-0.5 flex-shrink-0">
                               {getIcon(note.type)}
                           </div>
                           <div className="flex-1 min-w-0">
                               <div className="flex justify-between items-start mb-0.5">
                                   <h4 className={`text-sm font-medium ${!note.read ? 'text-zinc-100' : 'text-zinc-400'}`}>{note.title}</h4>
                                   <span className="text-[10px] text-zinc-600 whitespace-nowrap ml-2">{note.time}</span>
                               </div>
                               <p className="text-xs text-zinc-500 leading-relaxed">{note.message}</p>
                           </div>
                       </div>
                   ))}
               </div>
           )}
        </div>
        
        <div className="p-3 border-t border-border bg-surfaceHighlight/20 text-center">
            <button className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                Mark all as read
            </button>
        </div>
      </div>
    </div>
  );
};
