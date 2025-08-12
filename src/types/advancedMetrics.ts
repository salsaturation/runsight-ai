// Advanced Training Metrics Type Definitions

export interface UserPhysiologyData {
  restingHeartRate?: number;
  maxHeartRate?: number;
  estimatedWeight?: number; // kg
  lastUpdated?: string;
}

export interface TrainingLoadMetrics {
  trimp: number;
  estimatedTRIMP?: number; // when HR data unavailable
  acwr: {
    distance: number;
    trimp: number;
    status: 'optimal' | 'caution' | 'high-risk' | 'detraining';
    recommendation?: string;
  };
  ctl: number; // Chronic Training Load (42-day EWMA)
  atl: number; // Acute Training Load (7-day EWMA)
  tsb: number; // Training Stress Balance (CTL - ATL)
  recommendations: string[];
}

export interface PerformanceMetrics {
  vo2MaxEstimate?: number;
  vo2MaxTrend: 'improving' | 'stable' | 'declining';
  vo2MaxConfidence?: number; // 0-1
  runningEconomy: {
    heartRateToPaceRatio?: number;
    efficiencyTrend: 'improving' | 'stable' | 'declining';
    optimalPaceZone?: { min: number; max: number }; // seconds per km
  };
  paceDecoupling?: {
    percentage: number;
    aerobicEfficiency: 'excellent' | 'good' | 'fair' | 'poor';
  };
  fatigueResistance: {
    score: number; // 0-100
    negativeSpitProbability: number; // 0-1
  };
}

export interface EnvironmentalMetrics {
  adjustedPace?: number; // seconds per km
  psiScore?: number; // Physiological Strain Index 0-10
  weatherImpact: {
    temperatureAdjustment: number; // seconds per km
    humidityAdjustment: number; // seconds per km
    windAdjustment: number; // seconds per km
    totalAdjustment: number; // seconds per km
  };
  personalProfile?: {
    optimalTemperature: number;
    heatTolerance: 'low' | 'medium' | 'high';
    coldAdaptation: 'low' | 'medium' | 'high';
  };
}

export interface PredictiveMetrics {
  raceTimePredictions: {
    fiveK: { time: number; confidence: number };
    tenK: { time: number; confidence: number };
    halfMarathon: { time: number; confidence: number };
    marathon: { time: number; confidence: number };
  };
  injuryRisk: {
    score: number; // 0-100
    level: 'low' | 'moderate' | 'high' | 'critical';
    factors: string[];
  };
  overreachingDetection: {
    status: 'normal' | 'functional' | 'non-functional' | 'overtraining';
    confidence: number; // 0-1
    indicators: string[];
  };
}

export interface AdvancedRunMetrics {
  // Training Load Metrics
  trimp?: number;
  estimatedTRIMP?: number;
  
  // Performance Metrics
  vo2MaxEstimate?: number;
  runningEconomyScore?: number;
  paceDecoupling?: number;
  
  // Environmental Metrics
  adjustedPace?: number;
  psiScore?: number;
  weatherImpactScore?: number;
  
  // Power and Efficiency
  estimatedPower?: number; // watts
  elevationAdjustedPace?: number; // seconds per km
  gradeAdjustedPace?: number; // seconds per km
  
  // Pacing Analysis
  pacingConsistency?: number; // 0-100
  fatigueResistanceScore?: number; // 0-100
  paceDecoupling?: number; // percentage decoupling for long runs
  
  // Data Quality and Metadata
  dataQuality: 'high' | 'medium' | 'low';
  calculatedAt: string;
  calculationVersion: string;
  confidenceScore?: number; // 0-1
}

export interface DataQualityAssessment {
  heartRateDataAvailable: boolean;
  weatherDataAvailable: boolean;
  gpsDataQuality: 'high' | 'medium' | 'low';
  elevationDataAvailable: boolean;
  calculationConfidence: number; // 0-1
  missingDataImpact: string[];
  qualityScore: number; // 0-100
}

export interface TrainingZones {
  heartRateZones?: {
    zone1: { min: number; max: number; name: string }; // Recovery
    zone2: { min: number; max: number; name: string }; // Aerobic Base
    zone3: { min: number; max: number; name: string }; // Aerobic Threshold
    zone4: { min: number; max: number; name: string }; // Lactate Threshold
    zone5: { min: number; max: number; name: string }; // VO2 Max
  };
  paceZones?: {
    easy: { min: number; max: number; name: string }; // seconds per km
    moderate: { min: number; max: number; name: string };
    threshold: { min: number; max: number; name: string };
    interval: { min: number; max: number; name: string };
    repetition: { min: number; max: number; name: string };
  };
  lastCalculated: string;
}

export interface ACWRResult {
  acwr: number;
  status: 'optimal' | 'caution' | 'high-risk' | 'detraining';
  acuteLoad: number;
  chronicLoad: number;
  recommendation: string;
  confidence: number; // 0-1
}

export interface PaceDecouplingResult {
  percentage: number;
  aerobicEfficiency: 'excellent' | 'good' | 'fair' | 'poor';
  firstHalfPace: number;
  secondHalfPace: number;
  firstHalfHR?: number;
  secondHalfHR?: number;
  confidence: number;
}

export interface RunningEconomyAnalysis {
  heartRateToPaceRatio: number;
  efficiencyTrend: 'improving' | 'stable' | 'declining';
  optimalPaceZone: { min: number; max: number };
  economyScore: number; // 0-100
  trendConfidence: number; // 0-1
}

export interface AdjustedPaceResult {
  adjustedPace: number; // seconds per km
  originalPace: number; // seconds per km
  adjustments: {
    temperature: number;
    humidity: number;
    wind: number;
    elevation: number;
    total: number;
  };
  confidence: number; // 0-1
}

export interface EnvironmentalProfile {
  optimalTemperature: number;
  optimalHumidity: number;
  heatTolerance: 'low' | 'medium' | 'high';
  coldAdaptation: 'low' | 'medium' | 'high';
  windSensitivity: 'low' | 'medium' | 'high';
  performanceByTemperature: Array<{
    tempRange: string;
    avgPaceAdjustment: number;
    runCount: number;
  }>;
  performanceByHumidity: Array<{
    humidityRange: string;
    avgPaceAdjustment: number;
    runCount: number;
  }>;
  lastCalculated: string;
}

export interface RaceTimePredictions {
  fiveK: { time: number; confidence: number; pacePerKm: number };
  tenK: { time: number; confidence: number; pacePerKm: number };
  halfMarathon: { time: number; confidence: number; pacePerKm: number };
  marathon: { time: number; confidence: number; pacePerKm: number };
  basedOn: {
    currentVO2Max?: number;
    recentPerformance: boolean;
    trainingLoad: boolean;
    environmentalFactors: boolean;
  };
  calculatedAt: string;
}

export interface InjuryRiskAssessment {
  score: number; // 0-100
  level: 'low' | 'moderate' | 'high' | 'critical';
  factors: Array<{
    factor: string;
    impact: 'low' | 'medium' | 'high';
    description: string;
  }>;
  recommendations: string[];
  confidence: number; // 0-1
  calculatedAt: string;
}

export interface OverreachingDetection {
  status: 'normal' | 'functional' | 'non-functional' | 'overtraining';
  confidence: number; // 0-1
  indicators: Array<{
    indicator: string;
    severity: 'low' | 'medium' | 'high';
    trend: 'improving' | 'stable' | 'worsening';
  }>;
  recommendations: string[];
  monitoringAdvice: string[];
  calculatedAt: string;
}

export interface TrainingRecommendation {
  type: 'recovery' | 'maintain' | 'increase' | 'taper' | 'build';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  actionItems: string[];
  timeframe: string; // e.g., "next 1-2 weeks"
  basedOn: string[]; // factors that led to this recommendation
}

export interface FitnessProgressMetrics {
  vo2MaxProgression: Array<{
    date: string;
    value: number;
    confidence: number;
  }>;
  runningEconomyProgression: Array<{
    date: string;
    value: number;
    trend: 'improving' | 'stable' | 'declining';
  }>;
  trainingLoadProgression: Array<{
    date: string;
    ctl: number;
    atl: number;
    tsb: number;
  }>;
  performanceMarkers: Array<{
    date: string;
    distance: number;
    pace: number;
    adjustedPace: number;
    effortLevel: number;
  }>;
}

// Utility types for calculations
export interface CalculationContext {
  userPhysiology: UserPhysiologyData;
  historicalRuns: any[]; // EnrichedRun[] but avoiding circular dependency
  trainingProfile?: any; // UserTrainingProfile
  environmentalProfile?: EnvironmentalProfile;
  calculationDate: string;
}

export interface MetricCalculationResult<T> {
  value: T;
  confidence: number;
  dataQuality: DataQualityAssessment;
  calculationMethod: string;
  warnings?: string[];
}

// Export utility type for metric updates
export interface MetricUpdate {
  runId: string;
  metrics: Partial<AdvancedRunMetrics>;
  calculatedAt: string;
}