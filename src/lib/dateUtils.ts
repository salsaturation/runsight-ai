// Date utilities for consistent timezone handling across the app

/**
 * Parse a date string from the database and return a Date object
 * Handles timezone issues by ensuring consistent interpretation
 */
export const parseRunDate = (dateString: string): Date => {
  // Handle the case where the database returns dates with +00 timezone
  // but they're actually local times that should be interpreted as such
  let date: Date;
  
  if (dateString.includes('+00')) {
    // Remove the +00 timezone and parse as local time
    const localDateString = dateString.replace('+00', '');
    date = new Date(localDateString);
  } else {
    date = new Date(dateString);
  }
  
  // Check if the date is valid
  if (isNaN(date.getTime())) {
    console.warn('Invalid date string:', dateString);
    return new Date();
  }
  
  return date;
};

/**
 * Calculate the difference in days between two dates, ignoring time
 * This avoids timezone issues when determining "today", "yesterday", etc.
 */
export const getDaysDifference = (date1: Date, date2: Date): number => {
  const date1Only = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const date2Only = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
  
  return Math.floor((date2Only.getTime() - date1Only.getTime()) / (1000 * 60 * 60 * 24));
};

/**
 * Format a run date for display, handling "Today", "Yesterday", etc.
 */
export const formatRunDate = (dateString: string): string => {
  const date = parseRunDate(dateString);
  const now = new Date();
  const diffDays = getDaysDifference(date, now);
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays === -1) return 'Tomorrow'; // Handle edge case
  if (diffDays > 0 && diffDays < 7) return `${diffDays} days ago`;
  
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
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