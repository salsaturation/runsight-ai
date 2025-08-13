import React from 'react';
import { EnrichedRun } from '../../types';
import { AlertTriangle, Shield, TrendingDown, Activity } from 'lucide-react';

interface InjuryRiskAnalysisProps {
  runs: EnrichedRun[];
  className?: string;
}

export const InjuryRiskAnalysis: React.FC<InjuryRiskAnalysisProps> = ({
  runs,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
      <div className="text-center py-12">
        <div className="p-4 bg-orange-100 rounded-full inline-block mb-6">
          <AlertTriangle className="w-12 h-12 text-orange-600" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
          Injury Risk Detection
        </h2>
        <p className="text-gray-600 mb-6 max-w-md mx-auto">
          Multi-factor overreaching detection and injury prevention through advanced load monitoring.
        </p>
        
        <div className="bg-orange-50 rounded-lg p-6 max-w-lg mx-auto mb-8">
          <h3 className="font-medium text-orange-900 mb-4">Coming Soon Features:</h3>
          <div className="space-y-3 text-left">
            <div className="flex items-center text-orange-700">
              <Shield className="w-4 h-4 mr-2" />
              <span className="text-sm">Multi-factor overreaching detection</span>
            </div>
            <div className="flex items-center text-orange-700">
              <TrendingDown className="w-4 h-4 mr-2" />
              <span className="text-sm">Graduated warning system</span>
            </div>
            <div className="flex items-center text-orange-700">
              <Activity className="w-4 h-4 mr-2" />
              <span className="text-sm">Safe training return recommendations</span>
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

export default InjuryRiskAnalysis;