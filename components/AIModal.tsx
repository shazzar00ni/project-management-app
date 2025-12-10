import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { generateProjectPlan } from '../services/geminiService';
import { Task, Column } from '../types';
import { Button } from './UI';

interface AIModalProps {
  projectId: string;
  columns: Column[];
  onClose: () => void;
  onTasksGenerated: (tasks: Task[]) => void;
}

export const AIModal: React.FC<AIModalProps> = ({ projectId, columns, onClose, onTasksGenerated }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      // Mock existing tasks for now as empty array, or pass real ones if needed contextually
      const tasks = await generateProjectPlan(prompt, [], projectId, columns);
      onTasksGenerated(tasks);
      onClose();
    } catch (err) {
      setError('Failed to generate tasks. Please try again or check your API key.');
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-border flex justify-between items-center bg-surfaceHighlight/50">
          <div className="flex items-center gap-2 text-indigo-400">
            <Sparkles size={18} />
            <h2 className="font-semibold text-zinc-100">AI Project Planner</h2>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X size={18} />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              What feature or goal do you want to plan?
            </label>
            <textarea
              className="w-full h-32 bg-black/20 border border-border rounded-lg p-3 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
              placeholder="e.g., Build a user authentication system with email login and social providers..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.metaKey) handleGenerate();
              }}
            />
            <p className="text-xs text-zinc-600 mt-2 text-right">Cmd + Enter to submit</p>
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-400/10 p-2 rounded border border-red-400/20">
              {error}
            </div>
          )}
        </div>

        <div className="p-4 bg-surfaceHighlight/30 flex justify-end gap-2 border-t border-border">
          <Button variant="ghost" onClick={onClose} disabled={isGenerating}>Cancel</Button>
          <Button 
            variant="primary" 
            onClick={handleGenerate} 
            isLoading={isGenerating}
            icon={Sparkles}
            disabled={!prompt.trim()}
          >
            Generate Plan
          </Button>
        </div>
      </div>
    </div>
  );
};