/**
 * Unit tests for Date Utilities
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { parseRunDate, formatRunDate, formatChartDate } from '../dateUtils';

describe('dateUtils', () => {
  describe('parseRunDate', () => {
    it('should parse valid date strings correctly', () => {
      const dateString = '2024-01-15T10:30:00Z';
      const result = parseRunDate(dateString);
      
      expect(result).toBeInstanceOf(Date);
      expect(result.getTime()).toBe(new Date(dateString).getTime());
    });

    it('should parse local date strings correctly', () => {
      const dateString = '2024-01-15T10:30:00';
      const result = parseRunDate(dateString);
      
      expect(result).toBeInstanceOf(Date);
      expect(result.getTime()).toBe(new Date(dateString).getTime());
    });

    it('should return current date for empty string', () => {
      const result = parseRunDate('');
      const now = new Date();
      
      expect(result).toBeInstanceOf(Date);
      // Should be within 1 second of now
      expect(Math.abs(result.getTime() - now.getTime())).toBeLessThan(1000);
    });

    it('should return current date for null/undefined', () => {
      const result1 = parseRunDate(null as any);
      const result2 = parseRunDate(undefined as any);
      const now = new Date();
      
      expect(result1).toBeInstanceOf(Date);
      expect(result2).toBeInstanceOf(Date);
      expect(Math.abs(result1.getTime() - now.getTime())).toBeLessThan(1000);
      expect(Math.abs(result2.getTime() - now.getTime())).toBeLessThan(1000);
    });

    it('should return current date for invalid date strings', () => {
      const result = parseRunDate('invalid-date');
      const now = new Date();
      
      expect(result).toBeInstanceOf(Date);
      expect(Math.abs(result.getTime() - now.getTime())).toBeLessThan(1000);
    });
  });

  describe('formatRunDate', () => {
    beforeEach(() => {
      // Mock Date.now() to return a consistent time for testing
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2024-01-15T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should return "Today" for today\'s date', () => {
      const todayString = '2024-01-15T10:30:00Z';
      const result = formatRunDate(todayString);
      
      expect(result).toBe('Today');
    });

    it('should return "Yesterday" for yesterday\'s date', () => {
      const yesterdayString = '2024-01-14T10:30:00Z';
      const result = formatRunDate(yesterdayString);
      
      expect(result).toBe('Yesterday');
    });

    it('should return "X days ago" for recent dates', () => {
      const threeDaysAgoString = '2024-01-12T10:30:00Z';
      const result = formatRunDate(threeDaysAgoString);
      
      expect(result).toBe('3 days ago');
    });

    it('should return "X days ago" for dates within 14 days', () => {
      const tenDaysAgoString = '2024-01-05T10:30:00Z';
      const result = formatRunDate(tenDaysAgoString);
      
      expect(result).toBe('10 days ago');
    });

    it('should return formatted date for older dates', () => {
      const oldDateString = '2023-12-01T10:30:00Z';
      const result = formatRunDate(oldDateString);
      
      expect(result).toBe('Dec 1');
    });

    it('should handle edge case of exactly 14 days ago', () => {
      const fourteenDaysAgoString = '2024-01-01T10:30:00Z';
      const result = formatRunDate(fourteenDaysAgoString);
      
      expect(result).toBe('14 days ago');
    });

    it('should handle edge case of 15 days ago', () => {
      const fifteenDaysAgoString = '2023-12-31T10:30:00Z';
      const result = formatRunDate(fifteenDaysAgoString);
      
      expect(result).toBe('Dec 31');
    });
  });

  describe('formatChartDate', () => {
    it('should format date for chart display', () => {
      const dateString = '2024-01-15T10:30:00Z';
      const result = formatChartDate(dateString);
      
      expect(result).toBe('Jan 15');
    });

    it('should handle different months correctly', () => {
      const dateString = '2024-12-25T10:30:00Z';
      const result = formatChartDate(dateString);
      
      expect(result).toBe('Dec 25');
    });

    it('should handle single digit days correctly', () => {
      const dateString = '2024-03-05T10:30:00Z';
      const result = formatChartDate(dateString);
      
      expect(result).toBe('Mar 5');
    });

    it('should handle invalid dates gracefully', () => {
      const result = formatChartDate('invalid-date');
      
      // Should return "Invalid Date" or similar
      expect(result).toContain('Invalid');
    });
  });
});