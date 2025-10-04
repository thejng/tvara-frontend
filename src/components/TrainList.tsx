import React, { useState, useEffect } from 'react';
import { Train, Clock, AlertTriangle, CheckCircle, XCircle, Search, Filter, MoreVertical, Send } from 'lucide-react';

// Defines the structure for our component's state and UI
interface TrainData {
  id: string;
  name: string;
  number: string;
  type: string; // Now a flexible string to accept backend types like 'Rajdhani', 'Superfast'
  source: string;
  destination: string;
  scheduledTime: string;
  actualTime: string;
  status: 'on-time' | 'delayed' | 'cancelled' | 'running' | 'arrived';
  delay: number;
  platform: string;
  priority: number; // This will now hold the official_priority
  nextStation: string;
  distance: number;
  speed: number;
}

// Defines the structure of the data we expect from our new API endpoint
interface ApiTrain {
    id: string;
    name: string;
    train_type: string;
    official_priority: number;
    speed_kmh: number;
    origin: { name: string };
    destination: { name: string };
    stations: Array<{
        departure: string;
        platform: string | number | null;
        name: string;
        distanceFromOrigin: number;
    }>;
}

const TrainList: React.FC = () => {
  const [trains, setTrains] = useState<TrainData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('priority'); // Default sort by priority
  const [isLoading, setIsLoading] = useState(true);
  
  // State for user-defined start and end stations
  const [startStation, setStartStation] = useState('NDLS');
  const [endStation, setEndStation] = useState('MTJ');

  // A reusable function to fetch train data based on current state
  const handleFetchTrains = async () => {
    setIsLoading(true);
    setTrains([]); // Clear old trains to show loading state
    try {
      // FIX: Calling the correct URL with query parameters
      const response = await fetch(`http://localhost:8000/api/trains/section?start_station=${startStation}&end_station=${endStation}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const data: ApiTrain[] = await response.json(); // API now returns a direct array

      const trainsArray: TrainData[] = data.map((train) => ({
        id: train.id,
        name: train.name,
        number: train.id,
        type: train.train_type, // Use the ACCURATE type from the backend
        source: train.origin?.name || 'N/A',
        destination: train.destination?.name || 'N/A',
        scheduledTime: train.stations[0]?.departure?.substring(0, 5) || 'N/A',
        actualTime: train.stations[0]?.departure?.substring(0, 5) || 'N/A',
        status: 'running', // Placeholder, can be enhanced later
        delay: 0, // Placeholder, can be enhanced later
        platform: String(train.stations[0]?.platform ?? 'N/A'),
        priority: train.official_priority, // Use the REAL priority from the backend
        nextStation: train.stations[1]?.name || 'N/A',
        distance: train.stations[1]?.distanceFromOrigin || 0,
        speed: train.speed_kmh, // Use the REAL speed from the backend
      }));

      setTrains(trainsArray);
    } catch (error) {
      console.error("Failed to fetch trains:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Run the fetch once on initial component load
  useEffect(() => {
    handleFetchTrains();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'on-time': case 'running': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'delayed': return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
      case 'cancelled': return <XCircle className="w-4 h-4 text-red-400" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTypeColor = (type: string = '') => {
    const upperType = type.toUpperCase();
    if (['RAJ', 'SHATABDI', 'VANDE', 'GATIMAAN', 'TEJAS', 'DURONTO'].some(t => upperType.includes(t))) return 'text-red-400 bg-red-400/10';
    if (upperType.includes('SUPERFAST')) return 'text-orange-400 bg-orange-400/10';
    if (upperType.includes('EXPRESS')) return 'text-yellow-400 bg-yellow-400/10';
    if (upperType.includes('PASSENGER')) return 'text-blue-400 bg-blue-400/10';
    return 'text-gray-400 bg-gray-400/10';
  };
  
  const getPriorityColor = (priority: number) => {
    if (priority <= 2) return 'text-red-400';
    if (priority <= 5) return 'text-orange-400';
    if (priority <= 9) return 'text-yellow-400';
    return 'text-gray-400';
  };

  // Dynamically create a list of unique train types for the filter dropdown
  const uniqueTrainTypes = [...new Set(trains.map(t => t.type))].sort();

  const filteredTrains = trains
    .filter(train => {
      if (filterType !== 'all' && train.type !== filterType) return false;
      if (searchTerm && !train.name.toLowerCase().includes(searchTerm.toLowerCase()) && !train.number.includes(searchTerm)) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'delay': return b.delay - a.delay;
        case 'priority': return a.priority - b.priority; // Lower number is higher priority
        case 'time': return a.scheduledTime.localeCompare(b.scheduledTime);
        default: return 0;
      }
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center space-x-2"><Train className="w-6 h-6 text-blue-400" /><span>Train Management</span></h2>
        <div className="text-sm text-gray-400">Total Found: {trains.length}</div>
      </div>

      <div className="bg-gray-800 rounded-lg p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-3">
                <div className="flex items-end space-x-2">
                    <div className="flex-1">
                        <label htmlFor="startStation" className="block text-xs font-medium text-gray-400 mb-1">Start Station</label>
                        <input id="startStation" type="text" placeholder="e.g., NDLS" value={startStation} onChange={(e) => setStartStation(e.target.value.toUpperCase())} className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-blue-400 focus:outline-none" />
                    </div>
                    <div className="flex-1">
                        <label htmlFor="endStation" className="block text-xs font-medium text-gray-400 mb-1">End Station</label>
                        <input id="endStation" type="text" placeholder="e.g., MTJ" value={endStation} onChange={(e) => setEndStation(e.target.value.toUpperCase())} className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-blue-400 focus:outline-none" />
                    </div>
                    <button onClick={handleFetchTrains} disabled={isLoading} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-500 flex items-center space-x-2">
                        <Send className="w-4 h-4" />
                        <span>Fetch Trains</span>
                    </button>
                </div>
            </div>
        </div>
        <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input type="text" placeholder="Search trains by name or number..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
            </div>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white">
                <option value="all">All Types</option>
                {uniqueTrainTypes.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white">
                <option value="priority">Sort by Priority</option>
                <option value="delay">Sort by Delay</option>
                <option value="time">Sort by Time</option>
            </select>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Train</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Route</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Schedule</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Priority</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Speed</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {isLoading ? (
                <tr><td colSpan={8} className="text-center py-8 text-gray-400">Loading train data...</td></tr>
              ) : filteredTrains.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-8 text-gray-400">No trains found for this section.</td></tr>
              ) : (
                filteredTrains.map((train) => (
                  <tr key={train.id} className="hover:bg-gray-700 transition-colors">
                    <td className="px-4 py-4"><div><div className="font-medium text-white">{train.name}</div><div className="text-sm text-gray-400">{train.number}</div></div></td>
                    <td className="px-4 py-4"><span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(train.type)}`}>{train.type}</span></td>
                    <td className="px-4 py-4"><div><div className="text-sm text-white">{train.source}</div><div className="text-xs text-gray-400">→ {train.destination}</div></div></td>
                    <td className="px-4 py-4"><div><div className="text-sm text-white">{train.scheduledTime}</div><div className="text-xs text-gray-400">Plat. {train.platform}</div></div></td>
                    <td className="px-4 py-4"><div className="flex items-center space-x-2">{getStatusIcon(train.status)}<span>{train.status}</span></div></td>
                    <td className="px-4 py-4"><div className={`font-bold ${getPriorityColor(train.priority)}`}>{train.priority}</div></td>
                    <td className="px-4 py-4"><div className="text-sm text-white">{train.speed} km/h</div></td>
                    <td className="px-4 py-4"><button className="text-gray-400 hover:text-white"><MoreVertical className="w-4 h-4" /></button></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TrainList;

