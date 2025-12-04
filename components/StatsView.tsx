import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Task, Status, Priority } from '../types';

interface StatsViewProps {
  tasks: Task[];
}

export const StatsView: React.FC<StatsViewProps> = ({ tasks }) => {
  
  // Data for Status
  const statusData = Object.values(Status).map(status => ({
    name: status,
    count: tasks.filter(t => t.status === status).length,
    color: status === Status.DONE ? '#10b981' : status === Status.IN_PROGRESS ? '#6366f1' : '#3f3f46'
  })).filter(d => d.count > 0);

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
