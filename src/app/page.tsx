// app/page.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { Train, AlertTriangle, BarChart3, Settings, Users, Clock, TrendingUp, Zap, MapPin, Route, Timer, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import NetworkMap from '@/components/NetworkMap';
import TrainList from '@/components/TrainList';
import PerformanceDashboard from '@/components/PerformanceDashboard';
import DecisionPanel from '@/components/DecisionPanel';
import SimulationPanel from '@/components/SimulationPanel';
import AlertsPanel from '@/components/AlertsPanel';
import { SimulationResult } from '@/types/simulation';

export default function Home() {
  const [activeTab, setActiveTab] = useState('overview');
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [systemStatus, setSystemStatus] = useState('optimal');
  const [lastResult, setLastResult] = useState<SimulationResult | null>(null);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    // Initialize immediately on client to avoid SSR/client mismatch
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const tabs = [
    { id: 'overview', label: 'Network Overview', icon: MapPin },
    { id: 'trains', label: 'Train Management', icon: Train },
    { id: 'decisions', label: 'AI Decisions', icon: Zap },
    { id: 'simulation', label: 'Simulation', icon: Route },
    { id: 'performance', label: 'Performance', icon: BarChart3 },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'critical': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'optimal': return CheckCircle;
      case 'warning': return AlertCircle;
      case 'critical': return XCircle;
      default: return CheckCircle;
    }
  };

  const StatusIcon = getStatusIcon(systemStatus);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Train className="w-8 h-8 text-blue-400" />
              <div>
                <h1 className="text-xl font-bold">TVARA </h1>
                <p className="text-sm text-gray-400">Section Controller Dashboard - Zone 1A</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <StatusIcon className={`w-5 h-5 ${getStatusColor(systemStatus)}`} />
              <span className={`text-sm font-medium ${getStatusColor(systemStatus)}`}>
                System {systemStatus.charAt(0).toUpperCase() + systemStatus.slice(1)}
              </span>
            </div>
            <div className="text-right">
              {hasMounted && (
                <>
                  <div className="text-sm font-medium">
                    {currentTime
                      ? currentTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })
                      : ''}
                  </div>
                  <div className="text-xs text-gray-400">
                    {currentTime ? currentTime.toLocaleDateString('en-US') : ''}
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-gray-400" />
              <span className="text-sm">Controller: JNG</span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-gray-800 border-b border-gray-700 px-6">
        <div className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-400 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-white hover:border-gray-600'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content (keep components mounted to preserve state) */}
      <main className="p-6">
        <div className={activeTab === 'overview' ? '' : 'hidden'}>
          <NetworkMap />
        </div>
        <div className={activeTab === 'trains' ? '' : 'hidden'}>
          <TrainList />
        </div>
        <div className={activeTab === 'decisions' ? '' : 'hidden'}>
          <DecisionPanel simulationResult={lastResult} />
        </div>
        <div className={activeTab === 'simulation' ? '' : 'hidden'}>
          <SimulationPanel
            result={lastResult}
            onSimulationComplete={(result) => setLastResult(result)}
          />
        </div>
        <div className={activeTab === 'performance' ? '' : 'hidden'}>
          <PerformanceDashboard simulationResult={lastResult} />
        </div>
        <div className={activeTab === 'alerts' ? '' : 'hidden'}>
          <AlertsPanel />
        </div>
      </main>

      {/* Quick Stats Footer */}
      <footer className="bg-gray-800 border-t border-gray-700 px-6 py-3">
        <div className="grid grid-cols-6 gap-6 text-center">
          <div>
            <div className="text-2xl font-bold text-green-400">24</div>
            <div className="text-xs text-gray-400">Active Trains</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-400">89.2%</div>
            <div className="text-xs text-gray-400">On-Time Performance</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-yellow-400">156</div>
            <div className="text-xs text-gray-400">Trains/Hour</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-400">2.3min</div>
            <div className="text-xs text-gray-400">Avg Delay</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-orange-400">94.7%</div>
            <div className="text-xs text-gray-400">Track Utilization</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-400">3</div>
            <div className="text-xs text-gray-400">Active Conflicts</div>
          </div>
        </div>
      </footer>
    </div>
  );
}