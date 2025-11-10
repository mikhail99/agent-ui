import React, { createContext, useContext, useEffect, useRef, useState, useCallback, ReactNode } from 'react';
import { Message, parseMessage } from '../types/message';

export interface WebSocketConfig {
  url: string;
  reconnect?: boolean;
  reconnectInterval?: number;
  reconnectAttempts?: number;
  heartbeatInterval?: number;
  batchInterval?: number;
  maxBufferSize?: number;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
}

export interface WebSocketStats {
  isConnected: boolean;
  reconnectAttempts: number;
  messagesSent: number;
  messagesReceived: number;
  messagesDropped: number;
  bufferUsage: number;
  lastPongTimestamp: number | null;
  averageLatency: number;
}

interface WebSocketContextValue {
  isConnected: boolean;
  send: (message: Message) => void;
  subscribe: (handler: (message: Message) => void) => () => void;
  close: () => void;
  stats: WebSocketStats;
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null);

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider');
  }
  return context;
};

/**
 * Hook to access WebSocket connection statistics
 */
export const useWebSocketStats = (): WebSocketStats => {
  const { stats } = useWebSocket();
  return stats;
};

interface WebSocketProviderProps {
  config: WebSocketConfig;
  children: ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ config, children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const heartbeatIntervalRef = useRef<NodeJS.Timeout>();
  const batchTimeoutRef = useRef<NodeJS.Timeout>();
  const reconnectAttemptsRef = useRef(0);
  const subscribersRef = useRef<Set<(message: Message) => void>>(new Set());
  const messageBufferRef = useRef<Message[]>([]);
  const isMountedRef = useRef(true);
  
  // Stats tracking
  const messagesSentRef = useRef(0);
  const messagesReceivedRef = useRef(0);
  const messagesDroppedRef = useRef(0);
  const lastPongRef = useRef<number | null>(null);
  const latencySamplesRef = useRef<number[]>([]);
  const pingTimestampRef = useRef<number | null>(null);

  const {
    url,
    reconnect = true,
    reconnectInterval = 1000,
    reconnectAttempts = 5,
    heartbeatInterval = 30000,
    batchInterval = 50,
    maxBufferSize = 1000,
    onConnect,
    onDisconnect,
    onError,
  } = config;

  const flushMessageBuffer = useCallback(() => {
    if (messageBufferRef.current.length === 0) return;

    const messages = messageBufferRef.current;
    messageBufferRef.current = [];

    // Notify all subscribers
    subscribersRef.current.forEach(handler => {
      messages.forEach(msg => handler(msg));
    });
  }, []);

  const scheduleFlush = useCallback(() => {
    if (batchTimeoutRef.current) return;
    
    batchTimeoutRef.current = setTimeout(() => {
      flushMessageBuffer();
      batchTimeoutRef.current = undefined;
    }, batchInterval);
  }, [flushMessageBuffer, batchInterval]);

  const startHeartbeat = useCallback(() => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
    }

    heartbeatIntervalRef.current = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        pingTimestampRef.current = Date.now();
        wsRef.current.send(JSON.stringify({ type: 'ping' }));
      }
    }, heartbeatInterval);
  }, [heartbeatInterval]);

  const connect = useCallback(() => {
    if (!isMountedRef.current) return;

    try {
      const ws = new WebSocket(url);

      ws.onopen = () => {
        if (!isMountedRef.current) return;
        
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;
        startHeartbeat();
        onConnect?.();
      };

      ws.onmessage = (event) => {
        if (!isMountedRef.current) return;

        try {
          const data = JSON.parse(event.data);
          
          // Handle pong responses
          if (data.type === 'pong') {
            lastPongRef.current = Date.now();
            // Calculate latency
            if (pingTimestampRef.current) {
              const latency = Date.now() - pingTimestampRef.current;
              latencySamplesRef.current.push(latency);
              // Keep only last 10 samples for rolling average
              if (latencySamplesRef.current.length > 10) {
                latencySamplesRef.current.shift();
              }
              pingTimestampRef.current = null;
            }
            return;
          }

          // Parse and validate message
          const message = parseMessage(data);
          messagesReceivedRef.current += 1;

          // Add to buffer with backpressure control
          if (messageBufferRef.current.length < maxBufferSize) {
            messageBufferRef.current.push(message);
            scheduleFlush();
          } else {
            messagesDroppedRef.current += 1;
            console.warn('Message buffer full, dropping message', message.id);
          }
        } catch (error) {
          console.error('Failed to parse message:', error);
        }
      };

      ws.onerror = (error) => {
        if (!isMountedRef.current) return;
        onError?.(error);
      };

      ws.onclose = () => {
        if (!isMountedRef.current) return;

        setIsConnected(false);
        onDisconnect?.();

        if (heartbeatIntervalRef.current) {
          clearInterval(heartbeatIntervalRef.current);
        }

        // Attempt reconnection with exponential backoff
        if (reconnect && reconnectAttemptsRef.current < reconnectAttempts) {
          const delay = reconnectInterval * Math.pow(2, reconnectAttemptsRef.current);
          const jitter = Math.random() * 1000; // Add jitter to prevent thundering herd
          
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current += 1;
            connect();
          }, delay + jitter);
        }
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
    }
  }, [
    url,
    reconnect,
    reconnectInterval,
    reconnectAttempts,
    maxBufferSize,
    startHeartbeat,
    scheduleFlush,
    onConnect,
    onDisconnect,
    onError,
  ]);

  const send = useCallback((message: Message) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
      messagesSentRef.current += 1;
    } else {
      console.warn('WebSocket is not connected, cannot send message');
    }
  }, []);

  const subscribe = useCallback((handler: (message: Message) => void) => {
    subscribersRef.current.add(handler);
    return () => {
      subscribersRef.current.delete(handler);
    };
  }, []);

  const close = useCallback(() => {
    isMountedRef.current = false;
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
    }

    if (batchTimeoutRef.current) {
      clearTimeout(batchTimeoutRef.current);
    }

    wsRef.current?.close();
    wsRef.current = null;
  }, []);

  useEffect(() => {
    connect();
    return close;
  }, [connect, close]);

  const stats: WebSocketStats = {
    isConnected,
    reconnectAttempts: reconnectAttemptsRef.current,
    messagesSent: messagesSentRef.current,
    messagesReceived: messagesReceivedRef.current,
    messagesDropped: messagesDroppedRef.current,
    bufferUsage: messageBufferRef.current.length,
    lastPongTimestamp: lastPongRef.current,
    averageLatency: latencySamplesRef.current.length > 0
      ? latencySamplesRef.current.reduce((a, b) => a + b, 0) / latencySamplesRef.current.length
      : 0,
  };

  const value: WebSocketContextValue = {
    isConnected,
    send,
    subscribe,
    close,
    stats,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

