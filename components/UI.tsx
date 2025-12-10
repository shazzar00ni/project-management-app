
import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Priority } from '../types';

// --- Badge ---
export const Badge: React.FC<{ children: React.ReactNode; color?: string; className?: string }> = ({ children, color = 'bg-zinc-800 text-zinc-300', className = '' }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${color} ${className}`}>
    {children}
  </span>
);

export const PriorityBadge: React.FC<{ priority: Priority }> = ({ priority }) => {
  const colors: Record<Priority, string> = {
    [Priority.NO_PRIORITY]: 'text-zinc-500',
    [Priority.LOW]: 'text-blue-400',
    [Priority.MEDIUM]: 'text-yellow-400',
    [Priority.HIGH]: 'text-orange-400',
    [Priority.URGENT]: 'text-red-500 font-bold',
  };
  
  const icons: Record<Priority, string> = {
    [Priority.NO_PRIORITY]: 'zzz',
    [Priority.LOW]: 'Low',
    [Priority.MEDIUM]: 'Med',
    [Priority.HIGH]: 'High',
    [Priority.URGENT]: '!!!',
  };

  return (
    <div className={`flex items-center gap-1 text-xs ${colors[priority]}`}>
      {icons[priority] === '!!!' ? (
        <span className="w-3 h-3 flex items-center justify-center bg-red-500/20 rounded-sm">!</span>
      ) : (
        <span className="w-3 h-3 flex items-center justify-center border border-current rounded-sm text-[8px] opacity-70">
           {priority === Priority.LOW ? 'L' : priority === Priority.MEDIUM ? 'M' : priority === Priority.HIGH ? 'H' : '-'}
        </span>
      )}
      <span>{priority}</span>
    </div>
  );
};

export const StatusBadge: React.FC<{ status: string; color?: string }> = ({ status, color }) => {
  // If a color class is provided (e.g., bg-indigo-500), we need to adapt it for a badge style
  // usually columns have 'bg-color-500'. We want text-color-400 and bg-color-500/10.
  
  // Simple heuristic: if color is provided, try to extract the color name
  let styleClass = 'border-zinc-700 text-zinc-400 bg-zinc-800/30';
  
  if (color) {
      // Assuming format 'bg-color-500'
      const match = color.match(/bg-([a-z]+)-(\d+)/);
      if (match) {
          const colorName = match[1];
          // Construct badge style
          styleClass = `border-${colorName}-500/30 text-${colorName}-400 bg-${colorName}-500/10`;
      } else if (color.startsWith('bg-')) {
          // Fallback if regex fails but starts with bg-
          styleClass = `border-zinc-700 text-zinc-300 ${color} bg-opacity-10`;
      }
  }

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full border text-xs font-medium ${styleClass}`}>
      {status}
    </span>
  );
};

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: LucideIcon;
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, variant = 'primary', icon: Icon, isLoading, className = '', ...props 
}) => {
  const variants = {
    primary: 'bg-primary hover:bg-primaryHover text-white shadow-sm',
    secondary: 'bg-surfaceHighlight hover:bg-zinc-700 text-zinc-200 border border-border',
    ghost: 'bg-transparent hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200',
    danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20',
  };

  return (
    <button 
      className={`inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : Icon ? <Icon size={16} /> : null}
      {children}
    </button>
  );
};
