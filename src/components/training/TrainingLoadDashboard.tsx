// Training Load Dashboard - Entry point for advanced training metrics
import React, { useState, useEffect, useMemo } from 'react';
import { EnrichedRun, UserPhysiologyData } from '../../types';
import { calculateTRIMP, interpretTRIMP } from '../../lib/training/trainingLoadUtils';
import { calculateACWRFromRuns, getACWRStatusColor } from '../../lib/training/acwrUtils';
import { calculateCTLATLTSB } from '../../lib/training/fitnessModelUtils';
import { getComprehensiveVO2MaxAnalysis } from '../../lib/training/vo2MaxUtils';
import { 
  Activity, 
  Heart, 
  TrendingUp, 
  AlertTriangle, 
  Info, 
  Calendar,
  Download,
  Filter,
  BarChart3,
  Target,
  Zap
} from 'lucide-react';

interface TrainingLoadDashboardProps {
  runs: EnrichedRun[];
  userPhysiology?: UserPhysiologyData;
}

interface WeeklyTRIMPData {
  week: string;
  totalTRIMP: number;
  runCount: number;
  avgTRIMP: number;
}

interface RecentRunData {
  run: EnrichedRun;
  trimp: number;
  adjustedPace?: number;
  psiScore?: number;
  vo2MaxEstimate?: number;
}

export const TrainingLoadDashboard: React.FC<TrainingLoadDashboardProps> = ({
  runs,
  userPhysiology = {}
}) => {
  const [dateRange, setDateRange] = useState<'30d' | '60d' | '90d'>('60d');
  const [isCalculating, setIsCalculating] = useState(true);
  const [showExportModal, setShowExportModal] = useState(false);

  // Filter runs by date range
  const filteredRuns = useMemo(() => {
    const days = dateRange === '30d' ? 30 : dateRange === '60d' ? 60 : 90;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return runs.filter(run => new Date(run.start_date_local) >= cutoffDate);
  }, [runs, dateRange]);

  // Calculate comprehensive metrics
  const metrics = useMemo(() => {
    if (filteredRuns.length === 0) return null;

    try {
      // ACWR Status (Requirement 5.1)
      const acwrResult = filteredRuns.length >= 28 
        ? calculateACWRFromRuns(filteredRuns, 'trimp')
        : null;

      // CTL/ATL/TSB for fitness tracking
      const fitnessMetrics = calculateCTLATLTSB(filteredRuns, userPhysiology);

      // VO2 Max Analysis
      const vo2MaxAnalysis = getComprehensiveVO2MaxAnalysis(
        filteredRuns, 
        userPhysiology,
        fitnessMetrics ? {
          currentCTL: fitnessMetrics.ctl,
          currentATL: fitnessMetrics.atl,
          currentTSB: fitnessMetrics.tsb,
          acwrStatus: acwrResult?.value.status || 'optimal',
          weeklyTRIMPTrend: 'stable' // Simplified for now
        } : undefined
      );

      // Weekly TRIMP totals (Requirement 5.2)
      const weeklyData = calculateWeeklyTRIMP(filteredRuns, userPhysiology);

      // Recent runs with detailed metrics (Requirement 5.3)
      const recentRunsData = calculateRecentRunsData(filteredRuns.slice(0, 10), userPhysiology);

      return {
        acwr: acwrResult?.value,
        fitness: fitnessMetrics,
        vo2Max: vo2MaxAnalysis,
        weeklyTRIMP: weeklyData,
        recentRuns: recentRunsData,
        totalRuns: filteredRuns.length
      };
    } catch (error) {
      console.error('Error calculating comprehensive metrics:', error);
      return null;
    }
  }, [filteredRuns, userPhysiology]);

  useEffect(() => {
    setIsCalculating(true);
    // Simulate calculation time for better UX
    const timer = setTimeout(() => setIsCalculating(false), 500);
    return () => clearTimeout(timer);
  }, [filteredRuns]);

  // Helper function to calculate weekly TRIMP data (Requirement 5.2)
  const calculateWeeklyTRIMP = (runs: EnrichedRun[], physiology: UserPhysiologyData): WeeklyTRIMPData[] => {
    const weeks: { [key: string]: { runs: EnrichedRun[], totalTRIMP: number } } = {};
    
    runs.forEach(run => {
      const runDate = new Date(run.start_date_local);
      const weekStart = new Date(runDate);
      weekStart.setDate(runDate.getDate() - runDate.getDay()); // Start of week (Sunday)
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeks[weekKey]) {
        weeks[weekKey] = { runs: [], totalTRIMP: 0 };
      }
      
      const trimpResult = calculateTRIMP(run, physiology);
      weeks[weekKey].runs.push(run);
      weeks[weekKey].totalTRIMP += trimpResult.value;
    });

    return Object.entries(weeks)
      .map(([week, data]) => ({
        week,
        totalTRIMP: Math.round(data.totalTRIMP),
        runCount: data.runs.length,
        avgTRIMP: Math.round(data.totalTRIMP / data.runs.length)
      }))
      .sort((a, b) => new Date(b.week).getTime() - new Date(a.week).getTime())
      .slice(0, 8); // Last 8 weeks
  };

  // Helper function to calculate recent runs data (Requirement 5.3)
  const calculateRecentRunsData = (runs: EnrichedRun[], physiology: UserPhysiologyData): RecentRunData[] => {
    return runs.map(run => {
      const trimpResult = calculateTRIMP(run, physiology);
      
      // For now, we'll use placeholder values for adjusted pace and PSI
      // These will be implemented in future tasks
      const adjustedPace = run.average_speed ? (1000 / run.average_speed) : undefined;
      const psiScore = undefined; // Will be implemented in Task 9
      
      return {
        run,
        trimp: Math.round(trimpResult.value),
        adjustedPace,
        psiScore,
        vo2MaxEstimate: undefined // Could add VO2 max estimate here
      };
    });
  };

  // Helper functions for formatting
  const formatTRIMP = (trimp: number) => Math.round(trimp);
  const formatACWR = (acwr: number) => acwr.toFixed(2);
  const formatPace = (secondsPerKm: number) => {
    const minutes = Math.floor(secondsPerKm / 60);
    const seconds = Math.round(secondsPerKm % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Export functionality (Requirement 5.5)
  const handleExport = () => {
    if (!metrics) return;
    
    const csvData = metrics.recentRuns.map(({ run, trimp, adjustedPace }) => ({
      Date: run.start_date_local.split('T')[0],
      Name: run.name,
      Distance: (run.distance / 1000).toFixed(2),
      Duration: Math.round(run.moving_time / 60),
      TRIMP: trimp,
      'Adjusted Pace': adjustedPace ? formatPace(adjustedPace) : 'N/A',
      'Average HR': run.average_heartrate || 'N/A'
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `training-load-${dateRange}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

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

  if (!metrics) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-8">
          <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Training Data</h3>
          <p className="text-gray-600">Upload some runs to see your training load analysis.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Controls (Requirement 5.5) */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center mb-4 sm:mb-0">
            <Activity className="w-6 h-6 mr-2 text-blue-600" />
            Training Load Dashboard
          </h2>
          
          <div className="flex items-center space-x-3">
            {/* Date Range Filter */}
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as '30d' | '60d' | '90d')}
                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="30d">Last 30 days</option>
                <option value="60d">Last 60 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
            
            {/* Export Button */}
            <button
              onClick={handleExport}
              className="flex items-center space-x-2 px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{metrics.totalRuns} runs analyzed</span>
          <span>Updated {new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {/* Enhanced Metrics Cards (Requirements 5.1, 5.4) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* ACWR Status with Visual Indicators */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">ACWR Status</h3>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          
          {metrics.acwr ? (
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {formatACWR(metrics.acwr.acwr)}
              </div>
              <div className="flex items-center mb-3">
                <div 
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: getACWRStatusColor(metrics.acwr.status) }}
                />
                <span className="text-sm font-medium capitalize">
                  {metrics.acwr.status.replace('-', ' ')}
                </span>
              </div>
              <div className="text-xs text-gray-600">
                Acute: {metrics.acwr.acuteLoad.toFixed(0)} | 
                Chronic: {metrics.acwr.chronicLoad.toFixed(0)}
              </div>
            </div>
          ) : (
            <div className="text-gray-500">
              <div className="text-lg mb-2">Building...</div>
              <div className="text-sm">Need 28+ days of data</div>
            </div>
          )}
        </div>

        {/* Current Fitness (CTL) */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Fitness (CTL)</h3>
            <Target className="w-5 h-5 text-green-500" />
          </div>
          
          {metrics.fitness ? (
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {Math.round(metrics.fitness.ctl)}
              </div>
              <div className="text-sm text-gray-600 mb-3">
                42-day chronic load
              </div>
              <div className="text-xs text-gray-600">
                ATL: {Math.round(metrics.fitness.atl)} | 
                TSB: {Math.round(metrics.fitness.tsb)}
              </div>
            </div>
          ) : (
            <div className="text-gray-500">
              <div className="text-lg mb-2">Building...</div>
              <div className="text-sm">Calculating fitness</div>
            </div>
          )}
        </div>

        {/* VO2 Max Trend */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">VO2 Max</h3>
            <Zap className="w-5 h-5 text-purple-500" />
          </div>
          
          {metrics.vo2Max.currentVO2Max ? (
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {metrics.vo2Max.currentVO2Max.toFixed(1)}
              </div>
              <div className="flex items-center mb-3">
                <div className={`w-3 h-3 rounded-full mr-2 ${
                  metrics.vo2Max.trend.trend === 'improving' ? 'bg-green-500' :
                  metrics.vo2Max.trend.trend === 'declining' ? 'bg-red-500' : 'bg-yellow-500'
                }`} />
                <span className="text-sm font-medium capitalize">
                  {metrics.vo2Max.trend.trend}
                </span>
              </div>
              <div className="text-xs text-gray-600">
                ml/kg/min estimate
              </div>
            </div>
          ) : (
            <div className="text-gray-500">
              <div className="text-lg mb-2">Analyzing...</div>
              <div className="text-sm">Need steady-state runs</div>
            </div>
          )}
        </div>

        {/* Weekly TRIMP Average */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Weekly TRIMP</h3>
            <BarChart3 className="w-5 h-5 text-orange-500" />
          </div>
          
          {metrics.weeklyTRIMP.length > 0 ? (
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {Math.round(metrics.weeklyTRIMP.slice(0, 4).reduce((sum, week) => sum + week.totalTRIMP, 0) / 4)}
              </div>
              <div className="text-sm text-gray-600 mb-3">
                4-week average
              </div>
              <div className="text-xs text-gray-600">
                Last week: {metrics.weeklyTRIMP[0]?.totalTRIMP || 0}
              </div>
            </div>
          ) : (
            <div className="text-gray-500">
              <div className="text-lg mb-2">No data</div>
              <div className="text-sm">Need more runs</div>
            </div>
          )}
        </div>
      </div>

      {/* Weekly TRIMP Chart (Requirement 5.2) */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Weekly Training Load</h3>
          <BarChart3 className="w-5 h-5 text-blue-500" />
        </div>
        
        {metrics.weeklyTRIMP.length > 0 ? (
          <div className="space-y-4">
            <div className="grid grid-cols-8 gap-2">
              {metrics.weeklyTRIMP.map((week, index) => {
                const maxTRIMP = Math.max(...metrics.weeklyTRIMP.map(w => w.totalTRIMP));
                const height = maxTRIMP > 0 ? (week.totalTRIMP / maxTRIMP) * 100 : 0;
                
                return (
                  <div key={week.week} className="text-center">
                    <div className="h-32 flex items-end justify-center mb-2">
                      <div
                        className="w-full bg-blue-500 rounded-t transition-all duration-500 hover:bg-blue-600"
                        style={{ height: `${height}%`, minHeight: height > 0 ? '4px' : '0px' }}
                        title={`Week of ${formatDate(week.week)}: ${week.totalTRIMP} TRIMP`}
                      />
                    </div>
                    <div className="text-xs text-gray-600">
                      {formatDate(week.week)}
                    </div>
                    <div className="text-xs font-medium text-gray-900">
                      {week.totalTRIMP}
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="flex justify-between text-sm text-gray-600 pt-4 border-t">
              <span>Total runs: {metrics.weeklyTRIMP.reduce((sum, w) => sum + w.runCount, 0)}</span>
              <span>Avg weekly: {Math.round(metrics.weeklyTRIMP.reduce((sum, w) => sum + w.totalTRIMP, 0) / metrics.weeklyTRIMP.length)}</span>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>Not enough data for weekly analysis</p>
          </div>
        )}
      </div>

      {/* Recent Runs Table (Requirement 5.3) */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Runs</h3>
          <Calendar className="w-5 h-5 text-blue-500" />
        </div>
        
        {metrics.recentRuns.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 font-medium text-gray-900">Date</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-900">Run</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-900">Distance</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-900">TRIMP</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-900">Pace</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-900">Avg HR</th>
                </tr>
              </thead>
              <tbody>
                {metrics.recentRuns.map(({ run, trimp, adjustedPace }, index) => (
                  <tr key={run.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-2 text-gray-600">
                      {formatDate(run.start_date_local)}
                    </td>
                    <td className="py-3 px-2">
                      <div className="font-medium text-gray-900 truncate max-w-32">
                        {run.name}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right text-gray-900">
                      {(run.distance / 1000).toFixed(1)}km
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        trimp > 150 ? 'bg-red-100 text-red-800' :
                        trimp > 100 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {trimp}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right text-gray-900">
                      {adjustedPace ? formatPace(adjustedPace) : 'N/A'}
                    </td>
                    <td className="py-3 px-2 text-right text-gray-600">
                      {run.average_heartrate ? `${Math.round(run.average_heartrate)} bpm` : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No recent runs to display</p>
          </div>
        )}
      </div>

      {/* Actionable Recommendations (Requirement 5.4) */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Training Recommendations</h3>
          {metrics.acwr?.status === 'high-risk' ? (
            <AlertTriangle className="w-5 h-5 text-red-500" />
          ) : (
            <Info className="w-5 h-5 text-blue-500" />
          )}
        </div>
        
        <div className="space-y-4">
          {/* ACWR-based recommendations */}
          {metrics.acwr && (
            <div className={`p-4 rounded-lg border ${
              metrics.acwr.status === 'high-risk' ? 'bg-red-50 border-red-200' :
              metrics.acwr.status === 'caution' ? 'bg-yellow-50 border-yellow-200' :
              'bg-green-50 border-green-200'
            }`}>
              <div className="font-medium text-gray-900 mb-2">Training Load Status</div>
              <div className="text-sm text-gray-700">
                {metrics.acwr.recommendation}
              </div>
            </div>
          )}

          {/* VO2 Max recommendations */}
          {metrics.vo2Max.recommendations.length > 0 && (
            <div className="p-4 rounded-lg border bg-blue-50 border-blue-200">
              <div className="font-medium text-gray-900 mb-2">Fitness Development</div>
              <ul className="text-sm text-gray-700 space-y-1">
                {metrics.vo2Max.recommendations.slice(0, 2).map((rec, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Data quality recommendations */}
          {!userPhysiology.restingHeartRate && (
            <div className="p-4 rounded-lg border bg-gray-50 border-gray-200">
              <div className="font-medium text-gray-900 mb-2">Improve Data Quality</div>
              <div className="text-sm text-gray-700">
                💡 Add your resting and max heart rate in your profile for more accurate TRIMP calculations and personalized recommendations.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Coming Soon - Reduced */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Coming Soon</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
          <div>• Environmental performance adjustments</div>
          <div>• Running economy analysis</div>
          <div>• Race time predictions</div>
          <div>• Injury risk detection</div>
        </div>
        <div className="mt-4 text-xs text-gray-600">
          VO2 Max estimation is now live! More features coming soon.
        </div>
      </div>
    </div>
  );
};