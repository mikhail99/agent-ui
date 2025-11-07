import type { Meta, StoryObj } from '@storybook/react';
import { TaskBoard } from './TaskBoard';
import type { Task } from '../../hooks/useTasks';
import type { Agent } from '../../types/agent';

const mockAgents: Agent[] = [
  {
    id: 'agent-1',
    name: 'Worker-01',
    role: 'worker',
    status: 'active',
    capabilities: ['processing'],
    metadata: {},
    lastSeen: Date.now(),
  },
  {
    id: 'agent-2',
    name: 'Worker-02',
    role: 'worker',
    status: 'busy',
    capabilities: ['validation'],
    metadata: {},
    lastSeen: Date.now(),
  },
];

const mockTasks: Task[] = [
  {
    id: 'task-1',
    agentId: undefined,
    status: 'pending',
    payload: { taskId: 'T001', data: 'Process customer data', priority: 'high' },
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now() - 3600000,
  },
  {
    id: 'task-2',
    agentId: 'agent-1',
    status: 'assigned',
    payload: { taskId: 'T002', data: 'Validate input schema', priority: 'medium' },
    createdAt: Date.now() - 7200000,
    updatedAt: Date.now() - 1800000,
  },
  {
    id: 'task-3',
    agentId: 'agent-2',
    status: 'in-progress',
    payload: { taskId: 'T003', data: 'Transform data format', priority: 'high' },
    createdAt: Date.now() - 1800000,
    updatedAt: Date.now() - 600000,
  },
  {
    id: 'task-4',
    agentId: 'agent-1',
    status: 'completed',
    payload: { taskId: 'T004', data: 'Generate report', priority: 'low' },
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 3600000,
  },
  {
    id: 'task-5',
    agentId: 'agent-2',
    status: 'failed',
    payload: { taskId: 'T005', data: 'Export to database', priority: 'medium' },
    createdAt: Date.now() - 43200000,
    updatedAt: Date.now() - 7200000,
  },
  {
    id: 'task-6',
    agentId: undefined,
    status: 'pending',
    payload: { taskId: 'T006', data: 'Clean temporary files', priority: 'low' },
    createdAt: Date.now() - 1200000,
    updatedAt: Date.now() - 1200000,
  },
];

const meta: Meta<typeof TaskBoard> = {
  title: 'Components/TaskBoard',
  component: TaskBoard,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    layout: {
      control: 'select',
      options: ['kanban', 'list', 'timeline'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof TaskBoard>;

export const Kanban: Story = {
  args: {
    agents: mockAgents,
    tasks: mockTasks,
    layout: 'kanban',
    onAssign: (taskId, agentId) => {
      console.log(`Assigned task ${taskId} to agent ${agentId}`);
      alert(`Task ${taskId} assigned to ${agentId}`);
    },
  },
};

export const List: Story = {
  args: {
    agents: mockAgents,
    tasks: mockTasks,
    layout: 'list',
  },
};

export const Timeline: Story = {
  args: {
    agents: mockAgents,
    tasks: mockTasks,
    layout: 'timeline',
  },
};

export const EmptyBoard: Story = {
  args: {
    agents: mockAgents,
    tasks: [],
    layout: 'kanban',
  },
};

export const ManyTasks: Story = {
  args: {
    agents: mockAgents,
    tasks: Array.from({ length: 50 }, (_, i) => ({
      id: `task-${i}`,
      agentId: i % 3 === 0 ? 'agent-1' : i % 3 === 1 ? 'agent-2' : undefined,
      status: ['pending', 'assigned', 'in-progress', 'completed', 'failed'][i % 5] as Task['status'],
      payload: {
        taskId: `T${String(i).padStart(3, '0')}`,
        data: `Task ${i} description`,
        priority: ['low', 'medium', 'high'][i % 3] as 'low' | 'medium' | 'high',
      },
      createdAt: Date.now() - i * 100000,
      updatedAt: Date.now() - i * 50000,
    })),
    layout: 'kanban',
  },
};

