import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import type { Agent } from '../types/agent';
import { parseAgent, parseAgentUpdate } from '../types/agent';
import { useWebSocket } from '../providers/WebSocketProvider';

export interface UseAgentStateOptions {
  agentId: string;
  apiEndpoint?: string;
  refetchInterval?: number;
  enabled?: boolean;
}

/**
 * Hook for managing individual agent state with real-time updates
 */
export const useAgentState = ({
  agentId,
  apiEndpoint = '/api/agents',
  refetchInterval,
  enabled = true,
}: UseAgentStateOptions) => {
  const queryClient = useQueryClient();
  const { subscribe, isConnected } = useWebSocket();

  const queryKey = ['agent', agentId];

  // Fetch agent data from API
  const query = useQuery({
    queryKey,
    queryFn: async (): Promise<Agent> => {
      const response = await fetch(`${apiEndpoint}/${agentId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch agent: ${response.statusText}`);
      }
      const data = await response.json();
      return parseAgent(data);
    },
    enabled,
    refetchInterval,
  });

  // Subscribe to real-time updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribe = subscribe((message) => {
      // Only process agent update messages for this specific agent
      if (
        message.type === 'system' &&
        typeof message.payload === 'object' &&
        message.payload !== null &&
        'id' in message.payload &&
        message.payload.id === agentId
      ) {
        try {
          const update = parseAgentUpdate(message.payload);
          
          // Optimistically update the cache
          queryClient.setQueryData<Agent>(queryKey, (prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              ...update,
            };
          });
        } catch (error) {
          console.error('Failed to parse agent update:', error);
        }
      }
    });

    return unsubscribe;
  }, [agentId, isConnected, subscribe, queryClient, queryKey]);

  return query;
};

export interface UseAgentsOptions {
  apiEndpoint?: string;
  refetchInterval?: number;
  enabled?: boolean;
  filters?: {
    status?: Agent['status'];
    role?: string;
    capabilities?: string[];
  };
}

/**
 * Hook for managing multiple agents with real-time updates
 */
export const useAgents = ({
  apiEndpoint = '/api/agents',
  refetchInterval,
  enabled = true,
  filters,
}: UseAgentsOptions = {}) => {
  const queryClient = useQueryClient();
  const { subscribe, isConnected } = useWebSocket();

  const queryKey = ['agents', filters];

  // Fetch agents from API
  const query = useQuery({
    queryKey,
    queryFn: async (): Promise<Agent[]> => {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.role) params.append('role', filters.role);
      if (filters?.capabilities) {
        filters.capabilities.forEach(cap => params.append('capability', cap));
      }

      const url = `${apiEndpoint}?${params.toString()}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch agents: ${response.statusText}`);
      }
      
      const data = await response.json();
      return Array.isArray(data) ? data.map(parseAgent) : [];
    },
    enabled,
    refetchInterval,
  });

  // Subscribe to real-time agent updates
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribe = subscribe((message) => {
      if (message.type === 'system' && typeof message.payload === 'object' && message.payload !== null && 'id' in message.payload) {
        try {
          const update = parseAgentUpdate(message.payload);
          
          // Update the agents list
          queryClient.setQueryData<Agent[]>(queryKey, (prev) => {
            if (!prev) return prev;
            
            return prev.map((agent) =>
              agent.id === update.id
                ? { ...agent, ...update }
                : agent
            );
          });

          // Also update individual agent cache if it exists
          queryClient.setQueryData<Agent>(['agent', update.id], (prev) => {
            if (!prev) return prev;
            return { ...prev, ...update };
          });
        } catch (error) {
          console.error('Failed to parse agent update:', error);
        }
      }
    });

    return unsubscribe;
  }, [isConnected, subscribe, queryClient, queryKey]);

  return query;
};

/**
 * Mutation hook for updating agent state
 */
export const useUpdateAgent = (apiEndpoint = '/api/agents') => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ agentId, update }: { agentId: string; update: Partial<Agent> }) => {
      const response = await fetch(`${apiEndpoint}/${agentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(update),
      });

      if (!response.ok) {
        throw new Error(`Failed to update agent: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: (_, { agentId }) => {
      // Invalidate queries to refetch
      queryClient.invalidateQueries({ queryKey: ['agent', agentId] });
      queryClient.invalidateQueries({ queryKey: ['agents'] });
    },
  });
};

