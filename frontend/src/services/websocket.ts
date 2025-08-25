import { io, Socket } from 'socket.io-client';
import type { WebSocketMessage, PriceUpdate, PortfolioSummary } from '../types';

export interface WebSocketConfig {
  url?: string;
  autoConnect?: boolean;
  reconnectionAttempts?: number;
  reconnectionDelay?: number;
}

class WebSocketService {
  private socket: Socket | null = null;
  private url: string;
  private isConnected: boolean = false;
  private subscriptions: Map<string, Set<(data: any) => void>> = new Map();
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 1000;

  constructor(config: WebSocketConfig = {}) {
    this.url = config.url || process.env.REACT_APP_WS_URL || 'ws://localhost:8080';
    this.maxReconnectAttempts = config.reconnectionAttempts || 5;
    this.reconnectDelay = config.reconnectionDelay || 1000;

    if (config.autoConnect !== false) {
      this.connect();
    }
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(this.url, {
          transports: ['polling'], // Force polling transport for now
          upgrade: false,
          rememberUpgrade: false,
          autoConnect: true,
          forceNew: true,
        });

        this.socket.on('connect', () => {
          console.log('WebSocket connected');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          resolve();
        });

        this.socket.on('disconnect', (reason) => {
          console.log('WebSocket disconnected:', reason);
          this.isConnected = false;
          this.handleReconnection();
        });

        this.socket.on('error', (error) => {
          console.error('WebSocket error:', error);
          reject(error);
        });

        this.socket.on('connect_error', (error) => {
          console.error('WebSocket connection error:', error);
          this.handleReconnection();
          reject(error);
        });

        // Handle incoming messages
        this.socket.on('message', (message: WebSocketMessage) => {
          this.handleMessage(message);
        });

        // Market data updates
        this.socket.on('price_update', (data: PriceUpdate) => {
          this.emit('price_update', data);
        });

        // Portfolio updates
        this.socket.on('portfolio_update', (data: PortfolioSummary) => {
          this.emit('portfolio_update', data);
        });

        // Order updates
        this.socket.on('order_update', (data: any) => {
          this.emit('order_update', data);
        });

        // Trade executions
        this.socket.on('trade_execution', (data: any) => {
          this.emit('trade_execution', data);
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  private handleReconnection(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connect().catch(console.error);
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
      this.emit('max_reconnect_attempts_reached', null);
    }
  }

  private handleMessage(message: WebSocketMessage): void {
    console.log('Received WebSocket message:', message);
    this.emit(message.type, message.data);
  }

  // Subscription management
  subscribe(event: string, callback: (data: any) => void): () => void {
    if (!this.subscriptions.has(event)) {
      this.subscriptions.set(event, new Set());
    }
    
    this.subscriptions.get(event)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.unsubscribe(event, callback);
    };
  }

  unsubscribe(event: string, callback: (data: any) => void): void {
    const callbacks = this.subscriptions.get(event);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.subscriptions.delete(event);
      }
    }
  }

  private emit(event: string, data: any): void {
    const callbacks = this.subscriptions.get(event);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in WebSocket callback for event ${event}:`, error);
        }
      });
    }
  }

  // Market data subscriptions
  subscribeToPrice(symbol: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('subscribe_price', { symbol });
      console.log(`Subscribed to price updates for ${symbol}`);
    }
  }

  unsubscribeFromPrice(symbol: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('unsubscribe_price', { symbol });
      console.log(`Unsubscribed from price updates for ${symbol}`);
    }
  }

  subscribeToPortfolio(accountId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('subscribe_portfolio', { account_id: accountId });
      console.log(`Subscribed to portfolio updates for ${accountId}`);
    }
  }

  unsubscribeFromPortfolio(accountId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('unsubscribe_portfolio', { account_id: accountId });
      console.log(`Unsubscribed from portfolio updates for ${accountId}`);
    }
  }

  subscribeToOrders(accountId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('subscribe_orders', { account_id: accountId });
      console.log(`Subscribed to order updates for ${accountId}`);
    }
  }

  unsubscribeFromOrders(accountId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('unsubscribe_orders', { account_id: accountId });
      console.log(`Unsubscribed from order updates for ${accountId}`);
    }
  }

  // Batch operations
  subscribeToMultiplePrices(symbols: string[]): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('subscribe_multiple_prices', { symbols });
      console.log(`Subscribed to price updates for symbols:`, symbols);
    }
  }

  unsubscribeFromMultiplePrices(symbols: string[]): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('unsubscribe_multiple_prices', { symbols });
      console.log(`Unsubscribed from price updates for symbols:`, symbols);
    }
  }

  // Utility methods
  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  getConnectionState(): {
    connected: boolean;
    reconnectAttempts: number;
    maxReconnectAttempts: number;
  } {
    return {
      connected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      maxReconnectAttempts: this.maxReconnectAttempts,
    };
  }

  // Send custom messages
  send(event: string, data: any): void {
    if (this.socket && this.isConnected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Cannot send message: WebSocket not connected');
    }
  }

  // Authentication
  authenticate(token: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('authenticate', { token });
    }
  }
}

// Create and export a singleton instance
export const webSocketService = new WebSocketService();
export default webSocketService;
