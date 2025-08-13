import React from 'react';
import { EnrichedRun } from '../../types';
import { Zap, TrendingUp, Target } from 'lucide-react';

interface PowerZonesAnalysisProps {
  runs: EnrichedRun[];
  userPhysiology?: {
    bodyWeight?: number;
    maxHeartRate?: number;
    restingHeartRate?: number;
    fitnessLevel?: string;
  };
  className?: string;
}

export const PowerZonesAnalysis: React.FC<PowerZonesAnalysisProps> = ({
  runs,
  userPhysiology = {},
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
      <div className="text-center py-12">
        <div className="p-4 bg-blue-100 rounded-full inline-block mb-6">
          <Zap className="w-12 h-12 text-blue-600" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
          Power & Training Zones
        </h2>
        <p className="text-gray-600 mb-6 max-w-md mx-auto">
          Running power estimation from pace, elevation, and body weight with personalized training zones.
        </p>
        
        <div className="bg-blue-50 rounded-lg p-6 max-w-lg mx-auto mb-8">
          <h3 className="font-medium text-blue-900 mb-4">Coming Soon Features:</h3>
          <div className="space-y-3 text-left">
            <div className="flex items-center text-blue-700">
              <Zap className="w-4 h-4 mr-2" />
              <span className="text-sm">Running power estimation from pace and elevation</span>
            </div>
            <div className="flex items-center text-blue-700">
              <Target className="w-4 h-4 mr-2" />
              <span className="text-sm">Personalized heart rate and pace zones</span>
            </div>
            <div className="flex items-center text-blue-700">
              <TrendingUp className="w-4 h-4 mr-2" />
              <span className="text-sm">Automatic zone recalculation based on fitness</span>
            </div>
          </div>
        </div>
        
        <div className="text-sm text-gray-500">
          This feature is currently in development
        </div>
      </div>
    </div>
  );
};

export default PowerZonesAnalysis;