import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { Message } from '../types/message';
import { parseMessage } from '../types/message';
import { useWebSocket } from '../providers/WebSocketProvider';

export interface UseMessagesOptions {
  agentId?: string;
  filters?: {
    types?: Message['type'][];
    from?: string;
    to?: string;
  };
  maxMessages?: number;
  apiEndpoint?: string;
}

/**
 * Hook for managing message streams with batching and backpressure
 */
export const useMessages = ({
  agentId,
  filters,
  maxMessages = 1000,
  apiEndpoint = '/api/messages',
}: UseMessagesOptions = {}) => {
  const queryClient = useQueryClient();
  const { subscribe, isConnected } = useWebSocket();
  const [messageCount, setMessageCount] = useState(0);
  
  const queryKey = ['messages', agentId, filters];

  // Fetch initial messages from API
  const query = useQuery({
    queryKey,
    queryFn: async (): Promise<Message[]> => {
      const params = new URLSearchParams();
      if (agentId) params.append('agentId', agentId);
      if (filters?.types) {
        filters.types.forEach(type => params.append('type', type));
      }
      if (filters?.from) params.append('from', filters.from);
      if (filters?.to) params.append('to', filters.to);

      const url = `${apiEndpoint}?${params.toString()}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch messages: ${response.statusText}`);
      }
      
      const data = await response.json();
      return Array.isArray(data) ? data.map(parseMessage) : [];
    },
    staleTime: Infinity, // Messages don't go stale
  });

  // Subscribe to real-time messages with batching
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribe = subscribe((message) => {
      // Apply filters
      if (filters?.types && !filters.types.includes(message.type)) {
        return;
      }

      if (agentId && message.from !== agentId && !('to' in message && message.to === agentId)) {
        return;
      }

      if (filters?.from && message.from !== filters.from) {
        return;
      }

      if (filters?.to && !('to' in message && message.to === filters.to)) {
        return;
      }

      // Add message to cache with eviction
      queryClient.setQueryData<Message[]>(queryKey, (prev = []) => {
        const newMessages = [...prev, message];
        
        // Evict oldest messages if over limit
        if (newMessages.length > maxMessages) {
          return newMessages.slice(-maxMessages);
        }
        
        return newMessages;
      });

      setMessageCount(prev => prev + 1);
    });

    return unsubscribe;
  }, [agentId, filters, isConnected, subscribe, queryClient, queryKey, maxMessages]);

  return {
    ...query,
    messageCount,
  };
};

/**
 * Hook for sending messages
 */
export const useSendMessage = () => {
  const { send, isConnected } = useWebSocket();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (message: Message) => {
      if (!isConnected) {
        throw new Error('WebSocket is not connected');
      }
      send(message);
      return message;
    },
    onSuccess: (message) => {
      // Optimistically add to cache
      queryClient.setQueryData<Message[]>(['messages'], (prev = []) => {
        return [...prev, message];
      });
    },
  });
};

/**
 * Hook for tracking message statistics
 */
export const useMessageStats = (agentId?: string) => {
  const { data: messages = [] } = useMessages({ agentId });

  const stats = {
    total: messages.length,
    byType: messages.reduce((acc, msg) => {
      acc[msg.type] = (acc[msg.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    last24h: messages.filter(
      msg => Date.now() - msg.timestamp < 24 * 60 * 60 * 1000
    ).length,
  };

  return stats;
};

