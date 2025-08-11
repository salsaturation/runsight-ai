// Simplified date utilities - work directly with database timestamps

/**
 * Return the raw database date string as-is
 */
export const parseRunDate = (dateString: string): string => {
  return dateString || '';
};

/**
 * Show the raw database date as-is without any formatting or conversion
 */
export const formatRunDate = (dateString: string): string => {
  return dateString;
};

/**
 * Show the raw database date as-is for charts
 */
export const formatChartDate = (dateString: string): string => {
  return dateString;
};

