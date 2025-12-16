
import React, { useState, useMemo } from 'react';
import { Task, Priority, Column } from '../types';
import { StatusBadge } from './UI';
import { CheckSquare, ArrowUp, ArrowDown, ArrowUpDown, Calendar } from 'lucide-react';

interface ListViewProps {
  tasks: Task[];
  columns: Column[];
  onTaskUpdate: (task: Task) => void;
  onTaskClick: (task: Task) => void;
}

type SortKey = 'id' | 'title' | 'status' | 'priority' | 'createdAt' | 'dueDate';
type SortDirection = 'asc' | 'desc';

interface SortConfig {
  key: SortKey;
  direction: SortDirection;
}

export const ListView: React.FC<ListViewProps> = ({ tasks, columns, onTaskUpdate, onTaskClick }) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'createdAt', direction: 'desc' });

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

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedTasks = useMemo(() => {
    let sortableTasks = [...tasks];
    
    sortableTasks.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        // Priority Sorting
        if (sortConfig.key === 'priority') {
             const priorityWeight: Record<Priority, number> = {
                [Priority.URGENT]: 5,
                [Priority.HIGH]: 4,
                [Priority.MEDIUM]: 3,
                [Priority.LOW]: 2,
                [Priority.NO_PRIORITY]: 1
             };
             const weightA = priorityWeight[a.priority] || 0;
             const weightB = priorityWeight[b.priority] || 0;
             if (weightA < weightB) return sortConfig.direction === 'asc' ? -1 : 1;
             if (weightA > weightB) return sortConfig.direction === 'asc' ? 1 : -1;
             return 0;
        }

        // Handle Status Sorting (by index in columns array if possible, else string)
        if (sortConfig.key === 'status') {
            const indexA = columns.findIndex(c => c.title === a.status);
            const indexB = columns.findIndex(c => c.title === b.status);
            // If both found in columns, sort by column order
            if (indexA !== -1 && indexB !== -1) {
                if (indexA < indexB) return sortConfig.direction === 'asc' ? -1 : 1;
                if (indexA > indexB) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            }
            // Fallback to string comparison
        }
        
        // Handle undefined values (e.g. dueDate)
        // We generally want undefined values to appear at the end for DESC, and end for ASC? 
        // Or start? Let's say undefined is "infinity" or "zero" depending on context.
        // For dates, usually undefined means "no due date", so maybe put at bottom.
        if (aValue === undefined && bValue === undefined) return 0;
        if (aValue === undefined) return 1; 
        if (bValue === undefined) return -1;

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });

    return sortableTasks;
  }, [tasks, sortConfig, columns]);

  const SortHeader: React.FC<{ label: string; sortKey: SortKey; className?: string }> = ({ label, sortKey, className = '' }) => {
     const isActive = sortConfig.key === sortKey;
     return (
         <th 
            className={`px-4 py-3 cursor-pointer hover:bg-zinc-800/50 transition-colors select-none group ${className}`}
            onClick={() => requestSort(sortKey)}
         >
            <div className="flex items-center gap-1 text-zinc-400 group-hover:text-zinc-200">
                {label}
                <span className={`transition-opacity ${isActive ? 'opacity-100 text-indigo-400' : 'opacity-0 group-hover:opacity-30'}`}>
                    {isActive ? (
                        sortConfig.direction === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                    ) : (
                        <ArrowUpDown size={12} />
                    )}
                </span>
            </div>
         </th>
     );
  };

  return (
    <div className="w-full overflow-hidden border border-border rounded-lg bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="bg-surfaceHighlight font-medium border-b border-border">
          <tr>
            <SortHeader label="ID" sortKey="id" className="w-20" />
            <SortHeader label="Title" sortKey="title" />
            <SortHeader label="Status" sortKey="status" className="w-32" />
            <SortHeader label="Priority" sortKey="priority" className="w-28" />
            <SortHeader label="Due Date" sortKey="dueDate" className="w-28" />
            <SortHeader label="Created" sortKey="createdAt" className="w-28" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sortedTasks.map((task) => {
            const completedSubtasks = task.subtasks.filter(st => st.completed).length;
            
            return (
                <tr 
                    key={task.id} 
                    className="hover:bg-zinc-800/50 transition-colors group cursor-pointer"
                    onClick={() => onTaskClick(task)}
                >
                <td className="px-4 py-3 text-zinc-500 font-mono text-xs">#{task.id.slice(-4)}</td>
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
                    {task.description && <div className="text-xs text-zinc-500 truncate max-w-md mt-0.5">{task.description}</div>}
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
                <td className="px-4 py-3 text-zinc-400 text-xs">
                    {task.dueDate ? (
                        <span className={`flex items-center gap-1 ${task.dueDate < Date.now() ? 'text-red-400' : ''}`}>
                            <Calendar size={12} className="opacity-70" />
                            {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                    ) : <span className="text-zinc-600">-</span>}
                </td>
                <td className="px-4 py-3 text-zinc-500 text-xs">
                    {new Date(task.createdAt).toLocaleDateString()}
                </td>
                </tr>
            );
          })}
          {sortedTasks.length === 0 && (
             <tr>
               <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                 No tasks found. Use the AI Planner to get started!
               </td>
             </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};
