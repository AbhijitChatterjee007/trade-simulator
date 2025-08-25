import numeral from 'numeral';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

// Extend dayjs with plugins
dayjs.extend(relativeTime);
dayjs.extend(utc);
dayjs.extend(timezone);

// Number formatting utilities
export const formatCurrency = (
  amount: number, 
  currency: 'INR' | 'USD' = 'INR',
  compact: boolean = false
): string => {
  if (amount === 0) return currency === 'INR' ? '₹0' : '$0';
  
  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  const symbol = currency === 'INR' ? '₹' : '$';
  
  if (compact) {
    if (absAmount >= 10000000) { // 1 crore
      return `${sign}${symbol}${numeral(absAmount / 10000000).format('0.0')}Cr`;
    } else if (absAmount >= 100000) { // 1 lakh
      return `${sign}${symbol}${numeral(absAmount / 100000).format('0.0')}L`;
    } else if (absAmount >= 1000) { // 1 thousand
      return `${sign}${symbol}${numeral(absAmount / 1000).format('0.0')}K`;
    }
  }
  
  if (currency === 'INR') {
    // Indian number format with commas
    return `${sign}${symbol}${numeral(absAmount).format('0,0.00')}`;
  } else {
    // International format
    return `${sign}${symbol}${numeral(absAmount).format('0,0.00')}`;
  }
};

export const formatPercentage = (
  value: number, 
  decimals: number = 2,
  showSign: boolean = true
): string => {
  if (value === 0) return '0%';
  
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${numeral(value).format(`0.${'0'.repeat(decimals)}`)}%`;
};

export const formatNumber = (
  value: number, 
  decimals: number = 0,
  compact: boolean = false
): string => {
  if (value === 0) return '0';
  
  if (compact) {
    if (Math.abs(value) >= 10000000) {
      return `${numeral(value / 10000000).format('0.0')}Cr`;
    } else if (Math.abs(value) >= 100000) {
      return `${numeral(value / 100000).format('0.0')}L`;
    } else if (Math.abs(value) >= 1000) {
      return `${numeral(value / 1000).format('0.0')}K`;
    }
  }
  
  return numeral(value).format(`0,0.${'0'.repeat(decimals)}`);
};

export const formatVolume = (volume: number): string => {
  if (volume >= 10000000) {
    return `${numeral(volume / 10000000).format('0.0')}Cr`;
  } else if (volume >= 100000) {
    return `${numeral(volume / 100000).format('0.0')}L`;
  } else if (volume >= 1000) {
    return `${numeral(volume / 1000).format('0.0')}K`;
  }
  return numeral(volume).format('0,0');
};

// Date formatting utilities
export const formatDate = (
  date: string | Date, 
  format: string = 'DD MMM YYYY'
): string => {
  return dayjs(date).format(format);
};

export const formatTime = (
  date: string | Date, 
  format: string = 'HH:mm:ss'
): string => {
  return dayjs(date).format(format);
};

export const formatDateTime = (
  date: string | Date, 
  format: string = 'DD MMM YYYY HH:mm'
): string => {
  return dayjs(date).format(format);
};

export const formatRelativeTime = (date: string | Date): string => {
  return dayjs(date).fromNow();
};

export const formatMarketTime = (date: string | Date): string => {
  // Convert to IST for Indian markets
  return dayjs(date).tz('Asia/Kolkata').format('DD MMM YYYY HH:mm IST');
};

export const isMarketHours = (): boolean => {
  const now = dayjs().tz('Asia/Kolkata');
  const hour = now.hour();
  const minute = now.minute();
  const currentTime = hour * 60 + minute;
  
  // NSE trading hours: 9:15 AM to 3:30 PM IST
  const marketOpen = 9 * 60 + 15; // 9:15 AM
  const marketClose = 15 * 60 + 30; // 3:30 PM
  
  // Check if it's a weekday (Monday = 1, Sunday = 0)
  const isWeekday = now.day() >= 1 && now.day() <= 5;
  
  return isWeekday && currentTime >= marketOpen && currentTime <= marketClose;
};

// Color utilities for charts and indicators
export const getColorForValue = (
  value: number, 
  type: 'pnl' | 'change' | 'performance' = 'pnl'
): string => {
  if (value > 0) {
    return type === 'pnl' ? '#22c55e' : '#22c55e'; // Green
  } else if (value < 0) {
    return type === 'pnl' ? '#ef4444' : '#ef4444'; // Red
  }
  return '#6b7280'; // Gray for zero
};

export const getBackgroundColorForValue = (
  value: number, 
  alpha: number = 0.1
): string => {
  if (value > 0) {
    return `rgba(34, 197, 94, ${alpha})`; // Green background
  } else if (value < 0) {
    return `rgba(239, 68, 68, ${alpha})`; // Red background
  }
  return `rgba(107, 114, 128, ${alpha})`; // Gray background
};

// Risk and portfolio calculation utilities
export const calculatePortfolioWeight = (
  positionValue: number, 
  totalPortfolioValue: number
): number => {
  if (totalPortfolioValue === 0) return 0;
  return (positionValue / totalPortfolioValue) * 100;
};

export const calculateRiskScore = (
  volatility: number, 
  beta: number, 
  concentrationRisk: number
): number => {
  // Simple risk score calculation (0-100)
  const volScore = Math.min(volatility * 100, 40);
  const betaScore = Math.min(Math.abs(beta - 1) * 20, 30);
  const concScore = Math.min(concentrationRisk, 30);
  
  return Math.round(volScore + betaScore + concScore);
};

export const getRiskLevel = (score: number): {
  level: 'Low' | 'Medium' | 'High' | 'Very High';
  color: string;
} => {
  if (score <= 25) return { level: 'Low', color: '#22c55e' };
  if (score <= 50) return { level: 'Medium', color: '#f59e0b' };
  if (score <= 75) return { level: 'High', color: '#f97316' };
  return { level: 'Very High', color: '#ef4444' };
};

// Chart data utilities
export const prepareChartData = (
  data: Array<{ timestamp: string; value: number }>,
  label: string = 'Value'
) => {
  return {
    labels: data.map(item => formatDate(item.timestamp, 'DD MMM')),
    datasets: [
      {
        label,
        data: data.map(item => item.value),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.1,
      },
    ],
  };
};

export const prepareCandlestickData = (
  data: Array<{
    timestamp: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }>
) => {
  return data.map(item => ({
    time: item.timestamp / 1000, // Convert to seconds for TradingView
    open: item.open,
    high: item.high,
    low: item.low,
    close: item.close,
    volume: item.volume,
  }));
};

// Validation utilities
export const validateSymbol = (symbol: string): boolean => {
  // Basic symbol validation (alphanumeric, dots, hyphens allowed)
  return /^[A-Z0-9.-]+$/i.test(symbol) && symbol.length >= 1 && symbol.length <= 20;
};

export const validatePrice = (price: number): boolean => {
  return price > 0 && price < 1000000 && Number.isFinite(price);
};

export const validateQuantity = (quantity: number): boolean => {
  return quantity > 0 && Number.isInteger(quantity) && quantity <= 100000;
};

// Search and filter utilities
export const searchItems = <T>(
  items: T[],
  searchTerm: string,
  searchFields: (keyof T)[]
): T[] => {
  if (!searchTerm.trim()) return items;
  
  const lowercaseSearch = searchTerm.toLowerCase();
  
  return items.filter(item =>
    searchFields.some(field => {
      const value = item[field];
      if (typeof value === 'string') {
        return value.toLowerCase().includes(lowercaseSearch);
      } else if (typeof value === 'number') {
        return value.toString().includes(lowercaseSearch);
      }
      return false;
    })
  );
};

export const sortItems = <T>(
  items: T[],
  sortField: keyof T,
  sortOrder: 'asc' | 'desc' = 'asc'
): T[] => {
  return [...items].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      const comparison = aValue.localeCompare(bValue);
      return sortOrder === 'asc' ? comparison : -comparison;
    } else if (typeof aValue === 'number' && typeof bValue === 'number') {
      const comparison = aValue - bValue;
      return sortOrder === 'asc' ? comparison : -comparison;
    } else if (aValue instanceof Date && bValue instanceof Date) {
      const comparison = aValue.getTime() - bValue.getTime();
      return sortOrder === 'asc' ? comparison : -comparison;
    }
    
    return 0;
  });
};

// Performance calculation utilities
export const calculateReturns = (
  currentValue: number,
  initialValue: number
): { absolute: number; percentage: number } => {
  const absolute = currentValue - initialValue;
  const percentage = initialValue !== 0 ? (absolute / initialValue) * 100 : 0;
  
  return { absolute, percentage };
};

export const calculateCAGR = (
  currentValue: number,
  initialValue: number,
  years: number
): number => {
  if (initialValue <= 0 || years <= 0) return 0;
  return (Math.pow(currentValue / initialValue, 1 / years) - 1) * 100;
};

export const calculateVolatility = (returns: number[]): number => {
  if (returns.length < 2) return 0;
  
  const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
  const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / (returns.length - 1);
  
  return Math.sqrt(variance) * Math.sqrt(252); // Annualized volatility
};

export const calculateSharpeRatio = (
  returns: number[],
  riskFreeRate: number = 0.06 // 6% default risk-free rate
): number => {
  if (returns.length < 2) return 0;
  
  const avgReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
  const annualizedReturn = avgReturn * 252; // Assuming daily returns
  const volatility = calculateVolatility(returns);
  
  if (volatility === 0) return 0;
  return (annualizedReturn - riskFreeRate) / volatility;
};

// Error handling utilities
export const getErrorMessage = (error: any): string => {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.response?.data?.error) return error.response.data.error;
  return 'An unexpected error occurred';
};

// Local storage utilities
export const saveToLocalStorage = (key: string, data: any): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

export const loadFromLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return defaultValue;
  }
};

export const removeFromLocalStorage = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to remove from localStorage:', error);
  }
};
