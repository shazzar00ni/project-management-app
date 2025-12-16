
import React, { useState } from 'react';
import { MoreHorizontal, Plus, Settings, Trash2 } from 'lucide-react';
import { Task, Column } from '../types';
import { PriorityBadge, Badge } from './UI';

interface BoardProps {
  tasks: Task[];
  columns: Column[];
  onTaskUpdate: (task: Task) => void;
  onTaskDelete: (taskId: string) => void;
  onOpenCreateTask: (status: string) => void;
  onTaskClick: (task: Task) => void;
  onOpenSettings: () => void;
}

export const Board: React.FC<BoardProps> = ({ 
  tasks, columns, onTaskUpdate, onTaskDelete, onOpenCreateTask, onTaskClick, onOpenSettings 
}) => {
  
  const getTasksByStatus = (status: string) => tasks.filter((t) => t.status === status);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find(t => t.id === taskId);
    if (task && task.status !== status) {
      onTaskUpdate({ ...task, status });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="flex flex-col h-full">
        {/* Helper for empty states or configuration */}
        <div className="flex justify-end mb-2 px-2">
            <button 
                onClick={onOpenSettings}
                className="text-xs flex items-center gap-1 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
                <Settings size={12} /> Customize Board
            </button>
        </div>

        <div className="flex h-full gap-6 overflow-x-auto pb-4 px-1">
        {columns.map((column) => (
            <div 
            key={column.id} 
            className="flex-shrink-0 w-80 flex flex-col gap-3"
            onDrop={(e) => handleDrop(e, column.title)}
            onDragOver={handleDragOver}
            >
            <div className="flex items-center justify-between px-1">
                <h3 className="font-medium text-zinc-400 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${column.color}`}></span>
                {column.title}
                <span className="bg-zinc-800 text-zinc-500 text-xs px-2 py-0.5 rounded-full">
                    {getTasksByStatus(column.title).length}
                </span>
                </h3>
                <button 
                onClick={() => onOpenCreateTask(column.title)}
                className="text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800 p-1 rounded transition-colors"
                title={`Add ${column.title} task`}
                >
                <Plus size={16} />
                </button>
            </div>

            <div className="flex-1 flex flex-col gap-3 min-h-[200px]">
                {getTasksByStatus(column.title).map((task) => (
                <TaskCard 
                    key={task.id} 
                    task={task} 
                    onUpdate={onTaskUpdate}
                    onDelete={() => onTaskDelete(task.id)}
                    onDragStart={handleDragStart}
                    onClick={() => onTaskClick(task)}
                />
                ))}
            </div>
            </div>
        ))}
        <div className="w-10 flex-shrink-0"></div> {/* Spacer */}
        </div>
    </div>
  );
};

interface TaskCardProps {
  task: Task;
  onUpdate: (task: Task) => void;
  onDelete: () => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onClick: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onUpdate, onDelete, onDragStart, onClick }) => {
  const [showMenu, setShowMenu] = useState(false);
  const completedSubtasks = task.subtasks.filter(st => st.completed).length;
  
  return (
    <div 
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onClick={onClick}
      className="group bg-surface border border-border rounded-lg p-4 shadow-sm hover:border-zinc-500 transition-colors cursor-pointer active:cursor-grabbing select-none relative"
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs text-zinc-500 font-mono">#{task.id.slice(-4)}</span>
        
        {/* Card Menu */}
        <div className="relative">
             <div className={`opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 ${showMenu ? 'opacity-100' : ''}`}>
                <button 
                    className="text-zinc-500 hover:text-zinc-300 p-0.5 rounded hover:bg-zinc-800"
                    onClick={(e) => {
                        e.stopPropagation();
                        setShowMenu(!showMenu);
                    }}
                >
                    <MoreHorizontal size={14} />
                </button>
             </div>
             
             {showMenu && (
                 <>
                    <div className="fixed inset-0 z-10" onClick={(e) => { e.stopPropagation(); setShowMenu(false); }} />
                    <div className="absolute right-0 top-full mt-1 w-32 bg-zinc-800 border border-zinc-700 rounded shadow-lg z-20 py-1 flex flex-col">
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete();
                            }}
                            className="text-left px-3 py-2 text-xs text-red-400 hover:bg-zinc-700/50 flex items-center gap-2"
                        >
                            <Trash2 size={12} /> Delete
                        </button>
                    </div>
                 </>
             )}
        </div>
      </div>
      
      <h4 className="text-sm font-medium text-zinc-200 mb-2 leading-tight">
        {task.title}
      </h4>

      <div className="flex flex-wrap gap-1 mb-3">
        {task.tags.map(tag => (
          <Badge key={tag} className="bg-zinc-800/50 text-zinc-500 text-[10px] border border-zinc-700/50">
            {tag}
          </Badge>
        ))}
      </div>

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
        <div className="flex items-center gap-3">
            <PriorityBadge priority={task.priority} />
            {task.subtasks.length > 0 && (
                <div className="flex items-center gap-1 text-xs text-zinc-500">
                   {completedSubtasks}/{task.subtasks.length}
                </div>
            )}
        </div>
        
        <div className="flex items-center gap-2">
          {task.assignee && (
             <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-[9px] font-bold text-white">
               {task.assignee.charAt(0)}
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
