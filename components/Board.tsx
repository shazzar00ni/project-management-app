import React from 'react';
import { MoreHorizontal, Plus, Calendar, UserCircle, CheckSquare } from 'lucide-react';
import { Task, Status, Priority } from '../types';
import { StatusBadge, PriorityBadge, Badge } from './UI';

interface BoardProps {
  tasks: Task[];
  onTaskUpdate: (task: Task) => void;
  onTaskDelete: (taskId: string) => void;
  onOpenCreateTask: (status: Status) => void;
  onTaskClick: (task: Task) => void;
}

const COLUMNS = [Status.TODO, Status.IN_PROGRESS, Status.DONE];

export const Board: React.FC<BoardProps> = ({ tasks, onTaskUpdate, onTaskDelete, onOpenCreateTask, onTaskClick }) => {
  
  const getTasksByStatus = (status: Status) => tasks.filter((t) => t.status === status);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e: React.DragEvent, status: Status) => {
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
    <div className="flex h-full gap-6 overflow-x-auto pb-4">
      {COLUMNS.map((status) => (
        <div 
          key={status} 
          className="flex-shrink-0 w-80 flex flex-col gap-3"
          onDrop={(e) => handleDrop(e, status)}
          onDragOver={handleDragOver}
        >
          <div className="flex items-center justify-between px-1">
            <h3 className="font-medium text-zinc-400 flex items-center gap-2">
              {status}
              <span className="bg-zinc-800 text-zinc-500 text-xs px-2 py-0.5 rounded-full">
                {getTasksByStatus(status).length}
              </span>
            </h3>
            <button 
              onClick={() => onOpenCreateTask(status)}
              className="text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800 p-1 rounded transition-colors"
              title={`Add ${status} task`}
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="flex-1 flex flex-col gap-3 min-h-[200px]">
            {getTasksByStatus(status).map((task) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                onUpdate={onTaskUpdate}
                onDragStart={handleDragStart}
                onClick={() => onTaskClick(task)}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

interface TaskCardProps {
  task: Task;
  onUpdate: (task: Task) => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onClick: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onUpdate, onDragStart, onClick }) => {
  const completedSubtasks = task.subtasks.filter(st => st.completed).length;
  
  return (
    <div 
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onClick={onClick}
      className="group bg-surface border border-border rounded-lg p-4 shadow-sm hover:border-zinc-500 transition-colors cursor-pointer active:cursor-grabbing select-none"
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs text-zinc-500 font-mono">#{task.id.slice(-4)}</span>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
          <button className="text-zinc-500 hover:text-zinc-300">
             <MoreHorizontal size={14} />
          </button>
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
                <div className="flex items-center gap-1 text-xs text-zinc-500" title="Subtasks">
                    <CheckSquare size={12} />
                    <span>{completedSubtasks}/{task.subtasks.length}</span>
                </div>
            )}
        </div>
        
        <div className="flex items-center gap-2">
          {task.assignee && (
             <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-[9px] font-bold text-white">
               {task.assignee.charAt(0)}
             </div>
          )}
          {!task.assignee && (
            <UserCircle size={16} className="text-zinc-600" />
          )}
        </div>
      </div>
    </div>
  );
};