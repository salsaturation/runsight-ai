// Simplified date utilities - work directly with database timestamps

/**
 * Parse a date string from the database and return a Date object
 * Ultra-simple parsing - no conversion or normalization
 */
export const parseRunDate = (dateString: string): Date => {
  if (!dateString) return new Date(); // Current date as fallback
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? new Date() : date;
};

/**
 * Format a run date for display, handling "Today", "Yesterday", etc.
 * Uses simple date arithmetic without normalization
 */
export const formatRunDate = (dateString: string): string => {
  const runDate = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - runDate.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays <= 14) return `${diffDays} days ago`;
  
  return runDate.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric'
  });
};

/**
 * Format a date for chart display
 * Simple chart date formatting
 */
export const formatChartDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric'
  });
};

