// Date utilities for consistent timezone handling across the app

/**
 * Parse a date string from the database and return a Date object
 * Handles timezone issues by ensuring consistent interpretation
 */
export const parseRunDate = (dateString: string): Date => {
  // Handle null, undefined, or empty strings
  if (!dateString || typeof dateString !== 'string') {
    console.warn('Invalid date string provided:', dateString);
    return new Date();
  }

  try {
    // For now, let's use the simple approach that works with PaceTrendChart
    // We can refine this later if needed
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      console.warn('Invalid date string:', dateString);
      return new Date();
    }
    
    return date;
  } catch (error) {
    console.error('Error parsing date:', dateString, error);
    return new Date();
  }
};

/**
 * Calculate the difference in days between a past date and now
 * Returns positive number for days ago, negative for future dates
 */
export const getDaysDifference = (pastDate: Date, currentDate: Date = new Date()): number => {
  try {
    // Validate inputs
    if (!pastDate || !currentDate || isNaN(pastDate.getTime()) || isNaN(currentDate.getTime())) {
      console.warn('Invalid dates provided to getDaysDifference:', pastDate, currentDate);
      return 0;
    }
    
    // Create date-only versions to avoid time zone issues
    // Set to noon to avoid DST issues
    const pastDateOnly = new Date(pastDate.getFullYear(), pastDate.getMonth(), pastDate.getDate(), 12, 0, 0);
    const currentDateOnly = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), 12, 0, 0);
    
    // Calculate difference: current - past = positive for past dates
    const diffMs = currentDateOnly.getTime() - pastDateOnly.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    
    // Debug logging to understand what's happening
    console.log('Date diff debug:', {
      pastDate: pastDate.toISOString(),
      currentDate: currentDate.toISOString(),
      pastDateOnly: pastDateOnly.toISOString(),
      currentDateOnly: currentDateOnly.toISOString(),
      diffMs,
      diffDays
    });
    
    return diffDays;
  } catch (error) {
    console.error('Error calculating day difference:', error);
    return 0;
  }
};

/**
 * Format a run date for display, handling "Today", "Yesterday", etc.
 */
export const formatRunDate = (dateString: string): string => {
  try {
    const date = parseRunDate(dateString);
    const now = new Date();
    const diffDays = getDaysDifference(date, now);
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays === -1) return 'Tomorrow'; // Handle edge case
    if (diffDays > 1 && diffDays <= 14) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  } catch (error) {
    console.error('Error formatting run date:', dateString, error);
    return 'Unknown date';
  }
};

/**
 * Format a date for chart display
 */
export const formatChartDate = (dateString: string): string => {
  const date = parseRunDate(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric'
  });
};

/**
 * Check if a run date falls within a given period
 */
export const isRunInPeriod = (runDateString: string, startDate: Date, endDate?: Date): boolean => {
  const runDate = parseRunDate(runDateString);
  
  if (endDate) {
    return runDate >= startDate && runDate <= endDate;
  }
  
  return runDate >= startDate;
};

/**
 * Get data freshness indicator text
 */
export const getDataFreshnessText = (latestRunDateString: string): string => {
  const diffDays = getDaysDifference(parseRunDate(latestRunDateString), new Date());
  
  if (diffDays === 0) return 'Updated today';
  if (diffDays === 1) return 'Updated yesterday';
  if (diffDays <= 7) return `Updated ${diffDays} days ago`;
  return 'Data may be outdated';
};

/**
 * Debug function to test date parsing - remove in production
 */
export const debugDateParsing = () => {
  // Simulate today being August 11th for testing
  const simulatedToday = new Date('2025-08-11T12:00:00');
  const testDates = [
    '2025-08-09 18:39:36+00', // Should be "2 days ago"
    '2025-08-10 18:39:36+00', // Should be "Yesterday"  
    '2025-08-11 18:39:36+00'  // Should be "Today"
  ];
  
  console.log('=== Date Parsing Debug ===');
  console.log('Simulated current date:', simulatedToday.toLocaleDateString(), simulatedToday.toLocaleTimeString());
  
  testDates.forEach(dateStr => {
    const parsed = parseRunDate(dateStr);
    const diffDays = getDaysDifference(parsed, simulatedToday);
    
    // Manually format to test logic
    let expectedFormat;
    if (diffDays === 0) expectedFormat = 'Today';
    else if (diffDays === 1) expectedFormat = 'Yesterday';
    else if (diffDays > 1 && diffDays < 7) expectedFormat = `${diffDays} days ago`;
    else expectedFormat = parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    console.log(`Input: ${dateStr}`);
    console.log(`Parsed: ${parsed.toLocaleDateString()} ${parsed.toLocaleTimeString()}`);
    console.log(`Days diff: ${diffDays}`);
    console.log(`Expected format: ${expectedFormat}`);
    console.log(`Actual format: ${formatRunDate(dateStr)}`);
    console.log('---');
  });
};