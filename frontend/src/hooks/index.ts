import { useState, useEffect, useCallback, useRef } from 'react';
import type { 
  PortfolioSummary, 
  PositionDetail, 
  PerformanceMetrics,
  MarketData,
  Order,
  Trade,
  PaginatedResponse,
  ApiResponse
} from '../types';
import { apiService } from '../services/api';

// Portfolio hooks
export const usePortfolioSummary = (accountId: string) => {
  const [data, setData] = useState<PortfolioSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const summary = await apiService.getPortfolioSummary(accountId);
      setData(summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch portfolio summary');
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    if (accountId) {
      fetchData();
    }
  }, [accountId, fetchData]);

  return { data, loading, error, refetch: fetchData };
};

export const usePositions = (accountId: string, page = 1, limit = 20) => {
  const [data, setData] = useState<PaginatedResponse<PositionDetail> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const positions = await apiService.getPositions(accountId, page, limit);
      setData(positions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch positions');
    } finally {
      setLoading(false);
    }
  }, [accountId, page, limit]);

  useEffect(() => {
    if (accountId) {
      fetchData();
    }
  }, [accountId, page, limit, fetchData]);

  return { data, loading, error, refetch: fetchData };
};

export const usePerformanceMetrics = (accountId: string) => {
  const [data, setData] = useState<PerformanceMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const metrics = await apiService.getPerformanceMetrics(accountId);
      setData(metrics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch performance metrics');
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    if (accountId) {
      fetchData();
    }
  }, [accountId, fetchData]);

  return { data, loading, error, refetch: fetchData };
};

// Market data hooks
export const useMarketData = (symbol: string) => {
  const [data, setData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!symbol) return;
    
    try {
      setLoading(true);
      setError(null);
      const marketData = await apiService.getMarketData(symbol);
      setData(marketData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch market data');
    } finally {
      setLoading(false);
    }
  }, [symbol]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

export const useBatchMarketData = (symbols: string[]) => {
  const [data, setData] = useState<Record<string, MarketData>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!symbols.length) return;
    
    try {
      setLoading(true);
      setError(null);
      const marketData = await apiService.getBatchMarketData(symbols);
      setData(marketData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch batch market data');
    } finally {
      setLoading(false);
    }
  }, [symbols]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

// Trading hooks
export const useOrders = (accountId: string, status?: string, page = 1, limit = 20) => {
  const [data, setData] = useState<PaginatedResponse<Order> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const orders = await apiService.getOrders(accountId, status, page, limit);
      setData(orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  }, [accountId, status, page, limit]);

  useEffect(() => {
    if (accountId) {
      fetchData();
    }
  }, [accountId, status, page, limit, fetchData]);

  const placeOrder = useCallback(async (orderData: any) => {
    try {
      const newOrder = await apiService.placeOrder(orderData);
      // Refetch orders to update the list
      await fetchData();
      return newOrder;
    } catch (err) {
      throw err;
    }
  }, [fetchData]);

  const cancelOrder = useCallback(async (orderId: string) => {
    try {
      const cancelledOrder = await apiService.cancelOrder(orderId);
      // Refetch orders to update the list
      await fetchData();
      return cancelledOrder;
    } catch (err) {
      throw err;
    }
  }, [fetchData]);

  return { 
    data, 
    loading, 
    error, 
    refetch: fetchData, 
    placeOrder, 
    cancelOrder 
  };
};

export const useTrades = (accountId: string, page = 1, limit = 20) => {
  const [data, setData] = useState<PaginatedResponse<Trade> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const trades = await apiService.getTrades(accountId, page, limit);
      setData(trades);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch trades');
    } finally {
      setLoading(false);
    }
  }, [accountId, page, limit]);

  useEffect(() => {
    if (accountId) {
      fetchData();
    }
  }, [accountId, page, limit, fetchData]);

  return { data, loading, error, refetch: fetchData };
};

// Real-time updates hook
export const useRealTimeUpdates = (accountId: string, symbols: string[] = []) => {
  const [portfolioUpdates, setPortfolioUpdates] = useState<PortfolioSummary | null>(null);
  const [priceUpdates, setPriceUpdates] = useState<Record<string, MarketData>>({});
  const [orderUpdates, setOrderUpdates] = useState<Order[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Dynamic import to avoid compile errors during build
    import('../services/websocket').then(({ webSocketService }) => {
      const unsubscribeFunctions: (() => void)[] = [];

      // Connection status
      const unsubscribeConnection = webSocketService.subscribe('connect', () => {
        setConnected(true);
      });
      unsubscribeFunctions.push(unsubscribeConnection);

      const unsubscribeDisconnection = webSocketService.subscribe('disconnect', () => {
        setConnected(false);
      });
      unsubscribeFunctions.push(unsubscribeDisconnection);

      // Portfolio updates
      if (accountId) {
        webSocketService.subscribeToPortfolio(accountId);
        const unsubscribePortfolio = webSocketService.subscribe('portfolio_update', 
          (data: PortfolioSummary) => {
            setPortfolioUpdates(data);
          }
        );
        unsubscribeFunctions.push(unsubscribePortfolio);

        webSocketService.subscribeToOrders(accountId);
        const unsubscribeOrders = webSocketService.subscribe('order_update', 
          (data: Order) => {
            setOrderUpdates(prev => {
              const updated = [...prev];
              const index = updated.findIndex(order => order.id === data.id);
              if (index >= 0) {
                updated[index] = data;
              } else {
                updated.unshift(data);
              }
              return updated.slice(0, 100); // Keep only last 100 orders
            });
          }
        );
        unsubscribeFunctions.push(unsubscribeOrders);
      }

      // Price updates
      if (symbols.length > 0) {
        webSocketService.subscribeToMultiplePrices(symbols);
        const unsubscribePrices = webSocketService.subscribe('price_update', 
          (data: MarketData) => {
            setPriceUpdates(prev => ({
              ...prev,
              [data.symbol]: data
            }));
          }
        );
        unsubscribeFunctions.push(unsubscribePrices);
      }

      // Cleanup function
      return () => {
        unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
        if (accountId) {
          webSocketService.unsubscribeFromPortfolio(accountId);
          webSocketService.unsubscribeFromOrders(accountId);
        }
        if (symbols.length > 0) {
          webSocketService.unsubscribeFromMultiplePrices(symbols);
        }
      };
    });
  }, [accountId, symbols]);

  return {
    portfolioUpdates,
    priceUpdates,
    orderUpdates,
    connected
  };
};

// Pagination hook
export const usePagination = (initialPage = 1, initialLimit = 20) => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const nextPage = useCallback(() => setPage(prev => prev + 1), []);
  const prevPage = useCallback(() => setPage(prev => Math.max(1, prev - 1)), []);
  const goToPage = useCallback((newPage: number) => setPage(Math.max(1, newPage)), []);
  const changeLimit = useCallback((newLimit: number) => {
    setLimit(newLimit);
    setPage(1); // Reset to first page when changing limit
  }, []);

  return {
    page,
    limit,
    nextPage,
    prevPage,
    goToPage,
    changeLimit
  };
};

// Debounced search hook
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Local storage hook
export const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue] as const;
};
