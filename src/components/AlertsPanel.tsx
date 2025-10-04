// src/components/AlertsPanel.tsx

import React, { useState } from 'react';
import { AlertTriangle, Clock, XCircle, CheckCircle, Bell, Filter, Search, RefreshCw } from 'lucide-react';

interface Alert {
  id: string;
  timestamp: Date;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: 'safety' | 'delay' | 'technical' | 'weather' | 'congestion' | 'maintenance';
  title: string;
  description: string;
  location: string;
  trainId?: string;
  trainName?: string;
  status: 'active' | 'acknowledged' | 'resolved';
  aiRecommendation?: string;
  estimatedResolution?: number;
}

const AlertsPanel: React.FC = () => {
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const alerts: Alert[] = [
    {
      id: 'A001',
      timestamp: new Date(),
      severity: 'critical',
      category: 'safety',
      title: 'Signal Failure at Junction S002',
      description: 'Automatic signalling system malfunction detected. Manual control activated.',
      location: 'Ghaziabad Junction',
      status: 'active',
      aiRecommendation: 'Reroute trains via alternate track. Dispatch maintenance crew immediately.',
      estimatedResolution: 45
    },
    {
      id: 'A002',
      timestamp: new Date(Date.now() - 300000),
      severity: 'high',
      category: 'delay',
      title: 'Express Train Running 12 Minutes Late',
      description: 'Rajdhani Express delayed due to preceding freight train congestion.',
      location: 'Delhi-Ghaziabad Section',
      trainId: 'T001',
      trainName: 'Rajdhani Express',
      status: 'acknowledged',
      aiRecommendation: 'Allow priority crossing at next junction. Clear freight trains.',
      estimatedResolution: 8
    },
    {
      id: 'A003',
      timestamp: new Date(Date.now() - 600000),
      severity: 'medium',
      category: 'technical',
      title: 'Track Circuit Irregularity',
      description: 'Intermittent track circuit readings on Track 2, Km 45.6',
      location: 'Aligarh Station',
      status: 'active',
      aiRecommendation: 'Schedule inspection during next maintenance window.',
      estimatedResolution: 120
    },
    {
      id: 'A004',
      timestamp: new Date(Date.now() - 900000),
      severity: 'high',
      category: 'weather',
      title: 'Heavy Fog Warning',
      description: 'Visibility reduced to less than 200m. Speed restrictions in effect.',
      location: 'Delhi-Aligarh Corridor',
      status: 'active',
      aiRecommendation: 'Implement fog safety protocol. Reduce speed to 30 km/h.',
      estimatedResolution: 180
    },
    {
      id: 'A005',
      timestamp: new Date(Date.now() - 1200000),
      severity: 'medium',
      category: 'congestion',
      title: 'Platform Overcrowding',
      description: 'Platform 3 approaching maximum capacity. Passenger safety concern.',
      location: 'New Delhi Station',
      status: 'resolved',
      aiRecommendation: 'Direct passengers to alternate platforms. Announce train delays.',
      estimatedResolution: 15
    },
    {
      id: 'A006',
      timestamp: new Date(Date.now() - 1800000),
      severity: 'low',
      category: 'maintenance',
      title: 'Scheduled Maintenance Reminder',
      description: 'Track maintenance due for Section KM 78-85 within next 48 hours.',
      location: 'Kanpur-Lucknow Section',
      status: 'acknowledged',
      aiRecommendation: 'Coordinate with traffic control. Schedule during low-traffic window.',
      estimatedResolution: 240
    },
    {
      id: 'A007',
      timestamp: new Date(Date.now() - 2400000),
      severity: 'high',
      category: 'technical',
      title: 'Level Crossing Gate Malfunction',
      description: 'Automatic level crossing gate not responding. Manual operation required.',
      location: 'LC Gate 45B, Faridabad',
      status: 'resolved',
      aiRecommendation: 'Station staff for manual operation. Priority repair required.',
      estimatedResolution: 30
    }
  ];

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'high':
        return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case 'medium':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'low':
        return <Bell className="w-5 h-5 text-blue-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-red-500 bg-red-500/10 text-red-400';
      case 'high':
        return 'border-orange-500 bg-orange-500/10 text-orange-400';
      case 'medium':
        return 'border-yellow-500 bg-yellow-500/10 text-yellow-400';
      case 'low':
        return 'border-blue-500 bg-blue-500/10 text-blue-400';
      default:
        return 'border-gray-500 bg-gray-500/10 text-gray-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-red-400 bg-red-400/20';
      case 'acknowledged':
        return 'text-yellow-400 bg-yellow-400/20';
      case 'resolved':
        return 'text-green-400 bg-green-400/20';
      default:
        return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'safety':
        return '🚨';
      case 'delay':
        return '⏱️';
      case 'technical':
        return '⚙️';
      case 'weather':
        return '🌫️';
      case 'congestion':
        return '🚇';
      case 'maintenance':
        return '🔧';
      default:
        return '📋';
    }
  };

  const filteredAlerts = alerts.filter(alert => {
    if (filterSeverity !== 'all' && alert.severity !== filterSeverity) return false;
    if (filterCategory !== 'all' && alert.category !== filterCategory) return false;
    if (searchTerm && !alert.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !alert.location.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const alertCounts = {
    critical: alerts.filter(a => a.severity === 'critical' && a.status === 'active').length,
    high: alerts.filter(a => a.severity === 'high' && a.status === 'active').length,
    medium: alerts.filter(a => a.severity === 'medium' && a.status === 'active').length,
    low: alerts.filter(a => a.severity === 'low' && a.status === 'active').length,
    total: alerts.filter(a => a.status === 'active').length
  };

  const handleAcknowledge = (alertId: string) => {
    // In a real implementation, this would update the alert status
    console.log('Acknowledging alert:', alertId);
  };

  const handleResolve = (alertId: string) => {
    // In a real implementation, this would resolve the alert
    console.log('Resolving alert:', alertId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center space-x-2">
          <AlertTriangle className="w-6 h-6 text-orange-400" />
          <span>System Alerts & Notifications</span>
        </h2>
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Alert Summary */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-red-400">{alertCounts.critical}</div>
          <div className="text-xs text-gray-400">Critical</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-orange-400">{alertCounts.high}</div>
          <div className="text-xs text-gray-400">High</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-yellow-400">{alertCounts.medium}</div>
          <div className="text-xs text-gray-400">Medium</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-400">{alertCounts.low}</div>
          <div className="text-xs text-gray-400">Low</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-white">{alertCounts.total}</div>
          <div className="text-xs text-gray-400">Active Total</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-800 rounded-lg p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search alerts by title or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-blue-400 focus:outline-none"
            />
          </div>
          
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-blue-400 focus:outline-none"
          >
            <option value="all">All Severity</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-blue-400 focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="safety">Safety</option>
            <option value="delay">Delay</option>
            <option value="technical">Technical</option>
            <option value="weather">Weather</option>
            <option value="congestion">Congestion</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 flex-1">
                <div className="flex items-center space-x-2">
                  {getSeverityIcon(alert.severity)}
                  <span className="text-2xl">{getCategoryIcon(alert.category)}</span>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-semibold text-white">{alert.title}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(alert.status)}`}>
                      {alert.status}
                    </span>
                  </div>
                  
                  <p className="text-gray-300 mb-2">{alert.description}</p>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-400 mb-3">
                    <span>📍 {alert.location}</span>
                    <span>🕒 {alert.timestamp.toLocaleTimeString()}</span>
                    {alert.trainName && <span>🚂 {alert.trainName}</span>}
                    {alert.estimatedResolution && (
                      <span>⏱️ Est. {alert.estimatedResolution}min</span>
                    )}
                  </div>
                  
                  {alert.aiRecommendation && (
                    <div className="bg-blue-900/30 border border-blue-700/50 rounded p-3 mb-3">
                      <div className="flex items-start space-x-2">
                        <div className="text-blue-400 font-semibold text-sm">AI Recommendation:</div>
                      </div>
                      <p className="text-blue-200 text-sm mt-1">{alert.aiRecommendation}</p>
                    </div>
                  )}
                </div>
              </div>

              {alert.status === 'active' && (
                <div className="flex flex-col space-y-2">
                  <button
                    onClick={() => handleAcknowledge(alert.id)}
                    className="px-3 py-1 bg-yellow-600 text-white text-sm rounded hover:bg-yellow-700 transition-colors"
                  >
                    Acknowledge
                  </button>
                  <button
                    onClick={() => handleResolve(alert.id)}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                  >
                    Resolve
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredAlerts.length === 0 && (
        <div className="bg-gray-800 rounded-lg p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No Alerts Found</h3>
          <p className="text-gray-400">All systems operating normally or no alerts match your filters.</p>
        </div>
      )}
    </div>
  );
};

export default AlertsPanel;