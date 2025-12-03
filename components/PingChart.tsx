import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PingPoint } from '../types';

interface PingChartProps {
  data: PingPoint[];
}

export const PingChart: React.FC<PingChartProps> = ({ data }) => {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
          <XAxis 
            dataKey="time" 
            tick={{fontSize: 10}} 
            stroke="#9ca3af" 
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis 
            tick={{fontSize: 10}} 
            stroke="#9ca3af" 
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
            itemStyle={{ color: '#22d3ee' }}
            labelStyle={{ color: '#94a3b8' }}
          />
          <Area 
            type="monotone" 
            dataKey="latency" 
            stroke="#06b6d4" 
            fillOpacity={1} 
            fill="url(#colorLatency)" 
            isAnimationActive={false} // Disable animation for real-time feel
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};