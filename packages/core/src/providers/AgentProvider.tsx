import React, { createContext, useContext, ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { create } from 'zustand';
import type { Agent } from '../types/agent';
import type { PluginRegistry } from '../types/plugin';

/**
 * UI-specific state store using Zustand
 */
interface AgentUIState {
  selectedAgentId: string | null;
  setSelectedAgent: (agentId: string | null) => void;
  
  expandedAgentIds: Set<string>;
  toggleExpandAgent: (agentId: string) => void;
  
  filterStatus: Agent['status'] | 'all';
  setFilterStatus: (status: Agent['status'] | 'all') => void;
  
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const useAgentUIStore = create<AgentUIState>((set) => ({
  selectedAgentId: null,
  setSelectedAgent: (agentId) => set({ selectedAgentId: agentId }),
  
  expandedAgentIds: new Set(),
  toggleExpandAgent: (agentId) => set((state) => {
    const newSet = new Set(state.expandedAgentIds);
    if (newSet.has(agentId)) {
      newSet.delete(agentId);
    } else {
      newSet.add(agentId);
    }
    return { expandedAgentIds: newSet };
  }),
  
  filterStatus: 'all',
  setFilterStatus: (status) => set({ filterStatus: status }),
  
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
}));

/**
 * Agent context for accessing QueryClient and PluginRegistry
 */
interface AgentContextValue {
  queryClient: QueryClient;
  pluginRegistry?: PluginRegistry;
}

const AgentContext = createContext<AgentContextValue | null>(null);

export const useAgentContext = () => {
  const context = useContext(AgentContext);
  if (!context) {
    throw new Error('useAgentContext must be used within AgentProvider');
  }
  return context;
};

interface AgentProviderProps {
  children: ReactNode;
  queryClient?: QueryClient;
  pluginRegistry?: PluginRegistry;
}

const defaultQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const AgentProvider: React.FC<AgentProviderProps> = ({
  children,
  queryClient = defaultQueryClient,
  pluginRegistry,
}) => {
  const value: AgentContextValue = {
    queryClient,
    pluginRegistry,
  };

  return (
    <AgentContext.Provider value={value}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </AgentContext.Provider>
  );
};

