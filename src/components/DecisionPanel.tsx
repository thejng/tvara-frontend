// src/components/DecisionPanel.tsx

import React, { useState, useEffect, useMemo } from 'react';
import { Zap, Brain, TrendingUp, Clock, AlertTriangle, CheckCircle, XCircle, BarChart3, Target, Lightbulb } from 'lucide-react';
import { SimulationResult } from '@/types/simulation';

interface AIDecision {
  id: string;
  timestamp: Date;
  type: 'routing' | 'priority' | 'timing' | 'resource';
  description: string;
  impact: string;
  confidence: number;
  status: 'pending' | 'accepted' | 'rejected' | 'implemented';
  trainId: string;
  trainName: string;
  expectedSavings: number;
  reasoning: string[];
}

type DecisionPanelProps = {
  simulationResult: SimulationResult | null;
};

const DecisionPanel: React.FC<DecisionPanelProps> = ({ simulationResult }) => {
  const [decisions, setDecisions] = useState<AIDecision[]>([
    {
      id: 'D001',
      timestamp: new Date(),
      type: 'priority',
      description: 'Grant priority to Rajdhani Express at Junction S002',
      impact: 'Reduces overall network delay by 8.5 minutes',
      confidence: 94,
      status: 'pending',
      trainId: 'T001',
      trainName: 'Rajdhani Express',
      expectedSavings: 8.5,
      reasoning: [
        'High-priority express train with 400+ passengers',
        'Minimal impact on lower-priority freight traffic',
        'Optimizes connection schedules downstream'
      ]
    },
    {
      id: 'D002',
      timestamp: new Date(Date.now() - 300000),
      type: 'routing',
      description: 'Reroute Freight 456 via alternate track section',
      impact: 'Prevents congestion bottleneck, improves throughput by 12%',
      confidence: 87,
      status: 'accepted',
      trainId: 'T003',
      trainName: 'Freight 456',
      expectedSavings: 15.2,
      reasoning: [
        'Alternate route has sufficient capacity',
        'Prevents cascade delays for passenger services',
        'Maintains freight schedule within tolerance'
      ]
    },
    {
      id: 'D003',
      timestamp: new Date(Date.now() - 600000),
      type: 'timing',
      description: 'Hold Local 567 at platform for 3 minutes',
      impact: 'Enables clean crossing with express service',
      confidence: 91,
      status: 'implemented',
      trainId: 'T005',
      trainName: 'Local 567',
      expectedSavings: 5.3,
      reasoning: [
        'Strategic hold prevents multiple conflicts',
        'Minimal passenger impact (suburban service)',
        'Optimizes express train punctuality'
      ]
    },
    {
      id: 'D004',
      timestamp: new Date(Date.now() - 900000),
      type: 'resource',
      description: 'Allocate Platform 3 to incoming Shatabdi Express',
      impact: 'Reduces dwell time by 2.5 minutes',
      confidence: 89,
      status: 'rejected',
      trainId: 'T002',
      trainName: 'Shatabdi Express',
      expectedSavings: 2.5,
      reasoning: [
        'Platform closer to main exit reduces passenger flow time',
        'Maintenance crew available for quick turnaround',
        'Previous occupant cleared ahead of schedule'
      ]
    }
  ]);

  const [selectedDecision, setSelectedDecision] = useState<string | null>(null);
  const aiMetrics = useMemo(() => {
    const defaults = {
      totalDecisions: 47,
      acceptanceRate: 78.3,
      avgTimeSavings: 6.8,
      confidenceLevel: 91.2,
      networkEfficiency: 94.5
    };
    if (!simulationResult) return defaults;
    const simCount = simulationResult.recommendations?.length || 0;
    const avgHold = simCount
      ? Number((simulationResult.recommendations.reduce((s, r) => s + (r.duration_minutes || 0), 0) / simCount).toFixed(1))
      : 0;
    return {
      ...defaults,
      totalDecisions: decisions.length + simCount,
      avgTimeSavings: Math.max(defaults.avgTimeSavings, avgHold)
    };
  }, [simulationResult, decisions.length]);

  const handleDecisionAction = (decisionId: string, action: 'accept' | 'reject') => {
    setDecisions(prev => prev.map(decision => 
      decision.id === decisionId 
        ? { ...decision, status: action === 'accept' ? 'accepted' : 'rejected' }
        : decision
    ));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      case 'accepted':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-400" />;
      case 'implemented':
        return <CheckCircle className="w-4 h-4 text-blue-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      case 'accepted':
        return 'text-green-400 bg-green-400/10 border-green-400/30';
      case 'rejected':
        return 'text-red-400 bg-red-400/10 border-red-400/30';
      case 'implemented':
        return 'text-blue-400 bg-blue-400/10 border-blue-400/30';
      default:
        return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'routing':
        return <Target className="w-4 h-4" />;
      case 'priority':
        return <TrendingUp className="w-4 h-4" />;
      case 'timing':
        return <Clock className="w-4 h-4" />;
      case 'resource':
        return <BarChart3 className="w-4 h-4" />;
      default:
        return <Lightbulb className="w-4 h-4" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-green-400';
    if (confidence >= 75) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center space-x-2">
          <Zap className="w-6 h-6 text-yellow-400" />
          <span>AI Decision Support</span>
        </h2>
        <div className="flex items-center space-x-2">
          <Brain className="w-5 h-5 text-blue-400" />
          <span className="text-sm text-gray-400">Neural Network v2.1 Active</span>
        </div>
      </div>

      {/* AI Performance Metrics */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-400">{aiMetrics.totalDecisions}</div>
          <div className="text-xs text-gray-400">Total Decisions</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-400">{aiMetrics.acceptanceRate}%</div>
          <div className="text-xs text-gray-400">Acceptance Rate</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-yellow-400">{aiMetrics.avgTimeSavings}min</div>
          <div className="text-xs text-gray-400">Avg Time Savings</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-400">{aiMetrics.confidenceLevel}%</div>
          <div className="text-xs text-gray-400">Confidence Level</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-orange-400">{aiMetrics.networkEfficiency}%</div>
          <div className="text-xs text-gray-400">Network Efficiency</div>
        </div>
      </div>

      {/* Decision Queue */}
      <div className="grid grid-cols-3 gap-6">
        {/* Pending Decisions */}
        <div className="col-span-2 space-y-4">
          <h3 className="text-lg font-semibold flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-yellow-400" />
            <span>Pending Decisions</span>
          </h3>
          
          {[...((simulationResult?.recommendations || []).map((r, idx) => ({
              id: `SIM-${idx}`,
              timestamp: new Date(),
              type: 'timing' as const,
              description: `${r.action.toUpperCase()} ${r.train} at ${r.at} for ${r.duration_minutes} mins`,
              impact: `Resolves local conflict at ${r.at}`,
              confidence: 90,
              status: 'pending' as const,
              trainId: r.train,
              trainName: r.train,
              expectedSavings: r.duration_minutes,
              reasoning: [r.reason]
            })) as AIDecision[]), ...decisions]
            .filter(d => d.status === 'pending')
            .map((decision) => (
            <div key={decision.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="text-yellow-400">
                    {getTypeIcon(decision.type)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">{decision.description}</h4>
                    <p className="text-sm text-gray-400">Train: {decision.trainName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${getConfidenceColor(decision.confidence)}`}>
                    {decision.confidence}%
                  </div>
                  <div className="text-xs text-gray-400">Confidence</div>
                </div>
              </div>

              <div className="bg-gray-700 rounded p-3 mb-3">
                <p className="text-sm text-green-400 font-medium mb-2">{decision.impact}</p>
                <div className="text-xs text-gray-400">
                  Expected savings: <span className="text-green-400 font-medium">{decision.expectedSavings} minutes</span>
                </div>
              </div>

              <div className="mb-4">
                <h5 className="text-xs font-semibold text-gray-300 mb-2">AI Reasoning:</h5>
                <ul className="text-xs text-gray-400 space-y-1">
                  {decision.reasoning.map((reason, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <div className="w-1 h-1 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => handleDecisionAction(decision.id, 'accept')}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm font-medium"
                >
                  Accept Recommendation
                </button>
                <button
                  onClick={() => handleDecisionAction(decision.id, 'reject')}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm font-medium"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Decision History */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <span>Recent History</span>
          </h3>

          <div className="space-y-3">
            {decisions.filter(d => d.status !== 'pending').map((decision) => (
              <div key={decision.id} className={`bg-gray-800 rounded-lg p-3 border ${getStatusColor(decision.status).split(' ')[2]}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(decision.status)}
                    <div className="text-xs text-gray-400">
                      {decision.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                  <div className={`text-xs px-2 py-1 rounded ${getStatusColor(decision.status)}`}>
                    {decision.status}
                  </div>
                </div>
                
                <h4 className="text-sm font-medium text-white mb-1">
                  {decision.description}
                </h4>
                <p className="text-xs text-gray-400 mb-2">{decision.trainName}</p>
                
                <div className="text-xs">
                  <span className="text-green-400">+{decision.expectedSavings}min saved</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Learning Section */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
          <Brain className="w-5 h-5 text-purple-400" />
          <span>AI Learning & Optimization</span>
        </h3>
        
        <div className="grid grid-cols-3 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-2">Pattern Recognition</h4>
            <div className="text-xs text-gray-400 mb-2">
              Analyzing historical data to identify optimal decision patterns
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div className="bg-purple-400 h-2 rounded-full" style={{ width: '78%' }}></div>
            </div>
            <div className="text-xs text-purple-400 mt-1">78% Pattern Accuracy</div>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-2">Predictive Modeling</h4>
            <div className="text-xs text-gray-400 mb-2">
              Forecasting traffic conflicts and optimal interventions
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div className="bg-blue-400 h-2 rounded-full" style={{ width: '85%' }}></div>
            </div>
            <div className="text-xs text-blue-400 mt-1">85% Prediction Accuracy</div>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-2">Optimization Engine</h4>
            <div className="text-xs text-gray-400 mb-2">
              Real-time route and timing optimization algorithms
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div className="bg-green-400 h-2 rounded-full" style={{ width: '92%' }}></div>
            </div>
            <div className="text-xs text-green-400 mt-1">92% Optimization Score</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DecisionPanel;