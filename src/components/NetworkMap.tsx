// src/components/NetworkMap.tsx

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Train, AlertTriangle, Clock, Zap, Route, ArrowRight } from 'lucide-react';

interface Station {
  id: string;
  name: string;
  lon: number;
  lat: number;
  type: 'junction' | 'terminal' | 'station';
  platforms: number;
  occupancy: number;
}

interface TrainPosition {
  id: string;
  name: string;
  x: number;
  y: number;
  direction: number;
  priority: 'express' | 'passenger' | 'freight' | 'maintenance';
  status: 'running' | 'delayed' | 'stopped' | 'waiting';
  delay: number;
  speed: number;
}

const NetworkMap: React.FC = () => {
  const [trains, setTrains] = useState<TrainPosition[]>([]);
  const [startStation, setStartStation] = useState('NDLS');
  const [endStation, setEndStation] = useState('MTJ');
  const [timeMultiplier, setTimeMultiplier] = useState(1); // 1x, 2x, 5x, 10x
  const [customMultiplier, setCustomMultiplier] = useState('');
  const animationRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);

  const [stations, setStations] = useState<Station[]>([]);
  const [simClock, setSimClock] = useState<Date | null>(null);
  const baseDateRef = useRef<Date | null>(null);
  const [sectionTrainsData, setSectionTrainsData] = useState<any[]>([]);

  const [selectedTrain, setSelectedTrain] = useState<string | null>(null);
  const [aiRecommendations, setAiRecommendations] = useState<{ type: string; message: string; impact: string; }[]>([]);

  // Fetch section trains from backend and seed positions
  useEffect(() => {
    let abort = false;
    const fetchTrains = async () => {
      try {
        const res = await fetch(`http://localhost:8000/api/trains/section?start_station=${startStation}&end_station=${endStation}`);
        const data = await res.json();
        if (abort) return;
        const seeded: TrainPosition[] = (data || []).map((t: any, idx: number) => ({
          id: t.id || `T${idx + 1}`,
          name: t.name || t.id || `Train ${idx + 1}`,
          x: 0,
          y: 0,
          direction: 0,
          priority: (t.type || 'express').toLowerCase(),
          status: 'running',
          delay: 0,
          speed: t.speed_kmh || 60,
        }));
        setTrains(seeded);
        setSectionTrainsData(data || []);
        setAiRecommendations([]);
        // Build station list from the first route that includes the section, using real coordinates if present
        const chooseRoute = (data || []).find((t: any) => {
          const codes = (t.stations || []).map((s: any) => s.code);
          return codes.includes(startStation) && codes.includes(endStation) && codes.indexOf(startStation) < codes.indexOf(endStation);
        });
        if (chooseRoute) {
          const codes = chooseRoute.stations.map((s: any) => s.code);
          const startIdx = codes.indexOf(startStation);
          const endIdx = codes.indexOf(endStation);
          const segment = chooseRoute.stations.slice(startIdx, endIdx + 1);
          const derivedStations: Station[] = segment.map((s: any, i: number) => {
            const coords = s.geometry?.coordinates;
            const lon = Array.isArray(coords) ? coords[0] : 0;
            const lat = Array.isArray(coords) ? coords[1] : 0;
            return {
              id: s.code,
              name: s.name || s.code,
              lon,
              lat,
              type: i === 0 || i === segment.length - 1 ? 'terminal' : 'station',
              platforms: 6,
              occupancy: 40 + (i * 8) % 50
            };
          });
          setStations(derivedStations.filter(st => st.lon && st.lat));
        } else {
          setStations([]);
        }
        const now = new Date();
        baseDateRef.current = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        setSimClock(now);
      } catch (e) {
        // noop
      }
    };
    fetchTrains();
    const poll = setInterval(fetchTrains, 15000);
    return () => { abort = true; clearInterval(poll); };
  }, [startStation, endStation]);

  // Project lon/lat to svg coordinates (simple fit)
  const view = { width: 800, height: 400, padding: 40 };
  const bounds = useMemo(() => {
    if (!stations.length) return null;
    const lons = stations.map(s => s.lon);
    const lats = stations.map(s => s.lat);
    const minLon = Math.min(...lons), maxLon = Math.max(...lons);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    return { minLon, maxLon, minLat, maxLat };
  }, [stations]);

  const project = (lon: number, lat: number) => {
    if (!bounds) return { x: 0, y: 0 };
    const { width, height, padding } = view;
    const x = padding + ((lon - bounds.minLon) / Math.max(1e-6, (bounds.maxLon - bounds.minLon))) * (width - padding * 2);
    const y = padding + (1 - (lat - bounds.minLat) / Math.max(1e-6, (bounds.maxLat - bounds.minLat))) * (height - padding * 2);
    return { x, y };
  };

  // Precompute projected station points and track path
  const projectedStations = useMemo(() => stations.map(s => ({ ...s, ...project(s.lon, s.lat) })), [stations, bounds]);
  const trackPath = useMemo(() => {
    if (!projectedStations.length) return '';
    return projectedStations.map((s, i) => `${i === 0 ? 'M' : 'L'} ${s.x} ${s.y}`).join(' ');
  }, [projectedStations]);

  // Build cumulative distances along the projected polyline for interpolation
  const routeSamples = useMemo(() => {
    if (projectedStations.length < 2) return { points: [], dists: [], total: 0 } as const;
    const pts = projectedStations.map(s => ({ x: s.x as number, y: s.y as number }));
    const dists: number[] = [0];
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i].x - pts[i - 1].x;
      const dy = pts[i].y - pts[i - 1].y;
      dists[i] = dists[i - 1] + Math.hypot(dx, dy);
    }
    return { points: pts, dists, total: dists[dists.length - 1] } as const;
  }, [projectedStations]);

  const interpolateOnRoute = (distance: number) => {
    const { points, dists, total } = routeSamples;
    if (!points.length) return { x: 0, y: 0, angle: 0 };
    const d = Math.max(0, Math.min(distance, total));
    let i = 1;
    while (i < dists.length && dists[i] < d) i++;
    const i0 = Math.max(0, i - 1);
    const i1 = Math.min(points.length - 1, i);
    const segLen = dists[i1] - dists[i0] || 1;
    const t = (d - dists[i0]) / segLen;
    const x = points[i0].x + (points[i1].x - points[i0].x) * t;
    const y = points[i0].y + (points[i1].y - points[i0].y) * t;
    const angle = Math.atan2(points[i1].y - points[i0].y, points[i1].x - points[i0].x) * 180 / Math.PI;
    return { x, y, angle };
  };

  // Helpers: parse HH:MM:SS into Date tied to baseDateRef
  const parseTime = (hhmmss: string) => {
    const base = baseDateRef.current || new Date();
    const [h, m, s] = (hhmmss || '00:00:00').split(':').map(Number);
    return new Date(base.getFullYear(), base.getMonth(), base.getDate(), h || 0, m || 0, s || 0);
  };

  // Build per-train schedule legs mapped to route distances
  const trainLegs = useMemo(() => {
    if (!routeSamples.total || !stations.length || !sectionTrainsData.length) return {} as Record<string, Array<{ start: Date; end: Date; d0: number; d1: number }>>;
    const codeToDist = new Map<string, number>();
    projectedStations.forEach((s, idx) => codeToDist.set(s.id, routeSamples.dists[idx] ?? 0));
    const legsByTrain: Record<string, Array<{ start: Date; end: Date; d0: number; d1: number }>> = {};
    for (const t of sectionTrainsData) {
      const codes = (t.stations || []).map((s: any) => s.code);
      const startIdx = codes.indexOf(startStation);
      const endIdx = codes.indexOf(endStation);
      if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) continue;
      const segment = t.stations.slice(startIdx, endIdx + 1);
      const legs: Array<{ start: Date; end: Date; d0: number; d1: number }> = [];
      for (let i = 0; i < segment.length - 1; i++) {
        const a = segment[i];
        const b = segment[i + 1];
        const dep = a.departure && a.departure !== '00:00:00' ? parseTime(a.departure) : parseTime(a.arrival || '00:00:00');
        const arr = b.arrival && b.arrival !== '00:00:00' ? parseTime(b.arrival) : parseTime(b.departure || '00:00:00');
        const d0 = codeToDist.get(a.code) ?? 0;
        const d1 = codeToDist.get(b.code) ?? d0;
        if (arr.getTime() > dep.getTime() && d1 >= d0) {
          legs.push({ start: dep, end: arr, d0, d1 });
        }
      }
      if (legs.length) legsByTrain[t.id] = legs;
    }
    return legsByTrain;
  }, [routeSamples, projectedStations, stations, sectionTrainsData, startStation, endStation]);

  // Animate movement with adjustable time multiplier and advance sim clock
  useEffect(() => {
    const step = (timestamp: number) => {
      if (lastTickRef.current == null) lastTickRef.current = timestamp;
      const deltaMs = timestamp - lastTickRef.current;
      const simSeconds = (deltaMs / 1000) * timeMultiplier;
      if (simSeconds > 0) {
        setTrains(prev => prev.map((train, idx) => {
          const legs = trainLegs[sectionTrainsData[idx]?.id];
          if (!simClock || !legs || !legs.length) return train;
          const tms = simClock.getTime() + simSeconds * 1000;
          // Find current leg by time
          let leg = legs.find(l => tms >= l.start.getTime() && tms <= l.end.getTime());
          if (!leg) {
            // before first leg or after last leg
            if (tms < legs[0].start.getTime()) {
              const pos = interpolateOnRoute(legs[0].d0);
              return { ...train, x: pos.x, y: pos.y, direction: pos.angle };
            }
            const last = legs[legs.length - 1];
            const pos = interpolateOnRoute(last.d1);
            return { ...train, x: pos.x, y: pos.y, direction: pos.angle };
          }
          const ratio = (tms - leg.start.getTime()) / Math.max(1, (leg.end.getTime() - leg.start.getTime()));
          const dist = leg.d0 + (leg.d1 - leg.d0) * ratio;
          const pos = interpolateOnRoute(dist);
          // lane offset to reduce clutter
          const lane = (idx % 3) - 1; // -1,0,1
          const laneOffset = 4 * lane;
          const rad = (pos.angle * Math.PI) / 180;
          const x = pos.x + Math.cos(rad + Math.PI / 2) * laneOffset;
          const y = pos.y + Math.sin(rad + Math.PI / 2) * laneOffset;
          return { ...train, x, y, direction: pos.angle };
        }));
        setSimClock(prev => (prev ? new Date(prev.getTime() + simSeconds * 1000) : new Date()));
        lastTickRef.current = timestamp;
      }
      animationRef.current = requestAnimationFrame(step);
    };
    animationRef.current = requestAnimationFrame(step);
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); lastTickRef.current = null; };
  }, [timeMultiplier]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'express': return 'stroke-red-500 fill-red-500';
      case 'passenger': return 'stroke-blue-500 fill-blue-500';
      case 'freight': return 'stroke-yellow-500 fill-yellow-500';
      case 'maintenance': return 'stroke-purple-500 fill-purple-500';
      default: return 'stroke-gray-500 fill-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'text-green-400';
      case 'delayed': return 'text-yellow-400';
      case 'stopped': return 'text-red-400';
      case 'waiting': return 'text-blue-400';
      default: return 'text-gray-400';
    }
  };

  const getOccupancyColor = (occupancy: number) => {
    if (occupancy < 50) return 'fill-green-500';
    if (occupancy < 80) return 'fill-yellow-500';
    return 'fill-red-500';
  };

  return (
    <div className="grid grid-cols-4 gap-6 h-full">
      {/* Network Visualization */}
      <div className="col-span-3 bg-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-blue-400" />
            <span>Network Overview - Section</span>
          </h2>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span className="text-sm">Express</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded"></div>
              <span className="text-sm">Passenger</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded"></div>
              <span className="text-sm">Freight</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-400">Speed</span>
              <select value={timeMultiplier} onChange={(e) => setTimeMultiplier(Number(e.target.value))} className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-xs">
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={5}>5x</option>
                <option value={10}>10x</option>
                <option value={25}>25x</option>
                <option value={50}>50x</option>
                <option value={100}>100x</option>
              </select>
              <input
                type="number"
                placeholder="Custom"
                className="w-20 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-xs"
                value={customMultiplier}
                onChange={(e) => setCustomMultiplier(e.target.value)}
                onBlur={() => {
                  const v = Number(customMultiplier);
                  if (!isNaN(v) && v > 0) setTimeMultiplier(v);
                }}
              />
            </div>
          </div>
        </div>

        <div className="relative bg-gray-900 rounded-lg h-96 overflow-hidden">
          <svg width="100%" height="100%" viewBox="0 0 800 400" className="absolute inset-0">
            {/* Draw track using real station coordinates */}
            {trackPath && (
              <>
                <path d={trackPath} stroke="#6B7280" strokeWidth={6} fill="none" strokeLinecap="round" />
                <path d={trackPath} stroke="#9CA3AF" strokeWidth={2} fill="none" strokeDasharray="6 6" />
              </>
            )}

            {/* Stations with labels */}
            {projectedStations.map((station) => (
              <g key={station.id}>
                <circle
                  cx={(station as any).x}
                  cy={(station as any).y}
                  r="8"
                  className={`${getOccupancyColor(station.occupancy)} stroke-white stroke-2`}
                />
                <text
                  x={(station as any).x}
                  y={(station as any).y - 15}
                  textAnchor="middle"
                  className="fill-white text-xs font-medium"
                >
                  {station.name}
                </text>
                <text
                  x={(station as any).x}
                  y={(station as any).y + 25}
                  textAnchor="middle"
                  className="fill-gray-400 text-xs"
                >
                  {station.occupancy}%
                </text>
              </g>
            ))}
            
            {/* Trains moving along the route */}
            {trains.map((train, i) => {
              const x = train.x || (projectedStations[0] ? (projectedStations[0] as any).x : 100 + i * 15);
              const y = train.y || (projectedStations[0] ? (projectedStations[0] as any).y : 200);
              return (
              <g 
                key={train.id}
                className="cursor-pointer"
                onClick={() => setSelectedTrain(train.id)}
              >
                <circle
                  cx={x}
                  cy={y}
                  r="6"
                  className={`${getPriorityColor(train.priority)} stroke-2 ${selectedTrain === train.id ? 'stroke-white' : ''}`}
                />
                <polygon
                  points={`${x-4},${y-2} ${x+4},${y-2} ${x+6},${y} ${x+4},${y+2} ${x-4},${y+2} ${x-6},${y}`}
                  className={getPriorityColor(train.priority)}
                  transform={`rotate(${train.direction} ${x} ${y})`}
                />
                {selectedTrain === train.id && (
                  <text
                    x={x}
                    y={y - 20}
                    textAnchor="middle"
                    className="fill-white text-xs font-bold bg-gray-800"
                  >
                    {train.name}
                  </text>
                )}
              </g>
            );})}
          </svg>
        </div>
      </div>

      {/* Control Panel */}
      <div className="space-y-6">
        {/* Section Controls */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <Route className="w-5 h-5 text-green-400" />
            <span>Select Section</span>
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Start Station</label>
              <input value={startStation} onChange={(e) => setStartStation(e.target.value.toUpperCase())} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">End Station</label>
              <input value={endStation} onChange={(e) => setEndStation(e.target.value.toUpperCase())} className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm" />
            </div>
            <div className="col-span-2 text-xs text-gray-400">Sim time: {simClock ? simClock.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }) : '--:--:--'}</div>
          </div>
        </div>
        {/* AI Recommendations */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span>AI Recommendations</span>
          </h3>
          <div className="space-y-3">
            {aiRecommendations.length === 0 ? (
              <div className="text-xs text-gray-400">No live recommendations.</div>
            ) : (
              aiRecommendations.map((rec, index) => (
                <div key={index} className="bg-gray-700 rounded p-3">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-400 mt-1" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{rec.message}</p>
                      <p className="text-xs text-green-400 mt-1">{rec.impact}</p>
                    </div>
                  </div>
                  <div className="flex space-x-2 mt-3">
                    <button className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700">Accept</button>
                    <button className="px-3 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700">Decline</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Selected Train Info */}
        {selectedTrain && (
          <div className="bg-gray-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Train className="w-5 h-5 text-blue-400" />
              <span>Train Details</span>
            </h3>
            {(() => {
              const train = trains.find(t => t.id === selectedTrain);
              if (!train) return null;
              return (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Name:</span>
                    <span className="font-medium">{train.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Priority:</span>
                    <span className={`font-medium capitalize ${getPriorityColor(train.priority).replace('stroke-', 'text-').replace('fill-', '')}`}>
                      {train.priority}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Status:</span>
                    <span className={`font-medium capitalize ${getStatusColor(train.status)}`}>
                      {train.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Speed:</span>
                    <span className="font-medium">{train.speed} km/h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Delay:</span>
                    <span className={`font-medium ${train.delay > 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {train.delay > 0 ? `+${train.delay}` : train.delay} min
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
            <Route className="w-5 h-5 text-green-400" />
            <span>Quick Actions</span>
          </h3>
          <div className="space-y-2">
            <button className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
              Optimize All Routes
            </button>
            <button className="w-full px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition-colors">
              Emergency Override
            </button>
            <button className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
              Run Simulation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkMap;