import type { Meta, StoryObj } from '@storybook/react';
import { AgentCard } from './AgentCard';
import type { Agent } from '../../types/agent';

const mockAgent: Agent = {
  id: 'agent-1',
  name: 'DataProcessor-01',
  role: 'worker',
  status: 'active',
  capabilities: ['data-processing', 'validation', 'transformation'],
  metadata: {},
  lastSeen: Date.now(),
};

const meta: Meta<typeof AgentCard> = {
  title: 'Components/AgentCard',
  component: AgentCard,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['compact', 'detailed', 'minimal'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof AgentCard>;

export const Active: Story = {
  args: {
    agent: mockAgent,
    variant: 'detailed',
  },
};

export const Idle: Story = {
  args: {
    agent: {
      ...mockAgent,
      name: 'Monitor-02',
      role: 'monitor',
      status: 'idle',
    },
    variant: 'detailed',
  },
};

export const Busy: Story = {
  args: {
    agent: {
      ...mockAgent,
      name: 'Orchestrator-01',
      role: 'orchestrator',
      status: 'busy',
    },
    variant: 'detailed',
  },
};

export const Error: Story = {
  args: {
    agent: {
      ...mockAgent,
      name: 'Worker-05',
      status: 'error',
    },
    variant: 'detailed',
  },
};

export const Offline: Story = {
  args: {
    agent: {
      ...mockAgent,
      name: 'Backup-01',
      status: 'offline',
      lastSeen: Date.now() - 3600000, // 1 hour ago
    },
    variant: 'detailed',
  },
};

export const Compact: Story = {
  args: {
    agent: mockAgent,
    variant: 'compact',
  },
};

export const Minimal: Story = {
  args: {
    agent: mockAgent,
    variant: 'minimal',
  },
};

export const WithActions: Story = {
  args: {
    agent: mockAgent,
    variant: 'detailed',
    actions: (
      <div style={{ display: 'flex', gap: '8px' }}>
        <button style={{ padding: '4px 8px', fontSize: '12px' }}>Restart</button>
        <button style={{ padding: '4px 8px', fontSize: '12px' }}>Stop</button>
      </div>
    ),
  },
};

export const Clickable: Story = {
  args: {
    agent: mockAgent,
    variant: 'detailed',
    onSelect: (agent) => {
      console.log('Selected agent:', agent);
      alert(`Selected: ${agent.name}`);
    },
  },
};

