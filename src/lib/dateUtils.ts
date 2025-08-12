// Simplified date utilities - work directly with database timestamps

/**
 * Return the raw database date string as-is
 */
export const parseRunDate = (dateString: string): string => {
  return dateString || '';
};

/**
 * Format database date string to DD MMM format (e.g., "09 Aug", "12 Jul")
 */
export const formatRunDate = (dateString: string): string => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString; // Return original if invalid
  
  const day = date.getDate().toString().padStart(2, '0');
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  
  return `${day} ${month}`;
};

/**
 * Format database date string for charts in DD MMM format (e.g., "09 Aug", "12 Jul")
 */
export const formatChartDate = (dateString: string): string => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString; // Return original if invalid
  
  const day = date.getDate().toString().padStart(2, '0');
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  
  return `${day} ${month}`;
};

