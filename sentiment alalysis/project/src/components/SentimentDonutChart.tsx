import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { formatPercentage } from '../lib/utils';

interface SentimentDonutChartProps {
  data: {
    positive: number;
    negative: number;
    neutral: number;
  };
  size?: number;
}

export function SentimentDonutChart({ data, size = 200 }: SentimentDonutChartProps) {
  const total = data.positive + data.negative + data.neutral;
  
  const chartData = [
    { name: 'Positive', value: data.positive, color: '#10b981' },
    { name: 'Negative', value: data.negative, color: '#ef4444' },
    { name: 'Neutral', value: data.neutral, color: '#f59e0b' },
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = (data.value / total) * 100;
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border">
          <p className="text-sm font-medium">{data.name}</p>
          <p className="text-sm text-gray-600">
            {data.value} tweets ({percentage.toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full bg-white rounded-lg shadow-sm border p-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Sentiment Distribution</h3>
        <p className="text-sm text-gray-600">Overall sentiment breakdown</p>
      </div>
      
      <div className="flex items-center justify-between">
        <ResponsiveContainer width={size} height={size}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={size * 0.2}
              outerRadius={size * 0.35}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        
        <div className="flex-1 ml-6">
          <div className="space-y-3">
            {chartData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm font-medium">{item.name}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">{item.value}</div>
                  <div className="text-xs text-gray-500">
                    {formatPercentage(item.value / total)}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 pt-3 border-t">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Total Analyzed</span>
              <span className="text-sm font-semibold">{total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}