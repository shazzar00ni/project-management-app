
import React, { useState, useEffect, useRef } from 'react';
import { X, CheckSquare, Plus, Trash2, Calendar, Tag, UserCircle, Check, CalendarClock, Paperclip, ChevronRight, ChevronDown, FileIcon, Download, Flag, Link as LinkIcon, ArrowRight, AlertCircle, Copy, Beaker } from 'lucide-react';
import { Task, Subtask, Priority, Attachment, Column, LinkType, TaskLink } from '../types';
import { Button, StatusBadge, PriorityBadge, Badge } from './UI';
import { MOCK_USERS } from '../constants';

interface TaskDetailModalProps {
  task: Task;
  allTasks: Task[];
  columns: Column[];
  onClose: () => void;
  onUpdate: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onSelectTask?: (task: Task) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, allTasks, columns, onClose, onUpdate, onDelete, onSelectTask }) => {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  
  // Edit modes
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);

  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  
  // Tag management
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTag, setNewTag] = useState('');

  // Link management
  const [isAddingLink, setIsAddingLink] = useState(false);
  const [linkTargetId, setLinkTargetId] = useState('');
  const [linkType, setLinkType] = useState<LinkType>(LinkType.RELATES_TO);
  const [linkSearchQuery, setLinkSearchQuery] = useState('');

  // Track expanded subtasks for notes/attachments
  const [expandedSubtasks, setExpandedSubtasks] = useState<Set<string>>(new Set());
  
  // Track which subtask note is being edited
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteContent, setEditingNoteContent] = useState('');

  // Refs for file inputs
  const taskFileInputRef = useRef<HTMLInputElement>(null);
  const subtaskFileInputRef = useRef<HTMLInputElement>(null);
  const [activeSubtaskIdForUpload, setActiveSubtaskIdForUpload] = useState<string | null>(null);

  // Delete Confirmation State
  const [isDeleteConfirming, setIsDeleteConfirming] = useState(false);

  // Sync internal state if task prop changes
  useEffect(() => {
    if (!isEditingTitle) setTitle(task.title);
    if (!isEditingDescription) setDescription(task.description);
  }, [task, isEditingTitle, isEditingDescription]);

  // Reset local state when switching tasks
  useEffect(() => {
    setExpandedSubtasks(new Set());
    setEditingNoteId(null);
    setEditingNoteContent('');
    setIsEditingTitle(false);
    setIsEditingDescription(false);
    setNewSubtaskTitle('');
    setIsAddingTag(false);
    setNewTag('');
    setIsDeleteConfirming(false);
    setIsAddingLink(false);
    setLinkSearchQuery('');
  }, [task.id]);

  const handleSaveTitleDesc = () => {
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
  
  const startEditingNote = (subtaskId: string, currentNotes: string | undefined) => {
      setEditingNoteId(subtaskId);
      setEditingNoteContent(currentNotes || '');
  };

  const saveNote = (subtaskId: string) => {
      if (editingNoteId === subtaskId) {
          updateSubtaskNotes(subtaskId, editingNoteContent);
          setEditingNoteId(null);
          setEditingNoteContent('');
      }
  };

  const cancelNoteEdit = () => {
      setEditingNoteId(null);
      setEditingNoteContent('');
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
    if (isDeleteConfirming) {
      onDelete(task.id);
      onClose();
    } else {
      setIsDeleteConfirming(true);
      setTimeout(() => setIsDeleteConfirming(false), 3000);
    }
  };

  const handleKeyDownSubtask = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSubtask();
    }
  };

  // --- Tag Management ---
  const handleAddTag = () => {
    const trimmed = newTag.trim();
    if (trimmed && !task.tags.includes(trimmed)) {
      onUpdate({ ...task, tags: [...task.tags, trimmed] });
    }
    setNewTag('');
    setIsAddingTag(false);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onUpdate({ ...task, tags: task.tags.filter(t => t !== tagToRemove) });
  };

  // --- Link Management ---
  const handleAddLink = () => {
      if (!linkTargetId) return;
      
      const targetTask = allTasks.find(t => t.id === linkTargetId);
      if (!targetTask) return;

      // 1. Update Current Task
      const newLinkForCurrent: TaskLink = {
          targetTaskId: linkTargetId,
          type: linkType
      };
      const updatedCurrentTask = {
          ...task,
          links: [...(task.links || []), newLinkForCurrent]
      };
      onUpdate(updatedCurrentTask);

      // 2. Determine Inverse Relationship
      let inverseType: LinkType | null = null;
      switch(linkType) {
          case LinkType.BLOCKS: inverseType = LinkType.BLOCKED_BY; break;
          case LinkType.BLOCKED_BY: inverseType = LinkType.BLOCKS; break;
          case LinkType.RELATES_TO: inverseType = LinkType.RELATES_TO; break;
          case LinkType.DUPLICATES: inverseType = LinkType.DUPLICATED_BY; break;
          case LinkType.DUPLICATED_BY: inverseType = LinkType.DUPLICATES; break;
          case LinkType.TESTS: inverseType = LinkType.TESTED_BY; break;
          case LinkType.TESTED_BY: inverseType = LinkType.TESTS; break;
      }

      // 3. Update Target Task (Bi-directional)
      if (inverseType) {
          const newLinkForTarget: TaskLink = {
              targetTaskId: task.id,
              type: inverseType
          };
          const updatedTargetTask = {
              ...targetTask,
              links: [...(targetTask.links || []), newLinkForTarget]
          };
          onUpdate(updatedTargetTask);
      }

      // Reset
      setLinkTargetId('');
      setIsAddingLink(false);
      setLinkSearchQuery('');
  };

  const handleRemoveLink = (targetId: string) => {
      // 1. Remove from Current Task
      const linkToRemove = task.links?.find(l => l.targetTaskId === targetId);
      if (!linkToRemove) return;

      onUpdate({
          ...task,
          links: task.links.filter(l => l.targetTaskId !== targetId)
      });

      // 2. Remove from Target Task (Inverse)
      const targetTask = allTasks.find(t => t.id === targetId);
      if (targetTask) {
          onUpdate({
              ...targetTask,
              links: (targetTask.links || []).filter(l => l.targetTaskId !== task.id)
          });
      }
  };
  
  // Filter tasks for link search
  const linkSearchOptions = allTasks.filter(t => 
      t.id !== task.id && 
      !task.links?.some(l => l.targetTaskId === t.id) &&
      t.title.toLowerCase().includes(linkSearchQuery.toLowerCase())
  ).slice(0, 5);

  const getLinkIcon = (type: LinkType) => {
    switch (type) {
      case LinkType.BLOCKS: return <AlertCircle size={12} />;
      case LinkType.BLOCKED_BY: return <AlertCircle size={12} />;
      case LinkType.DUPLICATES: return <Copy size={12} />;
      case LinkType.DUPLICATED_BY: return <Copy size={12} />;
      case LinkType.TESTS: return <Beaker size={12} />;
      case LinkType.TESTED_BY: return <Beaker size={12} />;
      default: return <ArrowRight size={12} />;
    }
  };

  const getLinkColor = (type: LinkType) => {
    switch (type) {
      case LinkType.BLOCKS: return 'bg-red-500/10 text-red-400 border-red-500/20';
      case LinkType.BLOCKED_BY: return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case LinkType.DUPLICATES: 
      case LinkType.DUPLICATED_BY: return 'bg-zinc-800 text-zinc-400 border-zinc-700';
      case LinkType.TESTS:
      case LinkType.TESTED_BY: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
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

    if (e.target) e.target.value = '';
    setActiveSubtaskIdForUpload(null);
  };

  const deleteAttachment = (attachmentId: string, subtaskId?: string) => {
      if (!subtaskId) {
          onUpdate({
              ...task,
              attachments: (task.attachments || []).filter(a => a.id !== attachmentId)
          });
      } else {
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

  const getPriorityColor = (p: Priority) => {
    switch(p) {
        case Priority.URGENT: return 'text-red-500 font-bold';
        case Priority.HIGH: return 'text-orange-400 font-medium';
        case Priority.MEDIUM: return 'text-yellow-400';
        case Priority.LOW: return 'text-blue-400';
        default: return 'text-zinc-600';
    }
  };

  const getCurrentStatusColor = () => {
      const col = columns.find(c => c.title === task.status);
      return col ? col.color : undefined;
  };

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
        <div className="px-6 py-4 border-b border-border flex justify-between items-start bg-surfaceHighlight/30">
          <div className="flex-1 mr-4">
             <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono text-zinc-500">#{task.id.slice(-4)}</span>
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
                 
                 {/* Attachments */}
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
                                <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center text-zinc-500 overflow-hidden flex-shrink-0">
                                   {att.type.startsWith('image/') ? (
                                       <img src={att.url} alt={att.name} className="w-full h-full object-cover" />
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

                                    <div className="relative group/priority" onClick={(e) => e.stopPropagation()}>
                                       <select
                                          value={subtask.priority || Priority.NO_PRIORITY}
                                          onChange={(e) => updateSubtaskPriority(subtask.id, e.target.value as Priority)}
                                          className={`bg-transparent text-[10px] font-medium rounded px-1 py-0.5 outline-none cursor-pointer border border-transparent hover:border-zinc-700 transition-all appearance-none text-right w-16 ${getPriorityColor(subtask.priority || Priority.NO_PRIORITY)}`}
                                       >
                                          {Object.values(Priority).map(p => (
                                              <option key={p} value={p} className="bg-zinc-900 text-zinc-300">
                                                  {p === Priority.NO_PRIORITY ? '---' : p}
                                              </option>
                                          ))}
                                       </select>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button onClick={() => toggleSubtaskExpand(subtask.id)} className="text-zinc-600 hover:text-zinc-300 p-1">
                                            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                        </button>
                                        <button onClick={() => deleteSubtask(subtask.id)} className="text-zinc-600 hover:text-red-400 p-1">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                {isExpanded && (
                                    <div className="px-9 pb-3 pt-0 space-y-3 animate-in slide-in-from-top-1 fade-in duration-200">
                                        <div>
                                            {editingNoteId === subtask.id ? (
                                                <textarea
                                                    autoFocus
                                                    className="w-full bg-zinc-950/50 border border-zinc-700 rounded p-2 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 resize-y min-h-[60px]"
                                                    placeholder="Add notes..."
                                                    value={editingNoteContent}
                                                    onChange={(e) => setEditingNoteContent(e.target.value)}
                                                    onBlur={() => saveNote(subtask.id)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Escape') {
                                                            cancelNoteEdit();
                                                        } else if (e.key === 'Enter' && !e.shiftKey) {
                                                            e.preventDefault();
                                                            saveNote(subtask.id);
                                                        }
                                                    }}
                                                />
                                            ) : (
                                                <div 
                                                    onClick={() => startEditingNote(subtask.id, subtask.notes)}
                                                    className={`w-full rounded p-2 text-xs min-h-[40px] cursor-text border border-transparent hover:border-zinc-800 transition-colors ${!subtask.notes ? 'text-zinc-600 italic' : 'text-zinc-300 whitespace-pre-wrap'}`}
                                                >
                                                    {subtask.notes || 'Click to add notes...'}
                                                </div>
                                            )}
                                        </div>
                                        
                                        {/* Updated Subtask Attachments Section */}
                                        <div className="mt-2">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-xs font-medium text-zinc-500 flex items-center gap-1.5">
                                                    <Paperclip size={12} /> Attachments
                                                </span>
                                                <button onClick={() => triggerSubtaskUpload(subtask.id)} className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                                                    <Plus size={10} /> Add File
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                {(subtask.attachments || []).map(att => (
                                                    <div key={att.id} className="group flex items-center gap-2 p-2 bg-zinc-950/50 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors">
                                                        <div className="w-8 h-8 rounded bg-zinc-900 flex items-center justify-center text-zinc-500 overflow-hidden flex-shrink-0 border border-zinc-800/50">
                                                            {att.type.startsWith('image/') ? (
                                                                <img src={att.url} alt={att.name} className="w-full h-full object-cover" />
                                                            ) : <FileIcon size={14} />}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-xs text-zinc-300 truncate" title={att.name}>{att.name}</div>
                                                            <div className="text-[10px] text-zinc-600">{formatFileSize(att.size)}</div>
                                                        </div>
                                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <a href={att.url} download={att.name} className="text-zinc-500 hover:text-zinc-300 p-1" title="Download"><Download size={12} /></a>
                                                            <button onClick={() => deleteAttachment(att.id, subtask.id)} className="text-zinc-500 hover:text-red-400 p-1" title="Delete"><Trash2 size={12} /></button>
                                                        </div>
                                                    </div>
                                                ))}
                                                {(!subtask.attachments || subtask.attachments.length === 0) && (
                                                    <div className="col-span-full py-2 text-center text-[10px] text-zinc-600 border border-dashed border-zinc-800/50 rounded">
                                                        No attachments
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                          );
                       })}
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
                          <button onClick={addSubtask} disabled={!newSubtaskTitle.trim()} className="px-2 py-0.5 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                            Add
                          </button>
                       </div>
                    </div>
                    <input type="file" ref={subtaskFileInputRef} className="hidden" onChange={(e) => handleFileUpload(e, false)} />
                 </div>

                 {/* Linked Issues */}
                 <div>
                    <div className="flex items-center justify-between mb-3">
                       <h3 className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                          <LinkIcon size={16} /> Linked Issues
                       </h3>
                    </div>
                    
                    <div className="space-y-2">
                         {(task.links || []).map(link => {
                             const target = allTasks.find(t => t.id === link.targetTaskId);
                             if (!target) return null; 
                             
                             const linkColor = getLinkColor(link.type);

                             return (
                                 <div 
                                    key={link.targetTaskId} 
                                    className="flex items-center justify-between p-2 bg-zinc-900/50 rounded border border-zinc-800 hover:border-zinc-700 group transition-colors cursor-pointer"
                                    onClick={() => onSelectTask && onSelectTask(target)}
                                 >
                                     <div className="flex items-center gap-3 min-w-0">
                                         <Badge className={`flex items-center gap-1 min-w-[90px] justify-center capitalize ${linkColor}`}>
                                             {getLinkIcon(link.type)}
                                             {link.type}
                                         </Badge>
                                         <div className="flex items-center gap-2 min-w-0">
                                             <span className="text-xs font-mono text-zinc-500">#{target.id.slice(-4)}</span>
                                             <span className={`text-sm truncate ${target.status === 'Done' ? 'text-zinc-500 line-through' : 'text-zinc-300'}`}>
                                                 {target.title}
                                             </span>
                                             <StatusBadge status={target.status} />
                                         </div>
                                     </div>
                                     <button 
                                         onClick={(e) => {
                                             e.stopPropagation();
                                             handleRemoveLink(link.targetTaskId);
                                         }}
                                         className="text-zinc-600 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                     >
                                         <X size={14} />
                                     </button>
                                 </div>
                             );
                         })}

                         {isAddingLink ? (
                             <div className="p-3 bg-zinc-900 border border-zinc-700 rounded-md space-y-3 animate-in fade-in zoom-in-95 duration-200">
                                 <div className="flex gap-2">
                                     <select 
                                         className="bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs rounded p-1.5 focus:outline-none capitalize"
                                         value={linkType}
                                         onChange={(e) => setLinkType(e.target.value as LinkType)}
                                     >
                                         {Object.values(LinkType).map(t => <option key={t} value={t}>{t}</option>)}
                                     </select>
                                     <input 
                                         autoFocus
                                         type="text" 
                                         className="flex-1 bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs rounded p-1.5 focus:outline-none focus:border-indigo-500"
                                         placeholder="Search task title..."
                                         value={linkSearchQuery}
                                         onChange={(e) => setLinkSearchQuery(e.target.value)}
                                     />
                                 </div>
                                 
                                 {linkSearchQuery && (
                                     <div className="max-h-32 overflow-y-auto space-y-1">
                                         {linkSearchOptions.map(opt => (
                                             <button
                                                 key={opt.id}
                                                 className="w-full text-left p-1.5 hover:bg-zinc-800 rounded text-xs text-zinc-300 flex items-center gap-2"
                                                 onClick={() => setLinkTargetId(opt.id)}
                                             >
                                                 <span className={`w-3 h-3 rounded-full ${opt.id === linkTargetId ? 'bg-indigo-500' : 'bg-zinc-700'}`}></span>
                                                 <span className="font-mono text-zinc-500">#{opt.id.slice(-4)}</span>
                                                 <span className="truncate">{opt.title}</span>
                                             </button>
                                         ))}
                                         {linkSearchOptions.length === 0 && (
                                             <div className="text-zinc-500 text-xs p-1">No matching tasks found.</div>
                                         )}
                                     </div>
                                 )}

                                 <div className="flex justify-end gap-2 pt-1">
                                     <button onClick={() => setIsAddingLink(false)} className="text-xs text-zinc-500 hover:text-zinc-300 px-2 py-1">Cancel</button>
                                     <button 
                                         onClick={handleAddLink} 
                                         disabled={!linkTargetId}
                                         className="bg-indigo-500 hover:bg-indigo-600 text-white text-xs px-2 py-1 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                                     >
                                         Add Link
                                     </button>
                                 </div>
                             </div>
                         ) : (
                             <button 
                                 onClick={() => setIsAddingLink(true)}
                                 className="flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-300 px-2 py-1 hover:bg-zinc-800/50 rounded transition-colors"
                             >
                                 <Plus size={14} /> Add related issue
                             </button>
                         )}
                    </div>
                 </div>
              </div>

              {/* Sidebar */}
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
                                <button onClick={() => onUpdate({ ...task, dueDate: undefined })} className="text-zinc-500 hover:text-zinc-300 p-0.5" title="Clear Due Date">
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
                                <Badge key={tag} className="bg-zinc-800 border border-zinc-700 text-zinc-400 pr-1 flex items-center gap-1 group">
                                   {tag}
                                   <button onClick={() => handleRemoveTag(tag)} className="hover:text-zinc-200 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"><X size={10} /></button>
                                </Badge>
                             ))}
                             
                             {isAddingTag ? (
                                <input 
                                   autoFocus
                                   type="text"
                                   className="bg-zinc-900 border border-indigo-500/50 rounded px-2 py-0.5 text-xs text-zinc-200 outline-none w-24"
                                   placeholder="New tag..."
                                   value={newTag}
                                   onChange={(e) => setNewTag(e.target.value)}
                                   onBlur={handleAddTag}
                                   onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleAddTag();
                                      else if (e.key === 'Escape') { setIsAddingTag(false); setNewTag(''); }
                                   }}
                                />
                             ) : (
                                <button onClick={() => setIsAddingTag(true)} className="text-xs text-zinc-500 hover:text-zinc-300 border border-dashed border-zinc-700 hover:border-zinc-500 rounded px-2 py-0.5 transition-colors">
                                   + Add
                                </button>
                             )}
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="pt-6 border-t border-border">
                    <Button 
                       variant="danger" 
                       className={`w-full justify-center transition-all ${isDeleteConfirming ? 'bg-red-500 text-white hover:bg-red-600' : ''}`} 
                       onClick={handleDeleteTask} 
                       icon={Trash2}
                    >
                       {isDeleteConfirming ? 'Click again to Confirm' : 'Delete Task'}
                    </Button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
