import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, Settings, Route, AlertTriangle, CheckCircle, Clock, ArrowRight, Table } from 'lucide-react';
import { SimulationResult } from '@/types/simulation';

// --- Interface Definitions for Type Safety ---

// Types moved to shared at src/types/simulation.ts

type SimulationPanelProps = {
  result: SimulationResult | null;
  onSimulationComplete: (result: SimulationResult | null) => void;
};

const SimulationPanel: React.FC<SimulationPanelProps> = ({ result, onSimulationComplete }) => {
  // --- State Management ---
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startStation, setStartStation] = useState('NDLS');
  const [endStation, setEndStation] = useState('MTJ');
  const [trainIds, setTrainIds] = useState('12724, 12952');
  const [activeTrainTab, setActiveTrainTab] = useState<string>('');

  // --- API Call and State Update ---
  const handleRunSimulation = async () => {
    setIsLoading(true);
    setError(null);
    setActiveTrainTab('');
    
    const trainIdsArray = trainIds.split(',').map(id => id.trim()).filter(id => id);
    if (trainIdsArray.length < 2) {
        setError("Please enter at least two train IDs to simulate a conflict.");
        setIsLoading(false);
        return;
    }

    try {
      const response = await fetch('http://localhost:8000/api/run-simulation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ start_station: startStation, end_station: endStation, train_ids: trainIdsArray }),
      });
      const resultData = await response.json();
      if (!response.ok) throw new Error(resultData.detail || 'An error occurred during simulation.');
      
      onSimulationComplete(resultData);
      // Automatically select the first train in the result to show its schedule
      if (resultData.schedules && Object.keys(resultData.schedules).length > 0) {
        setActiveTrainTab(Object.keys(resultData.schedules)[0]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resetSimulation = () => {
    onSimulationComplete(null);
    setError(null);
    setActiveTrainTab('');
  };

  // --- UI Rendering ---
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center space-x-2">
          <Route className="w-6 h-6 text-green-400" />
          <span>Traffic Simulation & Re-optimization</span>
        </h2>
      </div>

      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2"><Settings className="w-5 h-5 text-blue-400" /><span>Simulation Parameters</span></h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div><label htmlFor="start-station" className="block text-sm font-medium text-gray-300 mb-2">Start Station</label><input id="start-station" type="text" value={startStation} onChange={(e) => setStartStation(e.target.value.toUpperCase())} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" /></div>
          <div><label htmlFor="end-station" className="block text-sm font-medium text-gray-300 mb-2">End Station</label><input id="end-station" type="text" value={endStation} onChange={(e) => setEndStation(e.target.value.toUpperCase())} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" /></div>
          <div className="md:col-span-3"><label htmlFor="train-ids" className="block text-sm font-medium text-gray-300 mb-2">Train IDs (comma-separated)</label><textarea id="train-ids" value={trainIds} onChange={(e) => setTrainIds(e.target.value)} rows={2} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" /></div>
        </div>
        <div className="mt-6 flex items-center space-x-3"><button onClick={handleRunSimulation} disabled={isLoading} className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-600 transition-colors"><Play className="w-4 h-4" /><span>{isLoading ? 'Simulating...' : 'Run Simulation'}</span></button><button onClick={resetSimulation} className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"><RotateCcw className="w-4 h-4" /><span>Reset</span></button></div>
      </div>

      {error && (<div className="bg-red-900/50 border border-red-700 rounded-lg p-4 text-red-300 flex items-center space-x-3"><AlertTriangle className="w-5 h-5 flex-shrink-0" /><div><h4 className="font-bold">Simulation Error</h4><p className="text-sm">{error}</p></div></div>)}
      
      {result && (
        <div className="bg-gray-800 rounded-lg p-6 space-y-6 animate-fade-in">
          <div className="flex items-center space-x-3 text-green-400"><CheckCircle className="w-6 h-6" /><h3 className="text-lg font-semibold">Simulation Complete for Section: {result.section}</h3></div>
          
          <div>
            <h4 className="text-md font-semibold mb-3 flex items-center space-x-2"><AlertTriangle className="w-5 h-5 text-yellow-400" /><span>AI Recommendations</span></h4>
            {result.recommendations.length > 0 ? (<div className="space-y-2">{result.recommendations.map((rec, index) => (<div key={index} className="bg-gray-700 rounded p-3 text-sm"><span className="font-bold text-yellow-400">HOLD</span> train <span className="font-bold text-white">{rec.train}</span> at <span className="font-bold text-white">{rec.at}</span> for <span className="font-bold text-white">{rec.duration_minutes} mins</span>.<p className="text-xs text-gray-400 mt-1">Reason: {rec.reason}</p></div>))}</div>) : <p className="text-sm text-gray-400">No conflicts detected. No re-optimization needed.</p>}
          </div>

          <div>
            <h4 className="text-md font-semibold mb-4 flex items-center space-x-2"><Table className="w-5 h-5 text-blue-400" /><span>Schedule Impact Analysis</span></h4>
            <div className="border-b border-gray-600 flex space-x-4">
              {Object.keys(result.schedules).map(trainId => (
                <button key={trainId} onClick={() => setActiveTrainTab(trainId)} className={`px-4 py-2 text-sm font-medium border-b-2 ${activeTrainTab === trainId ? 'text-blue-400 border-blue-400' : 'text-gray-400 border-transparent hover:text-white'}`}>Train {trainId}</button>
              ))}
            </div>
            <div className="mt-4">
              {activeTrainTab && result.schedules[activeTrainTab] && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-700 text-xs text-gray-300 uppercase"><tr><th className="px-4 py-2">Station</th><th className="px-4 py-2">Original Arrival</th><th className="px-4 py-2">Original Departure</th><th className="px-4 py-2">Re-Optimized Arrival</th><th className="px-4 py-2">Re-Optimized Departure</th></tr></thead>
                    <tbody className="divide-y divide-gray-700">
                      {result.schedules[activeTrainTab].original.map((originalStop, index) => {
                        const updatedStop = result.schedules[activeTrainTab].updated[index];
                        const arrDelayed = originalStop.arr !== updatedStop.arr;
                        const depDelayed = originalStop.dep !== updatedStop.dep;
                        return (
                          <tr key={index} className="bg-gray-800 hover:bg-gray-700/50">
                            <td className="px-4 py-3 font-medium text-white">{originalStop.name} ({originalStop.station})</td>
                            <td className="px-4 py-3">{originalStop.arr}</td>
                            <td className="px-4 py-3">{originalStop.dep}</td>
                            <td className={`px-4 py-3 font-medium ${arrDelayed ? 'text-yellow-400' : 'text-gray-300'}`}>{updatedStop.arr}</td>
                            <td className={`px-4 py-3 font-medium ${depDelayed ? 'text-yellow-400' : 'text-gray-300'}`}>{updatedStop.dep}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimulationPanel;

