
import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { Button } from './UI';
import { Priority, Task, Column } from '../types';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'projectId'>) => void;
  initialStatus: string;
  columns: Column[];
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ 
  isOpen, onClose, onSubmit, initialStatus, columns
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<string>(initialStatus);
  const [priority, setPriority] = useState<Priority>(Priority.NO_PRIORITY);
  const [tags, setTags] = useState('');

  // Reset form when opening with new initialStatus
  useEffect(() => {
    if (isOpen) {
        setStatus(initialStatus);
        setTitle('');
        setDescription('');
        setPriority(Priority.NO_PRIORITY);
        setTags('');
    }
  }, [isOpen, initialStatus]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
        title,
        description,
        status,
        priority,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        subtasks: [],
        attachments: []
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-4 border-b border-border flex justify-between items-center bg-surfaceHighlight/50">
          <h2 className="font-semibold text-zinc-100">Create New Issue</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X size={18} />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Title</label>
            <input
              type="text"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-md p-2 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              onKeyDown={(e) => {
                if(e.key === 'Enter' && !e.shiftKey) {
                   e.preventDefault(); 
                   handleSubmit();
                }
              }}
            />
          </div>

          <div>
             <label className="block text-xs font-medium text-zinc-400 mb-1">Description</label>
             <textarea
               className="w-full h-24 bg-zinc-900 border border-zinc-700 rounded-md p-2 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm resize-none"
               placeholder="Add a more detailed description..."
               value={description}
               onChange={(e) => setDescription(e.target.value)}
             />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="block text-xs font-medium text-zinc-400 mb-1">Status</label>
               <select 
                 className="w-full bg-zinc-900 border border-zinc-700 rounded-md p-2 text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                 value={status}
                 onChange={(e) => setStatus(e.target.value)}
               >
                 {columns.map(c => <option key={c.id} value={c.title}>{c.title}</option>)}
               </select>
            </div>
            <div>
               <label className="block text-xs font-medium text-zinc-400 mb-1">Priority</label>
               <select 
                 className="w-full bg-zinc-900 border border-zinc-700 rounded-md p-2 text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                 value={priority}
                 onChange={(e) => setPriority(e.target.value as Priority)}
               >
                 {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
               </select>
            </div>
          </div>
          
          <div>
             <label className="block text-xs font-medium text-zinc-400 mb-1">Tags (comma separated)</label>
             <input
               type="text"
               className="w-full bg-zinc-900 border border-zinc-700 rounded-md p-2 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm"
               placeholder="frontend, bug, v1"
               value={tags}
               onChange={(e) => setTags(e.target.value)}
             />
          </div>
        </div>

        <div className="p-4 bg-surfaceHighlight/30 flex justify-end gap-2 border-t border-border">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={!title.trim()} icon={Check}>
            Create Issue
          </Button>
        </div>
      </div>
    </div>
  );
};
