import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ChartDataPoint } from '../types/sentiment';
import { formatNumber } from '../lib/utils';

interface SentimentTrendChartProps {
  data: ChartDataPoint[];
  height?: number;
}

export function SentimentTrendChart({ data, height = 300 }: SentimentTrendChartProps) {
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="w-full bg-white rounded-lg shadow-sm border p-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Sentiment Trends Over Time</h3>
        <p className="text-sm text-gray-600">Real-time sentiment analysis of political discourse</p>
      </div>
      
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="timestamp" 
            tickFormatter={formatTime}
            stroke="#6b7280"
            fontSize={12}
          />
          <YAxis 
            tickFormatter={formatNumber}
            stroke="#6b7280"
            fontSize={12}
          />
          <Tooltip 
            formatter={(value: number, name: string) => [formatNumber(value), name]}
            labelFormatter={(timestamp: string) => formatTime(timestamp)}
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="positive"
            stroke="#10b981"
            strokeWidth={2}
            dot={{ fill: '#10b981', strokeWidth: 2, r: 3 }}
            name="Positive"
          />
          <Line
            type="monotone"
            dataKey="negative"
            stroke="#ef4444"
            strokeWidth={2}
            dot={{ fill: '#ef4444', strokeWidth: 2, r: 3 }}
            name="Negative"
          />
          <Line
            type="monotone"
            dataKey="neutral"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ fill: '#f59e0b', strokeWidth: 2, r: 3 }}
            name="Neutral"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}