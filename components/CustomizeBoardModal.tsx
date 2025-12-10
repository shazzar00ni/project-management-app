
import React, { useState } from 'react';
import { X, Plus, Trash2, GripVertical, Check } from 'lucide-react';
import { Column } from '../types';
import { Button } from './UI';

interface CustomizeBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  columns: Column[];
  onUpdateColumns: (newColumns: Column[]) => void;
}

const AVAILABLE_COLORS = [
  'bg-zinc-500',
  'bg-zinc-400',
  'bg-red-500',
  'bg-orange-500',
  'bg-amber-500',
  'bg-yellow-500',
  'bg-lime-500',
  'bg-green-500',
  'bg-emerald-500',
  'bg-teal-500',
  'bg-cyan-500',
  'bg-sky-500',
  'bg-blue-500',
  'bg-indigo-500',
  'bg-violet-500',
  'bg-purple-500',
  'bg-fuchsia-500',
  'bg-pink-500',
  'bg-rose-500'
];

export const CustomizeBoardModal: React.FC<CustomizeBoardModalProps> = ({ 
  isOpen, onClose, columns, onUpdateColumns 
}) => {
  const [localColumns, setLocalColumns] = useState<Column[]>([...columns]);
  const [newColumnTitle, setNewColumnTitle] = useState('');

  if (!isOpen) return null;

  const handleUpdateColumn = (id: string, field: keyof Column, value: string) => {
    setLocalColumns(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const handleDeleteColumn = (id: string) => {
    // Prevent deleting the last column
    if (localColumns.length <= 1) {
        alert("You must have at least one column.");
        return;
    }
    setLocalColumns(prev => prev.filter(c => c.id !== id));
  };

  const handleAddColumn = () => {
    if (!newColumnTitle.trim()) return;
    const newCol: Column = {
        id: newColumnTitle.trim(), // Use title as ID for simplicity in this version, or generate unique ID
        title: newColumnTitle.trim(),
        color: 'bg-zinc-500'
    };
    setLocalColumns(prev => [...prev, newCol]);
    setNewColumnTitle('');
  };

  const handleSave = () => {
    onUpdateColumns(localColumns);
    onClose();
  };

  const moveColumn = (index: number, direction: 'up' | 'down') => {
      if (direction === 'up' && index === 0) return;
      if (direction === 'down' && index === localColumns.length - 1) return;
      
      const newCols = [...localColumns];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      const temp = newCols[targetIndex];
      newCols[targetIndex] = newCols[index];
      newCols[index] = temp;
      setLocalColumns(newCols);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-border flex justify-between items-center bg-surfaceHighlight/50">
          <h2 className="font-semibold text-zinc-100">Customize Board</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X size={18} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
           <p className="text-sm text-zinc-400">
             Customize the statuses for your board. Tasks in deleted columns will need to be moved manually.
           </p>

           <div className="space-y-3">
              {localColumns.map((col, index) => (
                  <div key={col.id} className="flex items-center gap-3 bg-zinc-900/50 p-3 rounded-lg border border-zinc-800">
                      <div className="flex flex-col gap-1 text-zinc-600">
                          <button onClick={() => moveColumn(index, 'up')} disabled={index === 0} className="hover:text-zinc-300 disabled:opacity-30">▲</button>
                          <button onClick={() => moveColumn(index, 'down')} disabled={index === localColumns.length - 1} className="hover:text-zinc-300 disabled:opacity-30">▼</button>
                      </div>
                      
                      <div className="flex-1 space-y-2">
                          <input 
                             type="text" 
                             value={col.title}
                             onChange={(e) => handleUpdateColumn(col.id, 'title', e.target.value)}
                             className="w-full bg-transparent border-b border-zinc-700 focus:border-indigo-500 outline-none text-sm text-zinc-200 py-1"
                             placeholder="Column Name"
                          />
                          <div className="flex flex-wrap gap-1">
                              {AVAILABLE_COLORS.map(color => (
                                  <button
                                    key={color}
                                    onClick={() => handleUpdateColumn(col.id, 'color', color)}
                                    className={`w-4 h-4 rounded-full ${color} ${col.color === color ? 'ring-2 ring-white ring-offset-1 ring-offset-zinc-900' : 'opacity-60 hover:opacity-100'}`}
                                  />
                              ))}
                          </div>
                      </div>

                      <button 
                        onClick={() => handleDeleteColumn(col.id)}
                        className="p-2 text-zinc-600 hover:text-red-500 hover:bg-zinc-800 rounded"
                      >
                          <Trash2 size={16} />
                      </button>
                  </div>
              ))}
           </div>

           <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
              <input 
                 type="text"
                 value={newColumnTitle}
                 onChange={(e) => setNewColumnTitle(e.target.value)}
                 className="flex-1 bg-zinc-900 border border-zinc-700 rounded p-2 text-sm text-zinc-200 focus:ring-1 focus:ring-indigo-500 outline-none"
                 placeholder="New Status Name..."
                 onKeyDown={(e) => e.key === 'Enter' && handleAddColumn()}
              />
              <Button onClick={handleAddColumn} disabled={!newColumnTitle.trim()} icon={Plus} variant="secondary">
                  Add
              </Button>
           </div>
        </div>

        <div className="p-4 bg-surfaceHighlight/30 flex justify-end gap-2 border-t border-border">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSave} icon={Check}>
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
};
