import React from 'react';
import { EnrichedRun } from '../../types';
import { CloudRain, Thermometer, Wind, Droplets } from 'lucide-react';

interface EnvironmentalAnalysisProps {
  runs: EnrichedRun[];
  className?: string;
}

export const EnvironmentalAnalysis: React.FC<EnvironmentalAnalysisProps> = ({
  runs,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
      <div className="text-center py-12">
        <div className="p-4 bg-green-100 rounded-full inline-block mb-6">
          <CloudRain className="w-12 h-12 text-green-600" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
          Environmental Performance Analysis
        </h2>
        <p className="text-gray-600 mb-6 max-w-md mx-auto">
          Weather impact analysis, heat stress monitoring, and environmental performance optimization.
        </p>
        
        <div className="bg-green-50 rounded-lg p-6 max-w-lg mx-auto mb-8">
          <h3 className="font-medium text-green-900 mb-4">Coming Soon Features:</h3>
          <div className="space-y-3 text-left">
            <div className="flex items-center text-green-700">
              <Thermometer className="w-4 h-4 mr-2" />
              <span className="text-sm">Weather-adjusted pace calculations</span>
            </div>
            <div className="flex items-center text-green-700">
              <Droplets className="w-4 h-4 mr-2" />
              <span className="text-sm">Physiological Strain Index (PSI) monitoring</span>
            </div>
            <div className="flex items-center text-green-700">
              <Wind className="w-4 h-4 mr-2" />
              <span className="text-sm">Personal heat tolerance profiling</span>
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

export default EnvironmentalAnalysis;