
import React, { useState, useEffect, useRef } from 'react';
import { X, CheckSquare, Plus, Trash2, Calendar, Tag, UserCircle, Check, CalendarClock, Paperclip, ChevronRight, ChevronDown, FileIcon, Download, Flag } from 'lucide-react';
import { Task, Subtask, Priority, Attachment, Column } from '../types';
import { Button, StatusBadge, PriorityBadge, Badge } from './UI';
import { MOCK_USERS } from '../constants';

interface TaskDetailModalProps {
  task: Task;
  columns: Column[];
  onClose: () => void;
  onUpdate: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, columns, onClose, onUpdate, onDelete }) => {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  
  // Edit modes
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);

  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  
  // Track expanded subtasks for notes/attachments
  const [expandedSubtasks, setExpandedSubtasks] = useState<Set<string>>(new Set());
  
  // Track which subtask note is being edited
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // Refs for file inputs
  const taskFileInputRef = useRef<HTMLInputElement>(null);
  // We'll use a single hidden file input for subtasks and track which subtask triggered it
  const subtaskFileInputRef = useRef<HTMLInputElement>(null);
  const [activeSubtaskIdForUpload, setActiveSubtaskIdForUpload] = useState<string | null>(null);

  // Sync internal state if task prop changes (e.g. from background update), but only if not editing
  useEffect(() => {
    if (!isEditingTitle) setTitle(task.title);
    if (!isEditingDescription) setDescription(task.description);
  }, [task, isEditingTitle, isEditingDescription]);

  // Reset local state when switching tasks (in case modal stays open)
  useEffect(() => {
    setExpandedSubtasks(new Set());
    setEditingNoteId(null);
    setIsEditingTitle(false);
    setIsEditingDescription(false);
    setNewSubtaskTitle('');
  }, [task.id]);

  const handleSaveTitleDesc = () => {
    // Prevent saving empty title
    if (!title.trim()) {
        setTitle(task.title);
        return;
    }

    if (title !== task.title || description !== task.description) {
      onUpdate({ ...task, title, description });
    }
  };

  const toggleSubtask = (subtaskId: string) => {
    const updatedSubtasks = task.subtasks.map(st => 
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    onUpdate({ ...task, subtasks: updatedSubtasks });
  };

  const toggleSubtaskExpand = (subtaskId: string) => {
    const newExpanded = new Set(expandedSubtasks);
    if (newExpanded.has(subtaskId)) {
      newExpanded.delete(subtaskId);
    } else {
      newExpanded.add(subtaskId);
    }
    setExpandedSubtasks(newExpanded);
  };

  const updateSubtaskNotes = (subtaskId: string, notes: string) => {
    const updatedSubtasks = task.subtasks.map(st => 
      st.id === subtaskId ? { ...st, notes } : st
    );
    onUpdate({ ...task, subtasks: updatedSubtasks });
  };

  const updateSubtaskPriority = (subtaskId: string, priority: Priority) => {
    const updatedSubtasks = task.subtasks.map(st => 
      st.id === subtaskId ? { ...st, priority } : st
    );
    onUpdate({ ...task, subtasks: updatedSubtasks });
  };

  const addSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    const newSubtask: Subtask = {
      id: Math.random().toString(36).substr(2, 9),
      title: newSubtaskTitle.trim(),
      completed: false,
      attachments: [],
      priority: Priority.NO_PRIORITY
    };
    onUpdate({ ...task, subtasks: [...task.subtasks, newSubtask] });
    setNewSubtaskTitle('');
  };

  const deleteSubtask = (subtaskId: string) => {
     onUpdate({ ...task, subtasks: task.subtasks.filter(st => st.id !== subtaskId) });
  };

  const handleDeleteTask = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task.id);
      onClose();
    }
  };

  const handleKeyDownSubtask = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSubtask();
    }
  };

  // --- Attachment Handling ---

  const readFileAsDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isTaskLevel: boolean) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    
    try {
        const url = await readFileAsDataURL(file);
        const attachment: Attachment = {
            id: Math.random().toString(36).substr(2, 9),
            name: file.name,
            type: file.type,
            size: file.size,
            url: url,
            uploadedAt: Date.now()
        };

        if (isTaskLevel) {
            onUpdate({ 
                ...task, 
                attachments: [...(task.attachments || []), attachment] 
            });
        } else if (activeSubtaskIdForUpload) {
            const updatedSubtasks = task.subtasks.map(st => {
                if (st.id === activeSubtaskIdForUpload) {
                    return { ...st, attachments: [...(st.attachments || []), attachment] };
                }
                return st;
            });
            onUpdate({ ...task, subtasks: updatedSubtasks });
        }
    } catch (err) {
        console.error("Error reading file", err);
        alert("Failed to upload file.");
    }

    // Reset input
    if (e.target) e.target.value = '';
    setActiveSubtaskIdForUpload(null);
  };

  const deleteAttachment = (attachmentId: string, subtaskId?: string) => {
      if (!subtaskId) {
          // Task level
          onUpdate({
              ...task,
              attachments: (task.attachments || []).filter(a => a.id !== attachmentId)
          });
      } else {
          // Subtask level
          const updatedSubtasks = task.subtasks.map(st => {
            if (st.id === subtaskId) {
                return { ...st, attachments: (st.attachments || []).filter(a => a.id !== attachmentId) };
            }
            return st;
        });
        onUpdate({ ...task, subtasks: updatedSubtasks });
      }
  };

  const triggerSubtaskUpload = (subtaskId: string) => {
      setActiveSubtaskIdForUpload(subtaskId);
      subtaskFileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number) => {
      if (bytes < 1024) return bytes + ' B';
      const k = 1024;
      const sizes = ['KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Helper for priority colors
  const getPriorityColor = (p: Priority) => {
    switch(p) {
        case Priority.URGENT: return 'text-red-500 font-bold';
        case Priority.HIGH: return 'text-orange-400 font-medium';
        case Priority.MEDIUM: return 'text-yellow-400';
        case Priority.LOW: return 'text-blue-400';
        default: return 'text-zinc-600';
    }
  };

  // Helper for Status Badge Color
  const getCurrentStatusColor = () => {
      const col = columns.find(c => c.title === task.status);
      return col ? col.color : undefined;
  };

  // Calculate progress
  const completedSubtasks = task.subtasks.filter(st => st.completed).length;
  const progress = task.subtasks.length > 0 
    ? Math.round((completedSubtasks / task.subtasks.length) * 100) 
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div 
        className="w-full max-w-3xl bg-surface border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex justify-between items-start bg-surfaceHighlight/30">
          <div className="flex-1 mr-4">
             <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono text-zinc-500">#{task.id.slice(-4)}</span>
                
                {/* Status Dropdown */}
                <div className="relative group/status">
                     <select
                        value={task.status}
                        onChange={(e) => onUpdate({ ...task, status: e.target.value })}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                     >
                        {columns.map(c => <option key={c.id} value={c.title}>{c.title}</option>)}
                     </select>
                     <StatusBadge status={task.status} color={getCurrentStatusColor()} />
                </div>

                <PriorityBadge priority={task.priority} />
             </div>
             
             {isEditingTitle ? (
               <input
                 autoFocus
                 type="text"
                 value={title}
                 onChange={(e) => setTitle(e.target.value)}
                 onBlur={() => {
                     handleSaveTitleDesc();
                     setIsEditingTitle(false);
                 }}
                 onKeyDown={(e) => {
                     if (e.key === 'Enter') {
                         e.preventDefault();
                         handleSaveTitleDesc();
                         setIsEditingTitle(false);
                     }
                 }}
                 className="bg-zinc-900 border border-indigo-500/50 rounded px-2 py-1 text-xl font-semibold text-zinc-100 w-full focus:outline-none placeholder-zinc-600 -ml-2"
                 placeholder="Task title"
               />
             ) : (
                <h2 
                    onClick={() => setIsEditingTitle(true)}
                    className="text-xl font-semibold text-zinc-100 w-full px-2 py-1 -ml-2 rounded border border-transparent hover:border-zinc-700 hover:bg-zinc-800/50 cursor-text transition-all"
                >
                    {title}
                </h2>
             )}
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 p-1 hover:bg-zinc-800 rounded">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="md:col-span-2 space-y-8">
                 {/* Description */}
                 <div>
                    <h3 className="text-sm font-medium text-zinc-400 mb-2 flex items-center gap-2">
                       Description
                    </h3>
                    {isEditingDescription ? (
                        <textarea
                        autoFocus
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        onBlur={() => {
                            handleSaveTitleDesc();
                            setIsEditingDescription(false);
                        }}
                        onKeyDown={(e) => {
                            // Save on Enter (without Shift)
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSaveTitleDesc();
                                setIsEditingDescription(false);
                            }
                        }}
                        className="w-full bg-zinc-900 border border-indigo-500/50 rounded-lg p-3 text-sm text-zinc-300 min-h-[100px] focus:outline-none resize-y"
                        placeholder="Add a detailed description..."
                        />
                    ) : (
                        <div 
                            onClick={() => setIsEditingDescription(true)}
                            className={`w-full rounded-lg p-3 text-sm min-h-[100px] cursor-text border border-transparent hover:border-zinc-700 hover:bg-zinc-800/30 transition-all ${!description ? 'text-zinc-600 italic' : 'text-zinc-300 whitespace-pre-wrap'}`}
                        >
                            {description || 'Add a detailed description...'}
                        </div>
                    )}
                 </div>
                 
                 {/* Task Attachments */}
                 <div>
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                            <Paperclip size={16} /> Attachments
                        </h3>
                        <button 
                           onClick={() => taskFileInputRef.current?.click()}
                           className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                        >
                            <Plus size={12} /> Add File
                        </button>
                        <input 
                           type="file" 
                           ref={taskFileInputRef} 
                           className="hidden" 
                           onChange={(e) => handleFileUpload(e, true)}
                        />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(task.attachments || []).map(att => (
                            <div key={att.id} className="group flex items-center gap-3 p-2 bg-zinc-900/50 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors">
                                <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center text-zinc-500">
                                   {att.type.startsWith('image/') ? (
                                       <img src={att.url} alt={att.name} className="w-full h-full object-cover rounded" />
                                   ) : <FileIcon size={16} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm text-zinc-200 truncate" title={att.name}>{att.name}</div>
                                    <div className="text-[10px] text-zinc-500">{formatFileSize(att.size)}</div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <a href={att.url} download={att.name} className="text-zinc-600 hover:text-zinc-300 p-1" title="Download">
                                        <Download size={14} />
                                    </a>
                                    <button onClick={() => deleteAttachment(att.id)} className="text-zinc-600 hover:text-red-400 p-1" title="Delete">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                        {(task.attachments || []).length === 0 && (
                            <div className="col-span-full py-4 text-center text-sm text-zinc-600 border border-dashed border-zinc-800 rounded-lg">
                                No attachments yet.
                            </div>
                        )}
                    </div>
                 </div>

                 {/* Subtasks */}
                 <div>
                    <div className="flex items-center justify-between mb-3">
                       <h3 className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                          <CheckSquare size={16} /> Subtasks
                       </h3>
                       {task.subtasks.length > 0 && (
                          <span className="text-xs text-zinc-500">{completedSubtasks}/{task.subtasks.length} completed ({progress}%)</span>
                       )}
                    </div>
                    
                    {/* Progress Bar */}
                    {task.subtasks.length > 0 && (
                      <div className="h-1.5 w-full bg-zinc-800 rounded-full mb-4 overflow-hidden">
                        <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${progress}%` }} />
                      </div>
                    )}

                    <div className="space-y-2">
                       {task.subtasks.map(subtask => {
                          const isExpanded = expandedSubtasks.has(subtask.id);
                          return (
                            <div key={subtask.id} className={`rounded-md transition-all border ${isExpanded ? 'bg-zinc-900/30 border-zinc-700/50' : 'border-transparent hover:bg-zinc-800/30'}`}>
                                <div className="flex items-start gap-3 p-2">
                                    <button 
                                        onClick={() => toggleSubtask(subtask.id)}
                                        className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                                        subtask.completed 
                                            ? 'bg-indigo-500 border-indigo-500 text-white' 
                                            : 'border-zinc-600 hover:border-zinc-400 bg-transparent'
                                        }`}
                                    >
                                        {subtask.completed && <Check size={10} strokeWidth={4} />}
                                    </button>
                                    
                                    <div className="flex-1 min-w-0" onClick={() => toggleSubtaskExpand(subtask.id)}>
                                        <div className={`text-sm cursor-pointer select-none ${subtask.completed ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                                            {subtask.title}
                                        </div>
                                        {/* Indicators for content */}
                                        <div className="flex items-center gap-2 mt-1">
                                            {(subtask.notes || (subtask.attachments && subtask.attachments.length > 0) || (subtask.priority && subtask.priority !== Priority.NO_PRIORITY)) && (
                                                <div className="flex gap-2">
                                                    {subtask.priority && subtask.priority !== Priority.NO_PRIORITY && (
                                                        <span className={`text-[9px] px-1 rounded flex items-center gap-0.5 border border-zinc-800 ${getPriorityColor(subtask.priority)} bg-zinc-900`}>
                                                            <Flag size={8} className="fill-current" /> {subtask.priority}
                                                        </span>
                                                    )}
                                                    {subtask.notes && <span className="text-[10px] text-zinc-500 bg-zinc-800 px-1 rounded">Has notes</span>}
                                                    {(subtask.attachments?.length || 0) > 0 && (
                                                        <span className="flex items-center gap-1 text-[10px] text-zinc-500 bg-zinc-800 px-1 rounded">
                                                            <Paperclip size={8} /> {subtask.attachments?.length}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Subtask Priority Select */}
                                    <div className="relative group/priority" onClick={(e) => e.stopPropagation()}>
                                       <select
                                          value={subtask.priority || Priority.NO_PRIORITY}
                                          onChange={(e) => updateSubtaskPriority(subtask.id, e.target.value as Priority)}
                                          className={`bg-transparent text-[10px] font-medium rounded px-1 py-0.5 outline-none cursor-pointer border border-transparent hover:border-zinc-700 transition-all appearance-none text-right w-16 ${getPriorityColor(subtask.priority || Priority.NO_PRIORITY)}`}
                                          title="Set Priority"
                                       >
                                          {Object.values(Priority).map(p => (
                                              <option key={p} value={p} className="bg-zinc-900 text-zinc-300">
                                                  {p === Priority.NO_PRIORITY ? '---' : p}
                                              </option>
                                          ))}
                                       </select>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button 
                                            onClick={() => toggleSubtaskExpand(subtask.id)}
                                            className="text-zinc-600 hover:text-zinc-300 p-1"
                                        >
                                            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                        </button>
                                        <button 
                                            onClick={() => deleteSubtask(subtask.id)}
                                            className="text-zinc-600 hover:text-red-400 p-1"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                {/* Expanded Content */}
                                {isExpanded && (
                                    <div className="px-9 pb-3 pt-0 space-y-3 animate-in slide-in-from-top-1 fade-in duration-200">
                                        {/* Notes with Inline Editing */}
                                        <div>
                                            {editingNoteId === subtask.id ? (
                                                <textarea
                                                    autoFocus
                                                    className="w-full bg-zinc-950/50 border border-zinc-700 rounded p-2 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 resize-y min-h-[60px]"
                                                    placeholder="Add notes..."
                                                    value={subtask.notes || ''}
                                                    onChange={(e) => updateSubtaskNotes(subtask.id, e.target.value)}
                                                    onBlur={() => setEditingNoteId(null)}
                                                />
                                            ) : (
                                                <div 
                                                    onClick={() => setEditingNoteId(subtask.id)}
                                                    className={`w-full rounded p-2 text-xs min-h-[40px] cursor-text border border-transparent hover:border-zinc-800 transition-colors ${!subtask.notes ? 'text-zinc-600 italic' : 'text-zinc-300 whitespace-pre-wrap'}`}
                                                >
                                                    {subtask.notes || 'Click to add notes...'}
                                                </div>
                                            )}
                                        </div>

                                        {/* Subtask Attachments */}
                                        <div>
                                            <div className="flex items-center justify-between mb-1.5">
                                                <span className="text-xs font-medium text-zinc-500">Attachments</span>
                                                <button 
                                                   onClick={() => triggerSubtaskUpload(subtask.id)}
                                                   className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                                                >
                                                    <Plus size={10} /> Add
                                                </button>
                                            </div>
                                            <div className="space-y-1">
                                                {(subtask.attachments || []).map(att => (
                                                    <div key={att.id} className="flex items-center justify-between p-1.5 bg-zinc-950/50 rounded border border-zinc-800/50">
                                                        <div className="flex items-center gap-2 overflow-hidden">
                                                            <FileIcon size={12} className="text-zinc-500 flex-shrink-0" />
                                                            <span className="text-xs text-zinc-300 truncate">{att.name}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1 ml-2">
                                                            <a href={att.url} download={att.name} className="text-zinc-600 hover:text-zinc-300">
                                                                <Download size={12} />
                                                            </a>
                                                            <button onClick={() => deleteAttachment(att.id, subtask.id)} className="text-zinc-600 hover:text-red-400">
                                                                <X size={12} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                          );
                       })}
                       
                       {/* Add Subtask Input */}
                       <div className="flex items-center gap-3 p-2 mt-2 bg-zinc-900/30 rounded-md border border-transparent focus-within:border-zinc-700 transition-colors">
                          <Plus size={16} className="text-zinc-500" />
                          <input 
                            type="text" 
                            className="bg-transparent border-none focus:ring-0 text-sm text-zinc-200 placeholder-zinc-600 w-full p-0"
                            placeholder="Add a new subtask..."
                            value={newSubtaskTitle}
                            onChange={(e) => setNewSubtaskTitle(e.target.value)}
                            onKeyDown={handleKeyDownSubtask}
                          />
                          <button 
                            onClick={addSubtask}
                            disabled={!newSubtaskTitle.trim()}
                            className="px-2 py-0.5 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Add
                          </button>
                       </div>
                    </div>
                    {/* Hidden input for subtask uploads */}
                    <input 
                       type="file" 
                       ref={subtaskFileInputRef}
                       className="hidden"
                       onChange={(e) => handleFileUpload(e, false)}
                    />
                 </div>
              </div>

              {/* Sidebar Info */}
              <div className="space-y-6">
                 <div>
                    <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Details</h3>
                    <div className="space-y-3">
                       <div className="flex items-center justify-between text-sm">
                          <span className="text-zinc-400 flex items-center gap-2"><UserCircle size={16} /> Assignee</span>
                          <div className="flex items-center gap-2 relative group">
                             <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white transition-colors ${task.assignee ? 'bg-indigo-500' : 'bg-zinc-700'}`}>
                                {task.assignee ? task.assignee.charAt(0) : '?'}
                             </div>
                             
                             {/* Styled Select */}
                             <div className="relative">
                                <select 
                                  className="appearance-none bg-transparent pl-1 pr-4 py-1 text-zinc-200 text-sm focus:bg-zinc-800 rounded cursor-pointer outline-none hover:text-white"
                                  value={task.assignee || ''}
                                  onChange={(e) => onUpdate({ ...task, assignee: e.target.value || undefined })}
                                >
                                   <option value="" className="bg-zinc-900 text-zinc-400">Unassigned</option>
                                   {MOCK_USERS.map(user => (
                                     <option key={user} value={user} className="bg-zinc-900 text-zinc-200">{user}</option>
                                   ))}
                                </select>
                             </div>
                          </div>
                       </div>
                       
                       <div className="flex items-center justify-between text-sm">
                          <span className="text-zinc-400 flex items-center gap-2" title="Due Date"><CalendarClock size={16} /> Due Date</span>
                          <div className="flex items-center gap-1">
                              <input 
                                type="date"
                                className="bg-transparent text-zinc-200 text-sm focus:bg-zinc-800 rounded px-1 py-0.5 outline-none text-right cursor-pointer"
                                style={{ colorScheme: 'dark' }} 
                                value={task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (val) {
                                        onUpdate({ ...task, dueDate: new Date(val).getTime() });
                                    } else {
                                        onUpdate({ ...task, dueDate: undefined });
                                    }
                                }}
                              />
                              {task.dueDate && (
                                <button 
                                  onClick={() => onUpdate({ ...task, dueDate: undefined })}
                                  className="text-zinc-500 hover:text-zinc-300 p-0.5"
                                  title="Clear Due Date"
                                >
                                    <X size={12} />
                                </button>
                              )}
                          </div>
                       </div>

                       <div className="flex items-center justify-between text-sm">
                          <span className="text-zinc-400 flex items-center gap-2"><Calendar size={16} /> Created</span>
                          <span className="text-zinc-200">{new Date(task.createdAt).toLocaleDateString()}</span>
                       </div>

                       <div className="flex flex-col gap-2 mt-4">
                          <span className="text-zinc-400 text-sm flex items-center gap-2"><Tag size={16} /> Tags</span>
                          <div className="flex flex-wrap gap-1.5">
                             {task.tags.map(tag => (
                                <Badge key={tag} className="bg-zinc-800 border border-zinc-700 text-zinc-400">
                                   {tag}
                                </Badge>
                             ))}
                             <button className="text-xs text-zinc-500 hover:text-zinc-300 border border-dashed border-zinc-700 rounded px-2 py-0.5">
                                + Add
                             </button>
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="pt-6 border-t border-border">
                    <Button variant="danger" className="w-full justify-center" onClick={handleDeleteTask} icon={Trash2}>
                       Delete Task
                    </Button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
