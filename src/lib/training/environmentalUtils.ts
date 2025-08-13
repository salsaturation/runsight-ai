// Environmental utilities for training load dashboard
// Simplified versions of environmental calculations

import { EnrichedRun } from '../../types';

export interface AdjustedPaceResult {
  adjustedPace: number; // seconds per km
  originalPace: number; // seconds per km
  adjustments: {
    temperature: number;
    humidity: number;
    wind: number;
    total: number;
  };
  confidence: number; // 0-1
}

export interface PSIResult {
  psiScore: number; // 0-10 scale
  heatStress: 'low' | 'moderate' | 'high' | 'extreme';
  confidence: number;
}

/**
 * Calculate weather-adjusted pace
 */
export const calculateAdjustedPace = (
  run: EnrichedRun,
  weatherData: any
): AdjustedPaceResult => {
  const originalPace = run.moving_time / (run.distance / 1000);
  
  let tempAdjustment = 0;
  let humidityAdjustment = 0;
  let windAdjustment = 0;
  
  // Temperature adjustment (2-3 sec/km per degree above 20°C)
  if (weatherData.temperature > 20) {
    tempAdjustment = (weatherData.temperature - 20) * 2.5;
  } else if (weatherData.temperature < 5) {
    tempAdjustment = (5 - weatherData.temperature) * 1.5;
  }
  
  // Humidity adjustment (1-2 sec/km per 10% above 60%)
  if (weatherData.humidity > 60) {
    humidityAdjustment = ((weatherData.humidity - 60) / 10) * 1.5;
  }
  
  // Wind adjustment (simplified)
  if (weatherData.wind_speed > 15) {
    windAdjustment = (weatherData.wind_speed - 15) * 0.3;
  }
  
  const totalAdjustment = tempAdjustment + humidityAdjustment + windAdjustment;
  const adjustedPace = Math.max(originalPace - totalAdjustment, originalPace * 0.8);
  
  return {
    adjustedPace,
    originalPace,
    adjustments: {
      temperature: tempAdjustment,
      humidity: humidityAdjustment,
      wind: windAdjustment,
      total: totalAdjustment
    },
    confidence: weatherData.temperature && weatherData.humidity ? 0.8 : 0.5
  };
};

/**
 * Calculate Physiological Strain Index (PSI)
 */
export const calculatePSI = (
  run: EnrichedRun,
  weatherData: any,
  userPhysiology: any = {}
): PSIResult => {
  if (!run.average_heartrate || !weatherData.temperature) {
    return {
      psiScore: 0,
      heatStress: 'low',
      confidence: 0
    };
  }
  
  const maxHR = userPhysiology.maxHeartRate || 190;
  const restingHR = userPhysiology.restingHeartRate || 60;
  
  // Calculate heart rate elevation
  const hrElevation = (run.average_heartrate - restingHR) / (maxHR - restingHR);
  
  // Environmental stress factor
  let envStress = 0;
  if (weatherData.temperature > 25) {
    envStress += (weatherData.temperature - 25) * 0.1;
  }
  if (weatherData.humidity > 70) {
    envStress += (weatherData.humidity - 70) * 0.02;
  }
  
  // PSI calculation (simplified)
  const psiScore = Math.min(10, (hrElevation * 5) + envStress);
  
  let heatStress: 'low' | 'moderate' | 'high' | 'extreme' = 'low';
  if (psiScore > 7) heatStress = 'extreme';
  else if (psiScore > 5) heatStress = 'high';
  else if (psiScore > 3) heatStress = 'moderate';
  
  return {
    psiScore: Math.round(psiScore * 10) / 10,
    heatStress,
    confidence: 0.7
  };
};