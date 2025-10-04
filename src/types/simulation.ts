export interface StationStop {
  station: string;
  name: string;
  arr: string;
  dep: string;
}

export interface TrainSchedules {
  original: StationStop[];
  updated: StationStop[];
}

export interface SimulationRecommendation {
  train: string;
  action: string;
  at: string;
  duration_minutes: number;
  reason: string;
}

export interface SimulationResult {
  timestamp: string;
  section: string;
  recommendations: SimulationRecommendation[];
  schedules: Record<string, TrainSchedules>;
}

export interface PerformanceOverrides {
  conflicts?: number;
  avgDelayMinutes?: number;
}


