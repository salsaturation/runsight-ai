// Training Load Dashboard - Entry point for advanced training metrics
import React, { useState, useEffect } from 'react';
import { EnrichedRun, UserPhysiologyData } from '../../types';
import { calculateTRIMP, interpretTRIMP } from '../../lib/training/trainingLoadUtils';
import { calculateACWRFromRuns, getACWRStatusColor } from '../../lib/training/acwrUtils';
import { Activity, Heart, TrendingUp, AlertTriangle, Info } from 'lucide-react';

interface TrainingLoadDashboardProps {
  runs: EnrichedRun[];
  userPhysiology?: UserPhysiologyData;
}

export const TrainingLoadDashboard: React.FC<TrainingLoadDashboardProps> = ({
  runs,
  userPhysiology = {}
}) => {
  const [recentTRIMP, setRecentTRIMP] = useState<number>(0);
  const [acwrStatus, setACWRStatus] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(true);

  useEffect(() => {
    const calculateMetrics = async () => {
      setIsCalculating(true);
      
      try {
        // Calculate TRIMP for most recent run
        if (runs.length > 0) {
          const latestRun = runs[0];
          const trimpResult = calculateTRIMP(latestRun, userPhysiology);
          setRecentTRIMP(trimpResult.value);
        }

        // Calculate ACWR status
        if (runs.length >= 28) {
          const acwrResult = calculateACWRFromRuns(runs, 'trimp');
          setACWRStatus(acwrResult.value);
        }
      } catch (error) {
        console.error('Error calculating training metrics:', error);
      } finally {
        setIsCalculating(false);
      }
    };

    calculateMetrics();
  }, [runs, userPhysiology]);

  const formatTRIMP = (trimp: number) => Math.round(trimp);
  const formatACWR = (acwr: number) => acwr.toFixed(2);

  if (isCalculating) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <Activity className="w-6 h-6 mr-2 text-blue-600" />
            Training Load Analysis
          </h2>
          <div className="text-sm text-gray-500">
            {runs.length} runs analyzed
          </div>
        </div>
        
        <p className="text-gray-600">
          Advanced training metrics to optimize your performance and prevent overtraining.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Recent TRIMP */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Latest TRIMP</h3>
            <Heart className="w-5 h-5 text-red-500" />
          </div>
          
          {recentTRIMP > 0 ? (
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {formatTRIMP(recentTRIMP)}
              </div>
              <div className="text-sm text-gray-600 mb-3">
                {interpretTRIMP(recentTRIMP).description}
              </div>
              <div 
                className="w-full h-2 rounded-full"
                style={{ backgroundColor: interpretTRIMP(recentTRIMP).color + '20' }}
              >
                <div 
                  className="h-2 rounded-full transition-all duration-500"
                  style={{ 
                    backgroundColor: interpretTRIMP(recentTRIMP).color,
                    width: `${Math.min(100, (recentTRIMP / 200) * 100)}%`
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="text-gray-500">
              <div className="text-lg mb-2">No data</div>
              <div className="text-sm">Need heart rate or pace data</div>
            </div>
          )}
        </div>

        {/* ACWR Status */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">ACWR Status</h3>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          
          {acwrStatus ? (
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {formatACWR(acwrStatus.acwr)}
              </div>
              <div className="flex items-center mb-3">
                <div 
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: getACWRStatusColor(acwrStatus.status) }}
                />
                <span className="text-sm font-medium capitalize">
                  {acwrStatus.status.replace('-', ' ')}
                </span>
              </div>
              <div className="text-xs text-gray-600">
                Acute: {acwrStatus.acuteLoad.toFixed(0)} | 
                Chronic: {acwrStatus.chronicLoad.toFixed(0)}
              </div>
            </div>
          ) : (
            <div className="text-gray-500">
              <div className="text-lg mb-2">Calculating...</div>
              <div className="text-sm">Need 28+ days of data</div>
            </div>
          )}
        </div>

        {/* Recommendations */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recommendations</h3>
            {acwrStatus?.status === 'high-risk' ? (
              <AlertTriangle className="w-5 h-5 text-red-500" />
            ) : (
              <Info className="w-5 h-5 text-blue-500" />
            )}
          </div>
          
          <div className="space-y-3">
            {acwrStatus ? (
              <div className="text-sm text-gray-700">
                {acwrStatus.recommendation}
              </div>
            ) : (
              <div className="text-sm text-gray-500">
                Recommendations will appear once sufficient training data is available.
              </div>
            )}
            
            {!userPhysiology.restingHeartRate && (
              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <div className="text-sm text-blue-800">
                  💡 Add your resting and max heart rate for more accurate TRIMP calculations.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Coming Soon */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Coming Soon</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
          <div>• VO2 Max estimation and trends</div>
          <div>• Environmental performance adjustments</div>
          <div>• Running economy analysis</div>
          <div>• Race time predictions</div>
          <div>• Injury risk detection</div>
          <div>• Power estimation for hills</div>
        </div>
        <div className="mt-4 text-xs text-gray-600">
          These features are being developed incrementally. The foundation is now in place!
        </div>
      </div>
    </div>
  );
};