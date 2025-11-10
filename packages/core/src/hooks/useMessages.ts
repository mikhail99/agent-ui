import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, useMemo, useRef } from 'react';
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
 * Serialize filters to create stable query key
 */
const serializeFilters = (filters?: UseMessagesOptions['filters']): string => {
  if (!filters) return 'all';
  const parts: string[] = [];
  if (filters.types?.length) parts.push(`types:${filters.types.sort().join(',')}`);
  if (filters.from) parts.push(`from:${filters.from}`);
  if (filters.to) parts.push(`to:${filters.to}`);
  return parts.length > 0 ? parts.join('|') : 'all';
};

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
  
  // Stable query key with serialized filters
  const filterKey = useMemo(() => serializeFilters(filters), [filters]);
  const queryKey = useMemo(() => ['messages', agentId ?? 'all', filterKey], [agentId, filterKey]);
  
  // Deduplication cache (LRU set of recent message IDs)
  const seenIdsRef = useRef(new Set<string>());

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

      // Deduplicate and add message to cache
      queryClient.setQueryData<Message[]>(queryKey, (prev = []) => {
        // Skip if already seen (deduplication)
        if (seenIdsRef.current.has(message.id)) {
          return prev;
        }
        
        // Add to seen set
        seenIdsRef.current.add(message.id);
        
        // LRU eviction: if seen set gets too large, clear oldest half
        if (seenIdsRef.current.size > maxMessages * 2) {
          const idsArray = Array.from(seenIdsRef.current);
          seenIdsRef.current = new Set(idsArray.slice(-maxMessages));
        }
        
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
      // Invalidate all message queries to pick up the new message
      // This ensures all filtered views get updated
      queryClient.invalidateQueries({ 
        queryKey: ['messages'],
        exact: false 
      });
      
      // Also optimistically add to the 'all' cache for immediate feedback
      queryClient.setQueryData<Message[]>(['messages', 'all', 'all'], (prev = []) => {
        // Deduplicate by id
        if (prev.some(m => m.id === message.id)) {
          return prev;
        }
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

