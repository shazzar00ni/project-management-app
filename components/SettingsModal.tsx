
import React, { useState } from 'react';
import { X, User, Settings as SettingsIcon, Database, Shield, LogOut, Download } from 'lucide-react';
import { Button } from './UI';
import { Task } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBoardCustomization: () => void;
  onResetData: () => void;
  tasks: Task[];
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, onClose, onOpenBoardCustomization, onResetData, tasks
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'profile' | 'data'>('general');

  if (!isOpen) return null;

  const handleExportCSV = () => {
    const headers = ['ID', 'Title', 'Status', 'Priority', 'Assignee', 'Created At', 'Due Date', 'Tags', 'Description'];
    
    const rows = tasks.map(task => [
      task.id,
      `"${task.title.replace(/"/g, '""')}"`, // Escape quotes
      `"${task.status}"`,
      task.priority,
      task.assignee || '',
      new Date(task.createdAt).toISOString(),
      task.dueDate ? new Date(task.dueDate).toISOString() : '',
      `"${task.tags.join(', ')}"`,
      `"${(task.description || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `orbit_tasks_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-surface border border-border rounded-xl shadow-2xl overflow-hidden flex h-[500px]">
        
        {/* Sidebar */}
        <div className="w-48 bg-surfaceHighlight/30 border-r border-border flex flex-col p-4">
            <h2 className="text-lg font-semibold text-zinc-100 mb-6 flex items-center gap-2">
                <SettingsIcon size={20} /> Settings
            </h2>
            
            <nav className="space-y-1 flex-1">
                <button 
                    onClick={() => setActiveTab('general')}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'general' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'}`}
                >
                    <SettingsIcon size={16} /> General
                </button>
                <button 
                    onClick={() => setActiveTab('profile')}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'profile' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'}`}
                >
                    <User size={16} /> Profile
                </button>
                <button 
                    onClick={() => setActiveTab('data')}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'data' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'}`}
                >
                    <Database size={16} /> Data
                </button>
            </nav>

            <div className="pt-4 border-t border-border">
                <div className="text-xs text-zinc-600">Version 1.0.0</div>
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col bg-surface">
            <div className="p-4 border-b border-border flex justify-between items-center bg-surfaceHighlight/50">
                <h3 className="font-medium text-zinc-200 capitalize">{activeTab}</h3>
                <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
                    <X size={18} />
                </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
                {activeTab === 'general' && (
                    <div className="space-y-6">
                        <div>
                            <h4 className="text-sm font-medium text-zinc-100 mb-2">Appearance</h4>
                            <div className="p-4 rounded-lg border border-border bg-zinc-900/50">
                                <label className="flex items-center gap-2 text-sm text-zinc-400 cursor-not-allowed opacity-70">
                                    <input type="checkbox" checked disabled className="rounded border-zinc-700 bg-zinc-800" />
                                    Dark Mode (Always On)
                                </label>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-medium text-zinc-100 mb-2">Workspace</h4>
                            <div className="p-4 rounded-lg border border-border bg-zinc-900/50 space-y-4">
                                <p className="text-xs text-zinc-400">Manage your board columns and statuses.</p>
                                <Button onClick={onOpenBoardCustomization} variant="secondary">
                                    Customize Board Columns
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'profile' && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xl font-bold text-white shadow-lg">
                                DU
                            </div>
                            <div>
                                <h4 className="text-lg font-medium text-zinc-100">Demo User</h4>
                                <p className="text-sm text-zinc-500">demo@example.com</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                             <div>
                                <label className="block text-xs font-medium text-zinc-400 mb-1">Display Name</label>
                                <input type="text" value="Demo User" readOnly className="w-full bg-zinc-900 border border-zinc-700 rounded p-2 text-sm text-zinc-500" />
                             </div>
                             <div>
                                <label className="block text-xs font-medium text-zinc-400 mb-1">Email</label>
                                <input type="email" value="demo@example.com" readOnly className="w-full bg-zinc-900 border border-zinc-700 rounded p-2 text-sm text-zinc-500" />
                             </div>
                        </div>

                        <div className="pt-4">
                             <Button variant="ghost" className="text-red-400 hover:text-red-300 hover:bg-red-500/10" icon={LogOut}>
                                 Sign Out
                             </Button>
                        </div>
                    </div>
                )}

                {activeTab === 'data' && (
                    <div className="space-y-6">
                        <div>
                            <h4 className="text-sm font-medium text-zinc-100 mb-2">Export Data</h4>
                            <div className="p-4 rounded-lg border border-border bg-zinc-900/50 space-y-3">
                                <p className="text-xs text-zinc-400">Download all your tasks as a CSV file for external analysis or backup.</p>
                                <Button onClick={handleExportCSV} variant="secondary" icon={Download}>
                                    Export Tasks to CSV
                                </Button>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-medium text-red-400 mb-2">Danger Zone</h4>
                            <div className="p-4 rounded-lg border border-red-500/20 bg-red-500/5 space-y-4">
                                <div className="flex items-start gap-3">
                                    <Shield className="text-red-500 mt-1" size={20} />
                                    <div>
                                        <h4 className="text-sm font-medium text-red-400">Reset Application</h4>
                                        <p className="text-xs text-red-400/70 mt-1">
                                            Resetting data will clear all tasks, projects, and custom columns stored in your local browser storage. This action cannot be undone.
                                        </p>
                                    </div>
                                </div>
                                <Button onClick={() => {
                                    if (window.confirm("Are you sure? This will wipe all your data!")) {
                                        onResetData();
                                    }
                                }} variant="danger">
                                    Reset All Data
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};
