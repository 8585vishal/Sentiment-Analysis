import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingTopic } from '../types/sentiment';
import { formatNumber, formatPercentage } from '../lib/utils';
import { TrendingUp, Globe } from 'lucide-react';

interface TopicsAnalysisProps {
  topics: TrendingTopic[];
}

export function TopicsAnalysis({ topics }: TopicsAnalysisProps) {
  const chartData = topics.map(topic => ({
    name: topic.topic,
    volume: topic.volume,
    positive: topic.sentiment_breakdown.positive * topic.volume,
    negative: topic.sentiment_breakdown.negative * topic.volume,
    neutral: topic.sentiment_breakdown.neutral * topic.volume,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const topic = topics.find(t => t.topic === label);
      if (!topic) return null;

      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border">
          <p className="font-medium mb-2">{label}</p>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Volume:</span>
              <span className="font-medium">{formatNumber(topic.volume)}</span>
            </div>
            <div className="flex justify-between text-green-600">
              <span>Positive:</span>
              <span>{formatPercentage(topic.sentiment_breakdown.positive)}</span>
            </div>
            <div className="flex justify-between text-red-600">
              <span>Negative:</span>
              <span>{formatPercentage(topic.sentiment_breakdown.negative)}</span>
            </div>
            <div className="flex justify-between text-amber-600">
              <span>Neutral:</span>
              <span>{formatPercentage(topic.sentiment_breakdown.neutral)}</span>
            </div>
            <div className="flex justify-between items-center pt-1 border-t">
              <span>Velocity:</span>
              <div className="flex items-center text-blue-600">
                <TrendingUp className="w-3 h-3 mr-1" />
                <span>{topic.trend_velocity.toFixed(1)}x</span>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full bg-white rounded-lg shadow-sm border p-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Trending Topics Analysis</h3>
        <p className="text-sm text-gray-600">Real-time topic sentiment breakdown</p>
      </div>
      
      {topics.length === 0 ? (
        <div className="py-8 text-center">
          <div className="text-gray-400 mb-2">📈</div>
          <p className="text-gray-600">No trending topics available</p>
        </div>
      ) : (
        <div className="space-y-6">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="name" 
                stroke="#6b7280"
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                tickFormatter={formatNumber}
                stroke="#6b7280"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="positive" stackId="a" fill="#10b981" />
              <Bar dataKey="neutral" stackId="a" fill="#f59e0b" />
              <Bar dataKey="negative" stackId="a" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topics.map((topic) => (
              <div key={topic.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">{topic.topic}</h4>
                  <div className="flex items-center text-blue-600 text-sm">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    {topic.trend_velocity.toFixed(1)}x
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Volume:</span>
                    <span className="font-medium">{formatNumber(topic.volume)}</span>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-green-600">Positive</span>
                      <span>{formatPercentage(topic.sentiment_breakdown.positive)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-amber-600">Neutral</span>
                      <span>{formatPercentage(topic.sentiment_breakdown.neutral)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-red-600">Negative</span>
                      <span>{formatPercentage(topic.sentiment_breakdown.negative)}</span>
                    </div>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <div className="flex items-center text-gray-600 mb-1">
                      <Globe className="w-4 h-4 mr-1" />
                      <span className="text-xs">Geographic Distribution</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(topic.geographic_distribution)
                        .sort(([,a], [,b]) => b - a)
                        .slice(0, 3)
                        .map(([country, percentage]) => (
                        <span 
                          key={country}
                          className="text-xs px-2 py-1 bg-gray-100 rounded"
                        >
                          {country}: {formatPercentage(percentage)}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1 pt-2">
                    {topic.related_hashtags.map((hashtag, idx) => (
                      <span 
                        key={idx}
                        className="text-xs text-blue-600 hover:text-blue-800 cursor-pointer"
                      >
                        {hashtag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}