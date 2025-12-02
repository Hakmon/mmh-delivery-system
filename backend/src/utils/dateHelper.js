import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import isBetween from 'dayjs/plugin/isBetween.js';
import 'dayjs/locale/he.js';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);
dayjs.extend(isBetween);
dayjs.locale('he');

// Set default timezone to Israel
dayjs.tz.setDefault('Asia/Jerusalem');

/**
 * Format date to Hebrew format
 */
export const formatDate = (date, format = 'DD/MM/YYYY') => {
  return dayjs(date).format(format);
};

/**
 * Format date and time
 */
export const formatDateTime = (date, format = 'DD/MM/YYYY HH:mm') => {
  return dayjs(date).format(format);
};

/**
 * Format time only
 */
export const formatTime = (date, format = 'HH:mm') => {
  return dayjs(date).format(format);
};

/**
 * Get relative time (e.g., "לפני 5 דקות")
 */
export const getRelativeTime = (date) => {
  return dayjs(date).fromNow();
};

/**
 * Check if date is today
 */
export const isToday = (date) => {
  return dayjs(date).isSame(dayjs(), 'day');
};

/**
 * Check if date is in range
 */
export const isInRange = (date, startDate, endDate) => {
  return dayjs(date).isBetween(startDate, endDate, 'day', '[]');
};

/**
 * Get start of day
 */
export const startOfDay = (date = new Date()) => {
  return dayjs(date).startOf('day').toDate();
};

/**
 * Get end of day
 */
export const endOfDay = (date = new Date()) => {
  return dayjs(date).endOf('day').toDate();
};

/**
 * Get start of week
 */
export const startOfWeek = (date = new Date()) => {
  return dayjs(date).startOf('week').toDate();
};

/**
 * Get end of week
 */
export const endOfWeek = (date = new Date()) => {
  return dayjs(date).endOf('week').toDate();
};

/**
 * Get start of month
 */
export const startOfMonth = (date = new Date()) => {
  return dayjs(date).startOf('month').toDate();
};

/**
 * Get end of month
 */
export const endOfMonth = (date = new Date()) => {
  return dayjs(date).endOf('month').toDate();
};

/**
 * Add time to date
 */
export const addTime = (date, amount, unit = 'day') => {
  return dayjs(date).add(amount, unit).toDate();
};

/**
 * Subtract time from date
 */
export const subtractTime = (date, amount, unit = 'day') => {
  return dayjs(date).subtract(amount, unit).toDate();
};

/**
 * Get difference between two dates
 */
export const getDifference = (date1, date2, unit = 'day') => {
  return dayjs(date1).diff(dayjs(date2), unit);
};

/**
 * Parse date string
 */
export const parseDate = (dateString, format = 'DD/MM/YYYY') => {
  return dayjs(dateString, format).toDate();
};

/**
 * Check if date is valid
 */
export const isValidDate = (date) => {
  return dayjs(date).isValid();
};

/**
 * Get time ago in Hebrew
 */
export const timeAgoHebrew = (date) => {
  const now = dayjs();
  const then = dayjs(date);
  const diffMinutes = now.diff(then, 'minute');
  const diffHours = now.diff(then, 'hour');
  const diffDays = now.diff(then, 'day');

  if (diffMinutes < 1) return 'הרגע';
  if (diffMinutes < 60) return `לפני ${diffMinutes} דקות`;
  if (diffHours < 24) return `לפני ${diffHours} שעות`;
  if (diffDays < 7) return `לפני ${diffDays} ימים`;
  
  return formatDate(date);
};

/**
 * Get working hours info
 */
export const isWorkingHours = (date = new Date()) => {
  const hour = dayjs(date).hour();
  const day = dayjs(date).day();
  
  // Sunday-Thursday: 8:00-18:00
  // Friday: 8:00-14:00
  // Saturday: Closed
  
  if (day === 6) return false; // Saturday
  
  if (day === 5) { // Friday
    return hour >= 8 && hour < 14;
  }
  
  return hour >= 8 && hour < 18;
};

/**
 * Format duration in minutes to readable string
 */
export const formatDuration = (minutes) => {
  if (minutes < 60) {
    return `${minutes} דקות`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours} שעות`;
  }
  
  return `${hours} שעות ו-${remainingMinutes} דקות`;
};

/**
 * Get date range for reports
 */
export const getDateRange = (period) => {
  const now = dayjs();
  
  switch (period) {
    case 'today':
      return {
        start: now.startOf('day').toDate(),
        end: now.endOf('day').toDate(),
      };
    case 'yesterday':
      return {
        start: now.subtract(1, 'day').startOf('day').toDate(),
        end: now.subtract(1, 'day').endOf('day').toDate(),
      };
    case 'week':
      return {
        start: now.startOf('week').toDate(),
        end: now.endOf('week').toDate(),
      };
    case 'last_week':
      return {
        start: now.subtract(1, 'week').startOf('week').toDate(),
        end: now.subtract(1, 'week').endOf('week').toDate(),
      };
    case 'month':
      return {
        start: now.startOf('month').toDate(),
        end: now.endOf('month').toDate(),
      };
    case 'last_month':
      return {
        start: now.subtract(1, 'month').startOf('month').toDate(),
        end: now.subtract(1, 'month').endOf('month').toDate(),
      };
    case 'year':
      return {
        start: now.startOf('year').toDate(),
        end: now.endOf('year').toDate(),
      };
    default:
      return {
        start: now.startOf('day').toDate(),
        end: now.endOf('day').toDate(),
      };
  }
};

export default {
  formatDate,
  formatDateTime,
  formatTime,
  getRelativeTime,
  isToday,
  isInRange,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  addTime,
  subtractTime,
  getDifference,
  parseDate,
  isValidDate,
  timeAgoHebrew,
  isWorkingHours,
  formatDuration,
  getDateRange,
};
