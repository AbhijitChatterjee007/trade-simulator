// Chart configuration and utilities for trading platform

export interface ChartIndicator {
  key: string;
  name: string;
  category: 'trend' | 'momentum' | 'volume' | 'volatility';
  description: string;
  defaultParams: Record<string, number>;
  color: string;
  yAxisId?: string;
}

export interface ChartPreset {
  name: string;
  description: string;
  indicators: string[];
  timeframe: string;
  chartType: 'candlestick' | 'line' | 'area';
}

// Technical Indicators Configuration
export const TECHNICAL_INDICATORS: Record<string, ChartIndicator> = {
  sma: {
    key: 'sma',
    name: 'Simple Moving Average',
    category: 'trend',
    description: 'Average price over a specified period',
    defaultParams: { period: 20 },
    color: '#ff6b35',
  },
  ema: {
    key: 'ema',
    name: 'Exponential Moving Average',
    category: 'trend',
    description: 'Weighted average giving more importance to recent prices',
    defaultParams: { period: 20 },
    color: '#f7931e',
  },
  rsi: {
    key: 'rsi',
    name: 'Relative Strength Index',
    category: 'momentum',
    description: 'Momentum oscillator ranging from 0 to 100',
    defaultParams: { period: 14 },
    color: '#9c27b0',
    yAxisId: 'rsi',
  },
  macd: {
    key: 'macd',
    name: 'MACD',
    category: 'momentum',
    description: 'Moving Average Convergence Divergence',
    defaultParams: { fastPeriod: 12, slowPeriod: 26, signalPeriod: 9 },
    color: '#2196f3',
    yAxisId: 'macd',
  },
  bollinger: {
    key: 'bollinger',
    name: 'Bollinger Bands',
    category: 'volatility',
    description: 'Price channel based on standard deviation',
    defaultParams: { period: 20, stdDev: 2 },
    color: '#607d8b',
  },
  volume: {
    key: 'volume',
    name: 'Volume',
    category: 'volume',
    description: 'Trading volume histogram',
    defaultParams: {},
    color: '#26a69a',
    yAxisId: 'volume',
  },
  stochastic: {
    key: 'stochastic',
    name: 'Stochastic Oscillator',
    category: 'momentum',
    description: 'Momentum oscillator comparing closing price to price range',
    defaultParams: { kPeriod: 14, dPeriod: 3 },
    color: '#e91e63',
    yAxisId: 'stochastic',
  },
  atr: {
    key: 'atr',
    name: 'Average True Range',
    category: 'volatility',
    description: 'Measure of volatility',
    defaultParams: { period: 14 },
    color: '#795548',
    yAxisId: 'atr',
  },
  adx: {
    key: 'adx',
    name: 'Average Directional Index',
    category: 'trend',
    description: 'Trend strength indicator',
    defaultParams: { period: 14 },
    color: '#ff5722',
    yAxisId: 'adx',
  },
  williams_r: {
    key: 'williams_r',
    name: 'Williams %R',
    category: 'momentum',
    description: 'Momentum oscillator',
    defaultParams: { period: 14 },
    color: '#3f51b5',
    yAxisId: 'williams',
  },
};

// Chart Presets for different trading strategies
export const CHART_PRESETS: Record<string, ChartPreset> = {
  basic: {
    name: 'Basic',
    description: 'Simple price chart with volume',
    indicators: ['volume'],
    timeframe: '1D',
    chartType: 'candlestick',
  },
  trend_following: {
    name: 'Trend Following',
    description: 'Moving averages and trend indicators',
    indicators: ['sma', 'ema', 'adx', 'volume'],
    timeframe: '1D',
    chartType: 'candlestick',
  },
  momentum: {
    name: 'Momentum',
    description: 'Momentum oscillators for entry/exit signals',
    indicators: ['rsi', 'macd', 'stochastic', 'volume'],
    timeframe: '1h',
    chartType: 'candlestick',
  },
  scalping: {
    name: 'Scalping',
    description: 'Short-term trading setup',
    indicators: ['ema', 'rsi', 'volume'],
    timeframe: '5m',
    chartType: 'candlestick',
  },
  swing_trading: {
    name: 'Swing Trading',
    description: 'Medium-term trading setup',
    indicators: ['sma', 'bollinger', 'rsi', 'volume'],
    timeframe: '4h',
    chartType: 'candlestick',
  },
  volatility: {
    name: 'Volatility',
    description: 'Volatility-based trading setup',
    indicators: ['bollinger', 'atr', 'volume'],
    timeframe: '1D',
    chartType: 'candlestick',
  },
};

// Timeframe configurations
export const TIMEFRAMES = [
  { key: '1m', label: '1min', seconds: 60 },
  { key: '5m', label: '5min', seconds: 300 },
  { key: '15m', label: '15min', seconds: 900 },
  { key: '1h', label: '1hr', seconds: 3600 },
  { key: '4h', label: '4hr', seconds: 14400 },
  { key: '1D', label: '1day', seconds: 86400 },
  { key: '1W', label: '1week', seconds: 604800 },
  { key: '1M', label: '1month', seconds: 2592000 },
];

// Market session configurations for Indian markets
export const MARKET_SESSIONS = {
  premarket: {
    start: '09:00',
    end: '09:15',
    name: 'Pre-Market',
    color: '#ffc107',
  },
  regular: {
    start: '09:15',
    end: '15:30',
    name: 'Regular Session',
    color: '#4caf50',
  },
  postmarket: {
    start: '15:30',
    end: '16:00',
    name: 'Post-Market',
    color: '#ff9800',
  },
};

// Chart color themes
export const CHART_THEMES = {
  light: {
    background: '#ffffff',
    gridColor: '#f0f0f0',
    textColor: '#333333',
    upColor: '#22c55e',
    downColor: '#ef4444',
    borderUpColor: '#22c55e',
    borderDownColor: '#ef4444',
    wickUpColor: '#22c55e',
    wickDownColor: '#ef4444',
  },
  dark: {
    background: '#1a1a1a',
    gridColor: '#333333',
    textColor: '#ffffff',
    upColor: '#00ff88',
    downColor: '#ff4757',
    borderUpColor: '#00ff88',
    borderDownColor: '#ff4757',
    wickUpColor: '#00ff88',
    wickDownColor: '#ff4757',
  },
};

// Utility functions
export const getIndicatorByKey = (key: string): ChartIndicator | undefined => {
  return TECHNICAL_INDICATORS[key];
};

export const getIndicatorsByCategory = (category: string): ChartIndicator[] => {
  return Object.values(TECHNICAL_INDICATORS).filter(
    indicator => indicator.category === category
  );
};

export const getPresetByKey = (key: string): ChartPreset | undefined => {
  return CHART_PRESETS[key];
};

export const formatTimeframe = (timeframe: string): string => {
  const tf = TIMEFRAMES.find(t => t.key === timeframe);
  return tf ? tf.label : timeframe;
};

export const getTimeframeSeconds = (timeframe: string): number => {
  const tf = TIMEFRAMES.find(t => t.key === timeframe);
  return tf ? tf.seconds : 86400; // Default to 1 day
};

export const isMarketOpen = (): boolean => {
  const now = new Date();
  const istTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
  const currentTime = istTime.getHours() * 60 + istTime.getMinutes();
  
  const marketStart = 9 * 60 + 15; // 9:15 AM
  const marketEnd = 15 * 60 + 30; // 3:30 PM
  const dayOfWeek = istTime.getDay();
  
  // Check if it's a weekday (Monday = 1, Sunday = 0)
  const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
  
  return isWeekday && currentTime >= marketStart && currentTime <= marketEnd;
};

export const getCurrentMarketSession = (): string => {
  const now = new Date();
  const istTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
  const currentTime = istTime.getHours() * 60 + istTime.getMinutes();
  
  if (currentTime >= 9 * 60 && currentTime < 9 * 60 + 15) {
    return 'premarket';
  } else if (currentTime >= 9 * 60 + 15 && currentTime < 15 * 60 + 30) {
    return 'regular';
  } else if (currentTime >= 15 * 60 + 30 && currentTime < 16 * 60) {
    return 'postmarket';
  }
  
  return 'closed';
};

// Price formatting utilities
export const formatPrice = (price: number, decimals: number = 2): string => {
  return price.toFixed(decimals);
};

export const formatVolume = (volume: number): string => {
  if (volume >= 10000000) {
    return `${(volume / 10000000).toFixed(1)}Cr`;
  } else if (volume >= 100000) {
    return `${(volume / 100000).toFixed(1)}L`;
  } else if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}K`;
  }
  return volume.toString();
};

export const formatMarketCap = (marketCap: number): string => {
  if (marketCap >= 1000000000000) {
    return `₹${(marketCap / 1000000000000).toFixed(2)}T`;
  } else if (marketCap >= 10000000000) {
    return `₹${(marketCap / 10000000000).toFixed(1)}K Cr`;
  } else if (marketCap >= 10000000) {
    return `₹${(marketCap / 10000000).toFixed(1)}Cr`;
  }
  return `₹${(marketCap / 100000).toFixed(1)}L`;
};
