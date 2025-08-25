// API Types matching backend services
export interface PortfolioSummary {
  account_id: string;
  total_value: number;
  cash_balance: number;
  invested_value: number;
  market_value: number;
  total_pnl: number;
  total_pnl_percent: number;
  day_pnl: number;
  day_pnl_percent: number;
  unrealized_pnl: number;
  realized_pnl: number;
  buying_power: number;
  margin_used: number;
  positions_count: number;
  last_updated: string;
}

export interface PositionDetail {
  id: string;
  account_id: string;
  symbol: string;
  quantity: number;
  avg_price: number;
  market_price: number;
  current_price: number;
  market_value: number;
  cost_basis: number;
  unrealized_pnl: number;
  unrealized_pnl_percent: number;
  realized_pnl: number;
  day_change: number;
  day_change_percent: number;
  weight_percent: number;
  position_type: 'long' | 'short';
  last_trade_price: number;
  volume: number;
  high_52_week: number;
  low_52_week: number;
  first_purchase_date: string;
  last_trade_date: string;
  updated_at: string;
}

export interface PerformanceMetrics {
  total_return: number;
  total_return_percent: number;
  annualized_return: number;
  volatility: number;
  sharpe_ratio: number;
  max_drawdown: number;
  max_drawdown_percent: number;
  win_rate: number;
  profit_factor: number;
  best_trade: number;
  worst_trade: number;
  avg_winning_trade: number;
  avg_losing_trade: number;
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  last_updated: string;
}

export interface MarketData {
  symbol: string;
  price: number;
  change: number;
  change_percent: number;
  volume: number;
  high: number;
  low: number;
  open: number;
  previous_close: number;
  timestamp: string;
}

export interface Order {
  id: string;
  account_id: string;
  symbol: string;
  order_type: 'market' | 'limit' | 'stop' | 'stop_limit';
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  stop_price: number;
  time_in_force: 'day' | 'gtc' | 'ioc' | 'fok';
  status: 'pending' | 'filled' | 'cancelled' | 'rejected' | 'partially_filled';
  filled_quantity: number;
  remaining_quantity: number;
  avg_fill_price: number;
  commission: number;
  taxes: number;
  placed_at: string;
  updated_at: string;
  cancelled_at?: string;
  filled_at?: string;
}

export interface Trade {
  id: string;
  order_id: string;
  account_id: string;
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  commission: number;
  taxes: number;
  net_amount: number;
  trade_type: 'regular' | 'intraday';
  executed_at: string;
  settled_at?: string;
}

export interface OHLCData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TechnicalIndicator {
  timestamp: number;
  value: number;
  signal?: 'buy' | 'sell' | 'hold';
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  change_percent: number;
  volume: number;
  market_cap?: number;
  pe_ratio?: number;
  day_high: number;
  day_low: number;
  week_52_high: number;
  week_52_low: number;
}

// UI State Types
export interface DashboardState {
  selectedTimeframe: '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';
  refreshInterval: number;
  isLoading: boolean;
  error?: string;
}

export interface TradingViewConfig {
  theme: 'light' | 'dark';
  interval: '1m' | '5m' | '15m' | '1h' | '4h' | '1D' | '1W' | '1M';
  studies: string[];
  autosize: boolean;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  count?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  has_next: boolean;
  has_prev: boolean;
}

// Error Types
export interface ApiError {
  status: number;
  message: string;
  details?: any;
}

// Notification Types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action?: {
    label: string;
    url: string;
  };
}

// Theme Types
export interface ThemeConfig {
  mode: 'light' | 'dark';
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  error: string;
  warning: string;
  success: string;
  info: string;
}

// Chart Types
export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  borderColor?: string;
  backgroundColor?: string;
  fill?: boolean;
  tension?: number;
}

// Real-time Data Types
export interface WebSocketMessage {
  type: 'price_update' | 'portfolio_update' | 'order_update' | 'trade_execution';
  symbol?: string;
  data: any;
  timestamp: string;
}

export interface PriceUpdate {
  symbol: string;
  price: number;
  change: number;
  change_percent: number;
  volume: number;
  timestamp: string;
}

// Search Types
export interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: 'stock' | 'etf' | 'mutual_fund';
  sector?: string;
  industry?: string;
}

// Settings Types
export interface UserSettings {
  notifications: {
    portfolio_alerts: boolean;
    price_alerts: boolean;
    trade_confirmations: boolean;
    email_updates: boolean;
  };
  display: {
    theme: 'light' | 'dark' | 'auto';
    currency: 'INR' | 'USD';
    number_format: 'indian' | 'international';
    decimal_places: number;
  };
  trading: {
    default_order_type: 'market' | 'limit';
    confirm_orders: boolean;
    auto_refresh_interval: number;
    show_advanced_options: boolean;
  };
}
