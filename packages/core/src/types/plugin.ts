import type { ReactNode } from 'react';
import type { QueryClient } from '@tanstack/react-query';
import type { Agent } from './agent';
import type { Message } from './message';

/**
 * UI state store interface (Zustand)
 */
export interface AgentUIStore {
  selectedAgentId: string | null;
  setSelectedAgent: (agentId: string | null) => void;
  expandedAgentIds: Set<string>;
  toggleExpandAgent: (agentId: string) => void;
  filterStatus: Agent['status'] | 'all';
  setFilterStatus: (status: Agent['status'] | 'all') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

/**
 * Plugin event types with discriminated unions
 */
export type PluginEvent =
  | { type: 'message:received'; data: Message }
  | { type: 'message:sent'; data: Message }
  | { type: 'agent:updated'; data: Agent }
  | { type: 'agent:connected'; data: { agentId: string } }
  | { type: 'agent:disconnected'; data: { agentId: string } }
  | { type: 'custom'; name: string; data: unknown };

/**
 * Plugin context passed to plugin lifecycle methods
 */
export interface PluginContext {
  queryClient: QueryClient;
  store: AgentUIStore;
  emit: (event: PluginEvent) => void;
  on: (eventType: PluginEvent['type'] | string, handler: (event: PluginEvent) => void) => () => void;
}

/**
 * Plugin capabilities manifest
 */
export interface PluginCapabilities {
  renderAgent?: boolean;
  interceptMessages?: boolean;
  addMetrics?: boolean;
  addCommands?: boolean;
}

/**
 * Core plugin interface with typed lifecycle methods
 */
export interface AgentUIPlugin {
  id: string;
  name: string;
  version: string;
  capabilities: PluginCapabilities;
  
  /**
   * Setup lifecycle - called when plugin is registered
   */
  setup?(ctx: PluginContext): void | Promise<void>;
  
  /**
   * Custom agent renderer
   */
  renderAgent?(agent: Agent, ctx: PluginContext): ReactNode;
  
  /**
   * Message interceptor/processor
   */
  onMessage?(msg: Message, ctx: PluginContext): void | Promise<void>;
  
  /**
   * Cleanup lifecycle
   */
  teardown?(): void | Promise<void>;
}

/**
 * Plugin registry for managing installed plugins
 */
export class PluginRegistry {
  private plugins = new Map<string, AgentUIPlugin>();
  private context: PluginContext;

  constructor(context: PluginContext) {
    this.context = context;
  }

  async register(plugin: AgentUIPlugin): Promise<void> {
    if (this.plugins.has(plugin.id)) {
      throw new Error(`Plugin ${plugin.id} is already registered`);
    }

    await plugin.setup?.(this.context);
    this.plugins.set(plugin.id, plugin);
  }

  async unregister(pluginId: string): Promise<void> {
    const plugin = this.plugins.get(pluginId);
    if (!plugin) return;

    await plugin.teardown?.();
    this.plugins.delete(pluginId);
  }

  get(pluginId: string): AgentUIPlugin | undefined {
    return this.plugins.get(pluginId);
  }

  getAll(): AgentUIPlugin[] {
    return Array.from(this.plugins.values());
  }

  getByCapability(capability: keyof PluginCapabilities): AgentUIPlugin[] {
    return this.getAll().filter(p => p.capabilities[capability]);
  }
}

