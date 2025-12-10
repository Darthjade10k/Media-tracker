import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { MediaItem, MediaStatus } from '../types';

interface StatsChartProps {
  items: MediaItem[];
}

const COLORS = ['#3b82f6', '#f59e0b', '#10b981']; // Blue, Amber, Green

export const StatsChart: React.FC<StatsChartProps> = ({ items }) => {
  const data = [
    { name: 'Backlog', value: items.filter(i => i.status === MediaStatus.BACKLOG).length },
    { name: 'In Progress', value: items.filter(i => i.status === MediaStatus.IN_PROGRESS).length },
    { name: 'Completed', value: items.filter(i => i.status === MediaStatus.COMPLETED).length },
  ].filter(d => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-500 bg-slate-800/50 rounded-lg border border-slate-700">
        <p>No data to visualize yet</p>
      </div>
    );
  }

  return (
    <div className="h-64 w-full bg-slate-800/50 rounded-xl border border-slate-700 p-4 shadow-lg mb-6">
      <h3 className="text-slate-300 text-sm font-semibold mb-2 uppercase tracking-wider">Consumption Status</h3>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f1f5f9' }}
            itemStyle={{ color: '#f1f5f9' }}
          />
          <Legend wrapperStyle={{ paddingTop: '10px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
