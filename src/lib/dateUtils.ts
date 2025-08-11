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
    // The database stores start_date_local with +00 timezone due to PostgreSQL timestamptz normalization
    // But this was originally the local time when the run happened
    // We need to interpret it as the local date, ignoring the timezone conversion
    
    if (dateString.includes('+00')) {
      const parts = dateString.split(' ');
      if (parts.length < 2) {
        console.warn('Unexpected date format:', dateString);
        return new Date(dateString);
      }
      
      const datePart = parts[0]; // Get "2025-08-09"
      const timeWithTz = parts[1];
      const timePart = timeWithTz.split('+')[0]; // Get "18:39:36"
      
      // The database stores the actual local time but with +00 timezone
      // We need to parse it as UTC and then treat that as the local time
      const utcDateString = `${datePart}T${timePart}Z`;
      const utcDate = new Date(utcDateString);
      
      // Create a new date using the UTC components as local components
      const date = new Date(
        utcDate.getUTCFullYear(),
        utcDate.getUTCMonth(),
        utcDate.getUTCDate(),
        utcDate.getUTCHours(),
        utcDate.getUTCMinutes(),
        utcDate.getUTCSeconds()
      );
      
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        console.warn('Invalid parsed date from:', dateString);
        return new Date();
      }
      
      return date;
    }
    
    // Fallback for dates without timezone info
    const date = new Date(dateString);
    
    // Check if the date is valid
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
 * Calculate the difference in days between two dates, ignoring time
 * This avoids timezone issues when determining "today", "yesterday", etc.
 */
export const getDaysDifference = (date1: Date, date2: Date): number => {
  try {
    // Validate inputs
    if (!date1 || !date2 || isNaN(date1.getTime()) || isNaN(date2.getTime())) {
      console.warn('Invalid dates provided to getDaysDifference:', date1, date2);
      return 0;
    }
    
    const date1Only = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
    const date2Only = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
    
    return Math.floor((date2Only.getTime() - date1Only.getTime()) / (1000 * 60 * 60 * 24));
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
    if (diffDays > 0 && diffDays < 7) return `${diffDays} days ago`;
    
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