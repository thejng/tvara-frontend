// src/components/PerformanceDashboard.tsx

import React, { useMemo, useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Clock, Train, Target, AlertTriangle, Award } from 'lucide-react';
import { SimulationResult } from '@/types/simulation';

type PerformanceDashboardProps = {
  simulationResult: SimulationResult | null;
};

const PerformanceDashboard: React.FC<PerformanceDashboardProps> = ({ simulationResult }) => {
  const [timeRange, setTimeRange] = useState('24h');
  const [selectedMetric, setSelectedMetric] = useState('punctuality');

  const kpis = useMemo(() => ({
    punctuality: { current: 89.2, target: 92.0, trend: 'up', unit: '%' },
    avgDelay: { current: 4.8, target: 3.5, trend: 'up', unit: 'min' },
    throughput: { current: 156, target: 165, trend: 'up', unit: 'trains/hr' },
    utilization: { current: 94.7, target: 90.0, trend: 'up', unit: '%' },
    conflicts: { current: 12, target: 8, trend: 'down', unit: 'per day' },
    efficiency: { current: 91.8, target: 93.0, trend: 'up', unit: '%' }
  } as const), []);

  const derivedKpis = useMemo(() => {
    if (!simulationResult) return kpis;
    const conflictDelta = Math.max(0, (simulationResult.recommendations || []).length - 0);
    const avgHold = (simulationResult.recommendations || []).length
      ? Number((simulationResult.recommendations.reduce((s, r) => s + (r.duration_minutes || 0), 0) / simulationResult.recommendations.length).toFixed(1))
      : kpis.avgDelay.current;
    return {
      ...kpis,
      conflicts: { ...kpis.conflicts, current: Math.max(0, kpis.conflicts.current - conflictDelta) },
      avgDelay: { ...kpis.avgDelay, current: Math.max(0, avgHold) }
    };
  }, [simulationResult, kpis]);

  const performanceData = {
    punctuality: [
      { time: '00:00', value: 92.1 },
      { time: '04:00', value: 94.5 },
      { time: '08:00', value: 87.3 },
      { time: '12:00', value: 89.7 },
      { time: '16:00', value: 85.2 },
      { time: '20:00', value: 91.4 },
      { time: '24:00', value: 89.2 }
    ],
    throughput: [
      { time: '00:00', value: 85 },
      { time: '04:00', value: 45 },
      { time: '08:00', value: 189 },
      { time: '12:00', value: 167 },
      { time: '16:00', value: 201 },
      { time: '20:00', value: 145 },
      { time: '24:00', value: 98 }
    ],
    delays: [
      { time: '00:00', value: 2.1 },
      { time: '04:00', value: 1.8 },
      { time: '08:00', value: 8.5 },
      { time: '12:00', value: 5.7 },
      { time: '16:00', value: 9.2 },
      { time: '20:00', value: 3.8 },
      { time: '24:00', value: 4.8 }
    ]
  };

  const topPerformers = [
    { name: 'Rajdhani Express', onTime: 96.8, avgDelay: 1.2, rank: 1 },
    { name: 'Shatabdi Express', onTime: 94.5, avgDelay: 2.1, rank: 2 },
    { name: 'Duronto Express', onTime: 93.2, avgDelay: 2.8, rank: 3 },
    { name: 'Gatimaan Express', onTime: 92.7, avgDelay: 3.1, rank: 4 },
    { name: 'Vande Bharat', onTime: 91.8, avgDelay: 3.5, rank: 5 }
  ];

  const sectionPerformance = [
    { section: 'Delhi-Ghaziabad', utilization: 87.3, conflicts: 3, efficiency: 92.1 },
    { section: 'Ghaziabad-Aligarh', utilization: 76.8, conflicts: 1, efficiency: 95.6 },
    { section: 'Aligarh-Kanpur', utilization: 82.4, conflicts: 5, efficiency: 89.3 },
    { section: 'Kanpur-Lucknow', utilization: 91.2, conflicts: 2, efficiency: 93.8 },
    { section: 'Delhi-Faridabad', utilization: 68.5, conflicts: 1, efficiency: 96.2 }
  ];

  const getTrendIcon = (trend: string) => {
    return trend === 'up' ? (
      <TrendingUp className="w-4 h-4 text-green-400" />
    ) : (
      <TrendingDown className="w-4 h-4 text-red-400" />
    );
  };

  const getTrendColor = (trend: string) => {
    return trend === 'up' ? 'text-green-400' : 'text-red-400';
  };

  const getPerformanceColor = (current: number, target: number, isInverse: boolean = false) => {
    const ratio = current / target;
    if (isInverse) {
      return ratio <= 1 ? 'text-green-400' : ratio <= 1.2 ? 'text-yellow-400' : 'text-red-400';
    }
    return ratio >= 1 ? 'text-green-400' : ratio >= 0.9 ? 'text-yellow-400' : 'text-red-400';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center space-x-2">
          <BarChart3 className="w-6 h-6 text-blue-400" />
          <span>Performance Dashboard</span>
        </h2>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-blue-400 focus:outline-none"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-6 gap-4">
        {Object.entries(derivedKpis).map(([key, kpi]) => (
          <div
            key={key}
            className={`bg-gray-800 rounded-lg p-4 border-2 transition-all cursor-pointer ${
              selectedMetric === key ? 'border-blue-400' : 'border-transparent hover:border-gray-600'
            }`}
            onClick={() => setSelectedMetric(key)}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-gray-400 uppercase tracking-wide">
                {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
              </div>
              {getTrendIcon(kpi.trend)}
            </div>
            
            <div className="text-2xl font-bold text-white mb-1">
              {kpi.current}{kpi.unit}
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="text-xs text-gray-400">
                Target: {kpi.target}{kpi.unit}
              </div>
              <div className={`text-xs ${getPerformanceColor(kpi.current, kpi.target, key === 'avgDelay' || key === 'conflicts')}`}>
                {key === 'avgDelay' || key === 'conflicts' 
                  ? (kpi.current <= kpi.target ? '✓' : '⚠') 
                  : (kpi.current >= kpi.target ? '✓' : '⚠')
                }
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Performance Chart */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-green-400" />
          <span>{selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)} Trend</span>
        </h3>
        
        <div className="h-64 flex items-end space-x-2 border-b border-gray-700 mb-4">
          {(selectedMetric === 'punctuality' ? performanceData.punctuality :
            selectedMetric === 'throughput' ? performanceData.throughput :
            performanceData.delays).map((point, index) => (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div
                className={`w-full rounded-t ${
                  selectedMetric === 'punctuality' ? 'bg-blue-400' :
                  selectedMetric === 'throughput' ? 'bg-green-400' :
                  'bg-yellow-400'
                } transition-all duration-300`}
                style={{
                  height: `${(point.value / Math.max(...(selectedMetric === 'punctuality' ? performanceData.punctuality :
                    selectedMetric === 'throughput' ? performanceData.throughput :
                    performanceData.delays).map(p => p.value))) * 200}px`
                }}
              ></div>
              <div className="text-xs text-gray-400 mt-2">{point.time}</div>
              <div className="text-xs font-medium text-white">{point.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-2 gap-6">
        {/* Top Performers */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <Award className="w-5 h-5 text-yellow-400" />
            <span>Top Performing Trains</span>
          </h3>
          
          <div className="space-y-3">
            {topPerformers.map((train) => (
              <div key={train.rank} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-yellow-400 text-gray-900 rounded-full font-bold text-sm">
                    {train.rank}
                  </div>
                  <div>
                    <div className="font-medium text-white">{train.name}</div>
                    <div className="text-xs text-gray-400">Avg delay: {train.avgDelay}min</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-green-400">{train.onTime}%</div>
                  <div className="text-xs text-gray-400">On-time</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section Performance */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <Target className="w-5 h-5 text-blue-400" />
            <span>Section Performance</span>
          </h3>
          
          <div className="space-y-3">
            {sectionPerformance.map((section, index) => (
              <div key={index} className="p-3 bg-gray-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium text-white">{section.section}</div>
                  <div className="flex items-center space-x-2">
                    {section.conflicts > 3 && (
                      <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <div className="text-gray-400">Utilization</div>
                    <div className="font-medium text-white">{section.utilization}%</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Conflicts</div>
                    <div className={`font-medium ${section.conflicts <= 2 ? 'text-green-400' : section.conflicts <= 4 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {section.conflicts}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400">Efficiency</div>
                    <div className="font-medium text-blue-400">{section.efficiency}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-purple-400" />
          <span>AI Performance Insights</span>
        </h3>
        
        <div className="grid grid-cols-3 gap-6">
          <div className="bg-gray-700 rounded-lg p-4">
            <h4 className="font-medium text-white mb-2">Peak Hour Analysis</h4>
            <p className="text-sm text-gray-400 mb-3">
              Morning rush (08:00-10:00) shows highest delay variance. AI recommends pre-positioning freight trains.
            </p>
            <div className="text-xs text-green-400">Expected improvement: +12% punctuality</div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4">
            <h4 className="font-medium text-white mb-2">Route Optimization</h4>
            <p className="text-sm text-gray-400 mb-3">
              Delhi-Kanpur section operating at 94.7% capacity. Alternative routing available for freight.
            </p>
            <div className="text-xs text-green-400">Expected improvement: +8% throughput</div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4">
            <h4 className="font-medium text-white mb-2">Predictive Maintenance</h4>
            <p className="text-sm text-gray-400 mb-3">
              Track wear patterns suggest maintenance window needed at Ghaziabad junction within 15 days.
            </p>
            <div className="text-xs text-yellow-400">Preventive action required</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceDashboard;