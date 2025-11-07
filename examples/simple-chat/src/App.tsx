import React, { useState } from 'react';
import {
  AgentProvider,
  ThemeProvider,
  WebSocketProvider,
  AgentCard,
  MessageStream,
  TaskBoard,
  useAgents,
  useMessages,
  useTasks,
  useTheme,
  type Agent,
  type Message,
} from '@agent-ui/core';

// Mock WebSocket config (for demo purposes)
const mockWebSocketConfig = {
  url: 'ws://localhost:8080',
  reconnect: false, // Disable for demo
  onConnect: () => console.log('WebSocket connected'),
  onDisconnect: () => console.log('WebSocket disconnected'),
  onError: (error: Event) => console.error('WebSocket error:', error),
};

const ThemeToggle: React.FC = () => {
  const { mode, toggleMode } = useTheme();
  
  return (
    <button
      onClick={toggleMode}
      style={{
        padding: '8px 16px',
        background: 'var(--agent-role-worker)',
        color: 'white',
        border: 'none',
        borderRadius: 'var(--agent-radius-md)',
        cursor: 'pointer',
        fontWeight: 500,
      }}
    >
      {mode === 'light' ? '🌙 Dark' : '☀️ Light'}
    </button>
  );
};

const Dashboard: React.FC = () => {
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  // Mock data for demo (in production, these would fetch from API)
  const mockAgents: Agent[] = [
    {
      id: 'agent-1',
      name: 'Orchestrator',
      role: 'orchestrator',
      status: 'active',
      capabilities: ['coordination', 'task-distribution'],
      metadata: {},
      lastSeen: Date.now(),
    },
    {
      id: 'agent-2',
      name: 'Worker-01',
      role: 'worker',
      status: 'busy',
      capabilities: ['data-processing', 'validation'],
      metadata: {},
      lastSeen: Date.now(),
    },
    {
      id: 'agent-3',
      name: 'Worker-02',
      role: 'worker',
      status: 'idle',
      capabilities: ['transformation', 'export'],
      metadata: {},
      lastSeen: Date.now(),
    },
    {
      id: 'agent-4',
      name: 'Monitor',
      role: 'monitor',
      status: 'active',
      capabilities: ['logging', 'metrics'],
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
      from: 'agent-4',
      type: 'broadcast',
      payload: { message: 'All systems operational' },
      timestamp: Date.now() - 5000,
    },
  ];

  const mockTasks = [
    {
      id: 'task-1',
      agentId: undefined,
      status: 'pending' as const,
      payload: { taskId: 'T001', data: 'Process customer data', priority: 'high' as const },
      createdAt: Date.now() - 3600000,
      updatedAt: Date.now() - 3600000,
    },
    {
      id: 'task-2',
      agentId: 'agent-2',
      status: 'in-progress' as const,
      payload: { taskId: 'T002', data: 'Validate input schema', priority: 'medium' as const },
      createdAt: Date.now() - 1800000,
      updatedAt: Date.now() - 600000,
    },
    {
      id: 'task-3',
      agentId: 'agent-2',
      status: 'completed' as const,
      payload: { taskId: 'T003', data: 'Generate report', priority: 'low' as const },
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 3600000,
    },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--agent-bg-secondary)',
      padding: '24px',
    }}>
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
      }}>
        <header style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
        }}>
          <h1 style={{
            margin: 0,
            color: 'var(--agent-text-primary)',
            fontSize: '32px',
            fontWeight: 700,
          }}>
            Multi-Agent System Dashboard
          </h1>
          <ThemeToggle />
        </header>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '16px',
          marginBottom: '24px',
        }}>
          {mockAgents.map(agent => (
            <AgentCard
              key={agent.id}
              agent={agent}
              variant="detailed"
              onSelect={setSelectedAgent}
            />
          ))}
        </div>

        {selectedAgent && (
          <div style={{
            padding: '16px',
            background: 'var(--agent-bg-elevated)',
            border: '1px solid var(--agent-border)',
            borderRadius: 'var(--agent-radius-lg)',
            marginBottom: '24px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, color: 'var(--agent-text-primary)' }}>
                Selected: {selectedAgent.name}
              </h2>
              <button
                onClick={() => setSelectedAgent(null)}
                style={{
                  padding: '4px 12px',
                  background: 'transparent',
                  border: '1px solid var(--agent-border)',
                  borderRadius: 'var(--agent-radius-sm)',
                  cursor: 'pointer',
                  color: 'var(--agent-text-primary)',
                }}
              >
                Clear
              </button>
            </div>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '24px',
          marginBottom: '24px',
        }}>
          <div>
            <h2 style={{ color: 'var(--agent-text-primary)', marginBottom: '16px' }}>
              Message Stream
            </h2>
            <MessageStream
              messages={mockMessages}
              agents={mockAgents}
              maxHeight={400}
            />
          </div>

          <div>
            <h2 style={{ color: 'var(--agent-text-primary)', marginBottom: '16px' }}>
              Task Distribution
            </h2>
            <div style={{
              background: 'var(--agent-bg-primary)',
              border: '1px solid var(--agent-border)',
              borderRadius: 'var(--agent-radius-lg)',
              padding: '16px',
              height: '400px',
              overflow: 'auto',
            }}>
              {mockTasks.map(task => (
                <div
                  key={task.id}
                  style={{
                    padding: '12px',
                    background: 'var(--agent-bg-secondary)',
                    border: '1px solid var(--agent-border)',
                    borderRadius: 'var(--agent-radius-md)',
                    marginBottom: '8px',
                  }}
                >
                  <div style={{ fontWeight: 600, color: 'var(--agent-text-primary)' }}>
                    {task.payload.taskId}
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--agent-text-secondary)' }}>
                    {task.payload.data}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--agent-text-muted)', marginTop: '4px' }}>
                    Status: {task.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h2 style={{ color: 'var(--agent-text-primary)', marginBottom: '16px' }}>
            Task Board
          </h2>
          <div style={{ background: 'var(--agent-bg-primary)', borderRadius: 'var(--agent-radius-lg)' }}>
            <TaskBoard
              agents={mockAgents}
              tasks={mockTasks}
              layout="kanban"
              onAssign={(taskId, agentId) => {
                console.log(`Assigned task ${taskId} to agent ${agentId}`);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider defaultMode="light">
      <AgentProvider>
        <div className="agent-ui-root">
          <Dashboard />
        </div>
      </AgentProvider>
    </ThemeProvider>
  );
};

