
import React from 'react';
import { Task, Priority, Column } from '../types';
import { StatusBadge } from './UI';
import { CheckSquare } from 'lucide-react';

interface ListViewProps {
  tasks: Task[];
  columns: Column[];
  onTaskUpdate: (task: Task) => void;
  onTaskClick: (task: Task) => void;
}

export const ListView: React.FC<ListViewProps> = ({ tasks, columns, onTaskUpdate, onTaskClick }) => {
  
  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>, task: Task) => {
    e.stopPropagation();
    onTaskUpdate({ ...task, status: e.target.value });
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>, task: Task) => {
    e.stopPropagation();
    onTaskUpdate({ ...task, priority: e.target.value as Priority });
  };

  const getStatusColor = (status: string) => {
      const col = columns.find(c => c.title === status);
      return col ? col.color : undefined;
  };

  return (
    <div className="w-full overflow-hidden border border-border rounded-lg bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="bg-surfaceHighlight text-zinc-400 font-medium border-b border-border">
          <tr>
            <th className="px-4 py-3 w-16">ID</th>
            <th className="px-4 py-3">Title</th>
            <th className="px-4 py-3 w-32">Status</th>
            <th className="px-4 py-3 w-32">Priority</th>
            <th className="px-4 py-3 w-32">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {tasks.map((task) => {
            const completedSubtasks = task.subtasks.filter(st => st.completed).length;
            
            return (
                <tr 
                    key={task.id} 
                    className="hover:bg-zinc-800/50 transition-colors group cursor-pointer"
                    onClick={() => onTaskClick(task)}
                >
                <td className="px-4 py-3 text-zinc-500 font-mono">#{task.id.slice(-4)}</td>
                <td className="px-4 py-3">
                    <div className="font-medium text-zinc-200 flex items-center gap-2">
                        {task.title}
                        {task.subtasks.length > 0 && (
                             <span className="flex items-center gap-1 text-[10px] text-zinc-500 bg-zinc-800/50 px-1.5 py-0.5 rounded">
                                <CheckSquare size={10} />
                                {completedSubtasks}/{task.subtasks.length}
                             </span>
                        )}
                    </div>
                    <div className="text-xs text-zinc-500 truncate max-w-md">{task.description}</div>
                </td>
                <td className="px-4 py-3">
                    <div className="relative inline-block">
                        <select 
                        className="bg-transparent text-xs text-zinc-400 border-none outline-none cursor-pointer hover:text-zinc-200 focus:bg-zinc-800 rounded px-1 appearance-none pr-4"
                        value={task.status}
                        onChange={(e) => handleStatusChange(e, task)}
                        onClick={(e) => e.stopPropagation()}
                        >
                        {columns.map(col => <option key={col.id} value={col.title} className="bg-zinc-900">{col.title}</option>)}
                        </select>
                        <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2">
                            <StatusBadge status={task.status} color={getStatusColor(task.status)} />
                        </span>
                    </div>
                </td>
                <td className="px-4 py-3">
                    <select 
                    className="bg-transparent text-xs text-zinc-400 border-none outline-none cursor-pointer hover:text-zinc-200 focus:bg-zinc-800 rounded px-1"
                    value={task.priority}
                    onChange={(e) => handlePriorityChange(e, task)}
                    onClick={(e) => e.stopPropagation()}
                    >
                    {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </td>
                <td className="px-4 py-3 text-zinc-500 text-xs">
                    {new Date(task.createdAt).toLocaleDateString()}
                </td>
                </tr>
            );
          })}
          {tasks.length === 0 && (
             <tr>
               <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                 No tasks found. Use the AI Planner to get started!
               </td>
             </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
