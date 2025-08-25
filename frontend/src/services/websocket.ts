import type { PriceUpdate, PortfolioSummary } from '../types';

export interface WebSocketConfig {
  url?: string;
  autoConnect?: boolean;
  reconnectionAttempts?: number;
  reconnectionDelay?: number;
}

interface WebSocketMessage {
  type: string;
  data: any;
  user_id?: string;
  channel?: string;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private url: string;
  private isConnected: boolean = false;
  private subscriptions: Map<string, Set<(data: any) => void>> = new Map();
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 1000;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private userID: string = 'demo-user-12345';

  constructor(config: WebSocketConfig = {}) {
    // Use WebSocket protocol instead of Socket.IO
    // In browser environment, determine the correct WebSocket URL
    let baseUrl = config.url;
    if (!baseUrl) {
      // If we're in the browser, use the current host but with WebSocket protocol
      if (typeof window !== 'undefined') {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        baseUrl = `${protocol}//${window.location.host}`;
      } else {
        baseUrl = process.env.REACT_APP_WS_URL || 'ws://localhost:8080';
      }
    }
    
    this.url = baseUrl.replace('http://', 'ws://').replace('https://', 'wss://') + '/ws?user_id=' + this.userID;
    this.maxReconnectAttempts = config.reconnectionAttempts || 5;
    this.reconnectDelay = config.reconnectionDelay || 1000;

    console.log('WebSocket URL:', this.url);

    if (config.autoConnect !== false) {
      // Add a small delay to ensure the page is fully loaded
      setTimeout(() => {
        this.connect().catch((error) => {
          console.error('Initial WebSocket connection failed:', error);
          // Don't throw the error to prevent uncaught promise rejection
        });
      }, 1000);
    }
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        console.log('Attempting to connect to WebSocket:', this.url);
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('WebSocket connected successfully');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
          }
          resolve();
        };

        this.ws.onclose = (event) => {
          console.log('WebSocket disconnected:', event.code, event.reason);
          this.isConnected = false;
          
          // Only attempt reconnection if this wasn't a clean close
          if (event.code !== 1000) {
            this.handleReconnection();
          }
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error occurred:', error);
          this.isConnected = false;
          // Don't reject immediately, let onclose handle reconnection
          this.emit('error', error);
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

      } catch (error) {
        console.error('Error creating WebSocket connection:', error);
        this.isConnected = false;
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
      this.isConnected = false;
    }
  }

  private handleReconnection(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      this.reconnectTimer = setTimeout(() => {
        this.connect().catch((error) => {
          console.error('Reconnection attempt failed:', error);
          // Continue with reconnection logic
        });
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
      this.emit('max_reconnect_attempts_reached', null);
    }
  }

  private handleMessage(message: WebSocketMessage): void {
    console.log('Received WebSocket message:', message);
    
    switch (message.type) {
      case 'welcome':
        console.log('Welcome message received:', message.data);
        this.emit('connected', message.data);
        break;
      case 'price_update':
        this.emit('price_update', message.data);
        break;
      case 'portfolio_update':
        this.emit('portfolio_update', message.data);
        break;
      case 'order_update':
        this.emit('order_update', message.data);
        break;
      case 'trade_execution':
        this.emit('trade_execution', message.data);
        break;
      case 'subscription_confirmed':
        console.log('Subscription confirmed:', message.data);
        break;
      case 'error':
        console.error('WebSocket error message:', message.data);
        this.emit('error', message.data);
        break;
      case 'pong':
        // Handle pong response to ping
        break;
      default:
        this.emit(message.type, message.data);
    }
  }

  private emit(event: string, data: any): void {
    const callbacks = this.subscriptions.get(event);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in WebSocket event callback for ${event}:`, error);
        }
      });
    }
  }

  // Subscription methods
  subscribeToPrice(symbol: string): void {
    if (!this.isConnected) {
      console.warn('WebSocket not connected, deferring price subscription for', symbol);
      // Wait for connection and then subscribe
      this.on('connected', () => {
        this.subscribeToPrice(symbol);
      });
      return;
    }
    
    if (this.ws && this.isConnected) {
      const message: WebSocketMessage = {
        type: 'subscribe',
        channel: `price_${symbol}`,
        data: { symbol }
      };
      this.send(message);
    }
  }

  unsubscribeFromPrice(symbol: string): void {
    if (this.ws && this.isConnected) {
      const message: WebSocketMessage = {
        type: 'unsubscribe', 
        channel: `price_${symbol}`,
        data: { symbol }
      };
      this.send(message);
    }
  }

  subscribeToPortfolio(accountId: string): void {
    if (!this.isConnected) {
      console.warn('WebSocket not connected, deferring portfolio subscription for', accountId);
      // Wait for connection and then subscribe
      this.on('connected', () => {
        this.subscribeToPortfolio(accountId);
      });
      return;
    }
    
    if (this.ws && this.isConnected) {
      const message: WebSocketMessage = {
        type: 'subscribe',
        channel: `portfolio_${accountId}`,
        data: { account_id: accountId }
      };
      this.send(message);
    }
  }

  unsubscribeFromPortfolio(accountId: string): void {
    if (this.ws && this.isConnected) {
      const message: WebSocketMessage = {
        type: 'unsubscribe',
        channel: `portfolio_${accountId}`,
        data: { account_id: accountId }
      };
      this.send(message);
    }
  }

  subscribeToOrders(accountId: string): void {
    if (!this.isConnected) {
      console.warn('WebSocket not connected, deferring orders subscription for', accountId);
      // Wait for connection and then subscribe
      this.on('connected', () => {
        this.subscribeToOrders(accountId);
      });
      return;
    }
    
    if (this.ws && this.isConnected) {
      const message: WebSocketMessage = {
        type: 'subscribe',
        channel: `orders_${accountId}`,
        data: { account_id: accountId }
      };
      this.send(message);
    }
  }

  unsubscribeFromOrders(accountId: string): void {
    if (this.ws && this.isConnected) {
      const message: WebSocketMessage = {
        type: 'unsubscribe',
        channel: `orders_${accountId}`,
        data: { account_id: accountId }
      };
      this.send(message);
    }
  }

  subscribeToMultiplePrices(symbols: string[]): void {
    symbols.forEach(symbol => this.subscribeToPrice(symbol));
  }

  unsubscribeFromMultiplePrices(symbols: string[]): void {
    symbols.forEach(symbol => this.unsubscribeFromPrice(symbol));
  }

  // Event subscription methods
  on(event: string, callback: (data: any) => void): void {
    if (!this.subscriptions.has(event)) {
      this.subscriptions.set(event, new Set());
    }
    this.subscriptions.get(event)!.add(callback);
  }

  off(event: string, callback: (data: any) => void): void {
    const callbacks = this.subscriptions.get(event);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.subscriptions.delete(event);
      }
    }
  }

  // Subscribe method that returns unsubscribe function (for compatibility with existing code)
  subscribe(event: string, callback: (data: any) => void): () => void {
    this.on(event, callback);
    return () => this.off(event, callback);
  }

  // Send message
  private send(message: WebSocketMessage): void {
    if (this.ws && this.isConnected) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('Cannot send message: WebSocket not connected');
    }
  }

  // Send ping
  ping(): void {
    if (this.ws && this.isConnected) {
      const message: WebSocketMessage = {
        type: 'ping',
        data: { timestamp: Date.now() }
      };
      this.send(message);
    }
  }

  // Status methods
  get connected(): boolean {
    return this.isConnected;
  }

  get readyState(): number {
    return this.ws ? this.ws.readyState : WebSocket.CLOSED;
  }
}

// Create and export a singleton instance
export const webSocketService = new WebSocketService();
export default webSocketService;
