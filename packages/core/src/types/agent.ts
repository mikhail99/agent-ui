import { z } from 'zod';

/**
 * Agent status enum with runtime validation
 */
export const AgentStatusSchema = z.enum(['idle', 'active', 'busy', 'error', 'offline']);
export type AgentStatus = z.infer<typeof AgentStatusSchema>;

/**
 * Core Agent type with Zod validation
 */
export const AgentSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  status: AgentStatusSchema,
  capabilities: z.array(z.string()),
  metadata: z.record(z.unknown()),
  lastSeen: z.number(), // epoch timestamp
});
export type Agent = z.infer<typeof AgentSchema>;

/**
 * Agent update partial type for efficient updates
 */
export const AgentUpdateSchema = z.object({
  id: z.string(),
  status: AgentStatusSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
  lastSeen: z.number().optional(),
});
export type AgentUpdate = z.infer<typeof AgentUpdateSchema>;

/**
 * Utility functions
 */
export const parseAgent = (data: unknown): Agent => {
  return AgentSchema.parse(data);
};

export const parseAgentUpdate = (data: unknown): AgentUpdate => {
  return AgentUpdateSchema.parse(data);
};

export const isAgentOnline = (agent: Agent, threshold = 30000): boolean => {
  return Date.now() - agent.lastSeen < threshold && agent.status !== 'offline';
};

