import { describe, it, expect } from 'vitest';
import { AgentSchema, parseAgent, isAgentOnline } from './agent';
import type { Agent } from './agent';

describe('Agent Types', () => {
  it('validates correct agent data', () => {
    const validAgent = {
      id: 'agent-1',
      name: 'Test Agent',
      role: 'worker',
      status: 'active',
      capabilities: ['test'],
      metadata: { key: 'value' },
      lastSeen: Date.now(),
    };

    const result = AgentSchema.safeParse(validAgent);
    expect(result.success).toBe(true);
  });

  it('rejects invalid agent status', () => {
    const invalidAgent = {
      id: 'agent-1',
      name: 'Test Agent',
      role: 'worker',
      status: 'invalid-status',
      capabilities: [],
      metadata: {},
      lastSeen: Date.now(),
    };

    const result = AgentSchema.safeParse(invalidAgent);
    expect(result.success).toBe(false);
  });

  it('parses agent data correctly', () => {
    const data = {
      id: 'agent-1',
      name: 'Test Agent',
      role: 'worker',
      status: 'active',
      capabilities: ['test'],
      metadata: {},
      lastSeen: Date.now(),
    };

    const agent = parseAgent(data);
    expect(agent.id).toBe('agent-1');
    expect(agent.status).toBe('active');
  });

  it('checks if agent is online correctly', () => {
    const now = Date.now();
    
    const onlineAgent: Agent = {
      id: 'agent-1',
      name: 'Test',
      role: 'worker',
      status: 'active',
      capabilities: [],
      metadata: {},
      lastSeen: now,
    };

    expect(isAgentOnline(onlineAgent)).toBe(true);

    const offlineAgent: Agent = {
      ...onlineAgent,
      lastSeen: now - 60000, // 1 minute ago
    };

    expect(isAgentOnline(offlineAgent)).toBe(false);
  });

  it('considers offline status agents as offline', () => {
    const agent: Agent = {
      id: 'agent-1',
      name: 'Test',
      role: 'worker',
      status: 'offline',
      capabilities: [],
      metadata: {},
      lastSeen: Date.now(),
    };

    expect(isAgentOnline(agent)).toBe(false);
  });
});

