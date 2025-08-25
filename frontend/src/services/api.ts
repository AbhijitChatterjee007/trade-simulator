import axios, { AxiosInstance, AxiosResponse } from 'axios';
import type { 
  ApiResponse, 
  PaginatedResponse,
  PortfolioSummary,
  PositionDetail,
  PerformanceMetrics,
  MarketData,
  Order,
  Trade,
  OHLCData,
  TechnicalIndicator,
  SearchResult
} from '../types';

class ApiService {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor for auth tokens
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Handle unauthorized access
          localStorage.removeItem('auth_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Portfolio API
  async getPortfolioSummary(accountId: string): Promise<PortfolioSummary> {
    const response = await this.api.get<ApiResponse<PortfolioSummary>>(
      `/trading/portfolio/${accountId}/summary`
    );
    return this.handleResponse(response);
  }

  async getPositions(
    accountId: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<PositionDetail>> {
    const response = await this.api.get<ApiResponse<PaginatedResponse<PositionDetail>>>(
      `/trading/portfolio/${accountId}/positions`,
      { params: { page, limit } }
    );
    return this.handleResponse(response);
  }

  async getPerformanceMetrics(accountId: string): Promise<PerformanceMetrics> {
    const response = await this.api.get<ApiResponse<PerformanceMetrics>>(
      `/trading/portfolio/${accountId}/performance`
    );
    return this.handleResponse(response);
  }

  // Market Data API
  async getMarketData(symbol: string): Promise<MarketData> {
    const response = await this.api.get<ApiResponse<MarketData>>(
      `/data/market-data/${symbol}/quote`
    );
    return this.handleResponse(response);
  }

  async getOHLCData(
    symbol: string,
    interval: string = '1D',
    from?: string,
    to?: string
  ): Promise<OHLCData[]> {
    const params: any = { interval };
    if (from) params.from = from;
    if (to) params.to = to;

    const response = await this.api.get<ApiResponse<OHLCData[]>>(
      `/data/market-data/${symbol}/ohlc`,
      { params }
    );
    return this.handleResponse(response);
  }

  async getTechnicalIndicators(
    symbol: string,
    indicator: string,
    params?: Record<string, any>
  ): Promise<TechnicalIndicator[]> {
    const response = await this.api.get<ApiResponse<TechnicalIndicator[]>>(
      `/data/indicators/${symbol}/${indicator}`,
      { params }
    );
    return this.handleResponse(response);
  }

  // Trading API
  async placeOrder(orderData: {
    symbol: string;
    order_type: string;
    side: string;
    quantity: number;
    price?: number;
    stop_price?: number;
    time_in_force?: string;
  }): Promise<Order> {
    const response = await this.api.post<ApiResponse<Order>>(
      '/trading/orders',
      orderData
    );
    return this.handleResponse(response);
  }

  async getOrders(
    accountId: string,
    status?: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<Order>> {
    const params: any = { page, limit };
    if (status) params.status = status;

    const response = await this.api.get<ApiResponse<PaginatedResponse<Order>>>(
      `/trading/orders/${accountId}`,
      { params }
    );
    return this.handleResponse(response);
  }

  async cancelOrder(orderId: string): Promise<Order> {
    const response = await this.api.put<ApiResponse<Order>>(
      `/trading/orders/${orderId}/cancel`
    );
    return this.handleResponse(response);
  }

  async getTrades(
    accountId: string,
    page = 1,
    limit = 20
  ): Promise<PaginatedResponse<Trade>> {
    const response = await this.api.get<ApiResponse<PaginatedResponse<Trade>>>(
      `/trading/trades/${accountId}`,
      { params: { page, limit } }
    );
    return this.handleResponse(response);
  }

  // Search API
  async searchSymbols(query: string): Promise<SearchResult[]> {
    const response = await this.api.get<ApiResponse<SearchResult[]>>(
      '/data/search',
      { params: { q: query } }
    );
    return this.handleResponse(response);
  }

  // Watchlist API
  async addToWatchlist(symbol: string): Promise<void> {
    await this.api.post('/trading/watchlist', { symbol });
  }

  async removeFromWatchlist(symbol: string): Promise<void> {
    await this.api.delete(`/trading/watchlist/${symbol}`);
  }

  async getWatchlist(): Promise<string[]> {
    const response = await this.api.get<ApiResponse<string[]>>('/trading/watchlist');
    return this.handleResponse(response);
  }

  // Backtesting API
  async runBacktest(config: {
    symbol: string;
    strategy: string;
    start_date: string;
    end_date: string;
    initial_capital: number;
    parameters?: Record<string, any>;
  }): Promise<any> {
    const response = await this.api.post<ApiResponse<any>>(
      '/trading/backtest',
      config
    );
    return this.handleResponse(response);
  }

  async getBacktestResults(backtestId: string): Promise<any> {
    const response = await this.api.get<ApiResponse<any>>(
      `/trading/backtest/${backtestId}/results`
    );
    return this.handleResponse(response);
  }

  // Utility methods
  private handleResponse<T>(response: AxiosResponse<ApiResponse<T>>): T {
    const { data } = response;
    if (!data.success) {
      throw new Error(data.error || 'API request failed');
    }
    return data.data as T;
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    const response = await this.api.get('/health');
    return response.data;
  }

  // Batch market data for multiple symbols
  async getBatchMarketData(symbols: string[]): Promise<Record<string, MarketData>> {
    const response = await this.api.post<ApiResponse<Record<string, MarketData>>>(
      '/data/market-data/batch',
      { symbols }
    );
    return this.handleResponse(response);
  }

  // Portfolio analytics
  async getPortfolioAnalytics(
    accountId: string,
    period: string = '1M'
  ): Promise<{
    returns: number[];
    timestamps: string[];
    benchmark_returns?: number[];
    drawdown: number[];
    rolling_volatility: number[];
  }> {
    const response = await this.api.get<ApiResponse<any>>(
      `/trading/portfolio/${accountId}/analytics`,
      { params: { period } }
    );
    return this.handleResponse(response);
  }

  // Risk metrics
  async getRiskMetrics(accountId: string): Promise<{
    var_95: number;
    var_99: number;
    beta: number;
    alpha: number;
    correlation: number;
    max_position_size: number;
    diversification_ratio: number;
  }> {
    const response = await this.api.get<ApiResponse<any>>(
      `/trading/portfolio/${accountId}/risk`
    );
    return this.handleResponse(response);
  }
}

// Create and export a singleton instance
export const apiService = new ApiService();
export default apiService;
