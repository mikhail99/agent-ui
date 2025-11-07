import type { Meta, StoryObj } from '@storybook/react';
import { MessageStream } from './MessageStream';
import type { Message } from '../../types/message';
import type { Agent } from '../../types/agent';

const mockAgents: Agent[] = [
  {
    id: 'agent-1',
    name: 'Orchestrator',
    role: 'orchestrator',
    status: 'active',
    capabilities: [],
    metadata: {},
    lastSeen: Date.now(),
  },
  {
    id: 'agent-2',
    name: 'Worker-01',
    role: 'worker',
    status: 'active',
    capabilities: [],
    metadata: {},
    lastSeen: Date.now(),
  },
  {
    id: 'system',
    name: 'System',
    role: 'monitor',
    status: 'active',
    capabilities: [],
    metadata: {},
    lastSeen: Date.now(),
  },
];

const mockMessages: Message[] = [
  {
    id: '1',
    from: 'agent-1',
    to: 'agent-2',
    type: 'task',
    payload: {
      taskId: 'task-001',
      data: { action: 'process', file: 'data.csv' },
      priority: 'high',
    },
    timestamp: Date.now() - 10000,
  },
  {
    id: '2',
    from: 'agent-2',
    to: 'agent-1',
    type: 'response',
    payload: {
      inReplyTo: 'task-001',
      result: { processed: true, rows: 1500 },
    },
    timestamp: Date.now() - 8000,
  },
  {
    id: '3',
    from: 'system',
    type: 'broadcast',
    payload: { message: 'System maintenance scheduled for 2AM' },
    timestamp: Date.now() - 5000,
  },
  {
    id: '4',
    from: 'agent-1',
    to: 'agent-2',
    type: 'task',
    payload: {
      taskId: 'task-002',
      data: { action: 'validate', schema: 'user-schema' },
      priority: 'medium',
    },
    timestamp: Date.now() - 3000,
  },
  {
    id: '5',
    from: 'system',
    type: 'system',
    payload: { level: 'info', message: 'All agents healthy' },
    timestamp: Date.now() - 1000,
  },
];

const meta: Meta<typeof MessageStream> = {
  title: 'Components/MessageStream',
  component: MessageStream,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof MessageStream>;

export const Default: Story = {
  args: {
    messages: mockMessages,
    agents: mockAgents,
    maxHeight: 600,
  },
};

export const Empty: Story = {
  args: {
    messages: [],
    agents: mockAgents,
    maxHeight: 400,
  },
};

export const FilteredByType: Story = {
  args: {
    messages: mockMessages,
    agents: mockAgents,
    filters: {
      types: ['task'],
    },
    maxHeight: 600,
  },
};

export const FilteredByAgent: Story = {
  args: {
    messages: mockMessages,
    agents: mockAgents,
    filters: {
      agents: ['agent-1'],
    },
    maxHeight: 600,
  },
};

export const ManyMessages: Story = {
  args: {
    messages: Array.from({ length: 100 }, (_, i) => ({
      id: `msg-${i}`,
      from: `agent-${i % 3 + 1}`,
      to: `agent-${(i + 1) % 3 + 1}`,
      type: ['task', 'response', 'broadcast', 'system'][i % 4] as Message['type'],
      payload: { index: i, data: `Message ${i}` },
      timestamp: Date.now() - (100 - i) * 1000,
    })),
    agents: mockAgents,
    maxHeight: 600,
  },
};

export const CustomHeight: Story = {
  args: {
    messages: mockMessages,
    agents: mockAgents,
    maxHeight: 300,
  },
};

