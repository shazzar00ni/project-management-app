
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Task, Priority, Column } from '../types';

interface StatsViewProps {
  tasks: Task[];
  columns: Column[];
}

export const StatsView: React.FC<StatsViewProps> = ({ tasks, columns }) => {
  
  // Data for Status - Use dynamic columns
  const statusData = columns.map(col => {
      // Map Tailwind classes to hex for charts (simplified mapping)
      let hexColor = '#3f3f46';
      if (col.color.includes('emerald') || col.color.includes('green')) hexColor = '#10b981';
      else if (col.color.includes('indigo') || col.color.includes('blue')) hexColor = '#6366f1';
      else if (col.color.includes('red') || col.color.includes('rose')) hexColor = '#ef4444';
      else if (col.color.includes('orange') || col.color.includes('amber')) hexColor = '#f97316';
      else if (col.color.includes('yellow')) hexColor = '#eab308';
      
      return {
        name: col.title,
        count: tasks.filter(t => t.status === col.title).length,
        color: hexColor
      };
  }).filter(d => d.count > 0);

  // Data for Priority
  const priorityData = Object.values(Priority).map(p => ({
    name: p,
    count: tasks.filter(t => t.priority === p).length
  })).filter(d => d.count > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[calc(100vh-200px)]">
      <div className="bg-surface border border-border rounded-lg p-6 flex flex-col">
        <h3 className="text-lg font-medium text-zinc-200 mb-6">Task Status Distribution</h3>
        <div className="flex-1 w-full min-h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusData}>
              <XAxis dataKey="name" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px' }}
                itemStyle={{ color: '#fafafa' }}
                cursor={{ fill: '#27272a' }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                 {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-lg p-6 flex flex-col">
        <h3 className="text-lg font-medium text-zinc-200 mb-6">Task Priority Breakdown</h3>
        <div className="flex-1 w-full min-h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={priorityData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#3f3f46"
                stroke="#18181b"
                strokeWidth={2}
                label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={['#60a5fa', '#facc15', '#fb923c', '#ef4444', '#71717a'][index % 5]} />
                ))}
              </Pie>
              <Tooltip 
                 contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px' }}
                 itemStyle={{ color: '#fafafa' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
