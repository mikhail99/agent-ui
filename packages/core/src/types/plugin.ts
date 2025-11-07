import type { ReactNode } from 'react';
import type { Agent } from './agent';
import type { Message } from './message';

/**
 * Plugin context passed to plugin lifecycle methods
 */
export interface PluginContext {
  queryClient: any; // TanStack Query client
  store: any; // Zustand store
  emit: (event: string, data: unknown) => void;
  on: (event: string, handler: (data: unknown) => void) => () => void;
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

