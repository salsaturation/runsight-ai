import React from 'react';
import { EnrichedRun } from '../../types';
import { Trophy, Target, TrendingUp, Clock } from 'lucide-react';

interface RacePredictionsProps {
  runs: EnrichedRun[];
  className?: string;
}

export const RacePredictions: React.FC<RacePredictionsProps> = ({
  runs,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
      <div className="text-center py-12">
        <div className="p-4 bg-purple-100 rounded-full inline-block mb-6">
          <Trophy className="w-12 h-12 text-purple-600" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
          Race Time Predictions
        </h2>
        <p className="text-gray-600 mb-6 max-w-md mx-auto">
          Sophisticated race time predictions using VO2 max, training load, and environmental factors.
        </p>
        
        <div className="bg-purple-50 rounded-lg p-6 max-w-lg mx-auto mb-8">
          <h3 className="font-medium text-purple-900 mb-4">Coming Soon Features:</h3>
          <div className="space-y-3 text-left">
            <div className="flex items-center text-purple-700">
              <Clock className="w-4 h-4 mr-2" />
              <span className="text-sm">Advanced race time predictions (5K, 10K, Half, Marathon)</span>
            </div>
            <div className="flex items-center text-purple-700">
              <Target className="w-4 h-4 mr-2" />
              <span className="text-sm">Environmental adjustment factors</span>
            </div>
            <div className="flex items-center text-purple-700">
              <TrendingUp className="w-4 h-4 mr-2" />
              <span className="text-sm">Confidence intervals based on current fitness</span>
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

export default RacePredictions;