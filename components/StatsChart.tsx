import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { MediaItem, MediaStatus } from '../types';

interface StatsChartProps {
  items: MediaItem[];
}

const COLORS = {
  [MediaStatus.WATCH_LATER]: '#94a3b8', // Slate 400
  [MediaStatus.WATCHING]: '#3b82f6',    // Blue 500
  [MediaStatus.ON_HOLD]: '#f59e0b',     // Amber 500
  [MediaStatus.COMPLETED]: '#10b981',   // Emerald 500
};

export const StatsChart: React.FC<StatsChartProps> = ({ items }) => {
  const rawData = [
    { name: MediaStatus.WATCH_LATER, value: items.filter(i => i.status === MediaStatus.WATCH_LATER).length, fill: COLORS[MediaStatus.WATCH_LATER] },
    { name: MediaStatus.WATCHING, value: items.filter(i => i.status === MediaStatus.WATCHING).length, fill: COLORS[MediaStatus.WATCHING] },
    { name: MediaStatus.ON_HOLD, value: items.filter(i => i.status === MediaStatus.ON_HOLD).length, fill: COLORS[MediaStatus.ON_HOLD] },
    { name: MediaStatus.COMPLETED, value: items.filter(i => i.status === MediaStatus.COMPLETED).length, fill: COLORS[MediaStatus.COMPLETED] },
  ];

  const data = rawData.filter(d => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-text-muted bg-surface/50 rounded-xl border border-border">
        No data available
      </div>
    );
  }

  return (
    <div className="h-80 w-full bg-surface border border-border rounded-xl p-4 shadow-lg flex flex-col">
      <h3 className="text-sm font-bold text-text mb-4 uppercase tracking-wider">Library Stats</h3>
      <div className="flex-1 w-full min-h-0 min-w-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={data} 
            margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
            barSize={48}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis 
              dataKey="name" 
              stroke="#94a3b8" 
              tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 500}} 
              tickLine={false}
              axisLine={{stroke: '#334155'}}
              interval={0}
            />
            <YAxis 
              stroke="#94a3b8" 
              tick={{fill: '#94a3b8', fontSize: 11}} 
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip 
              cursor={{fill: '#334155', opacity: 0.2}}
              contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9', borderRadius: '8px' }}
              itemStyle={{ color: '#f1f5f9' }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} animationDuration={1000}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
              <LabelList 
                dataKey="value" 
                position="top" 
                fill="#f1f5f9" 
                fontSize={14} 
                fontWeight="bold" 
                offset={10}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
