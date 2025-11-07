# Getting Started with Agent UI

## Prerequisites

- Node.js 18+ or compatible runtime
- npm, yarn, or pnpm
- Basic knowledge of React and TypeScript

## Installation

### Step 1: Install the Package

```bash
npm install @agent-ui/core
# or
yarn add @agent-ui/core
# or
pnpm add @agent-ui/core
```

### Step 2: Import Styles

In your main application file:

```tsx
import '@agent-ui/core/styles.css';
```

## Basic Setup

### 1. Wrap Your App with Providers

```tsx
import React from 'react';
import { AgentProvider, ThemeProvider } from '@agent-ui/core';

function App() {
  return (
    <ThemeProvider defaultMode="light">
      <AgentProvider>
        <div className="agent-ui-root">
          {/* Your app components */}
        </div>
      </AgentProvider>
    </ThemeProvider>
  );
}

export default App;
```

### 2. Display Agent Cards

```tsx
import { AgentCard } from '@agent-ui/core';
import type { Agent } from '@agent-ui/core';

function AgentList() {
  const agents: Agent[] = [
    {
      id: 'agent-1',
      name: 'Worker-01',
      role: 'worker',
      status: 'active',
      capabilities: ['data-processing'],
      metadata: {},
      lastSeen: Date.now(),
    },
  ];

  return (
    <div>
      {agents.map(agent => (
        <AgentCard
          key={agent.id}
          agent={agent}
          variant="detailed"
          onSelect={(agent) => console.log('Selected:', agent)}
        />
      ))}
    </div>
  );
}
```

### 3. Add Real-Time Updates with WebSocket

```tsx
import { WebSocketProvider, useMessages } from '@agent-ui/core';

function App() {
  return (
    <ThemeProvider>
      <AgentProvider>
        <WebSocketProvider
          config={{
            url: 'ws://localhost:8080',
            reconnect: true,
          }}
        >
          <Dashboard />
        </WebSocketProvider>
      </AgentProvider>
    </ThemeProvider>
  );
}

function Dashboard() {
  const { data: messages = [] } = useMessages();
  
  return (
    <div>
      <h1>Messages: {messages.length}</h1>
      {/* Display messages */}
    </div>
  );
}
```

## Using Hooks

### useAgents - Fetch All Agents

```tsx
import { useAgents } from '@agent-ui/core';

function AgentGrid() {
  const { data: agents, isLoading, error } = useAgents({
    filters: { status: 'active' },
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {agents?.map(agent => (
        <AgentCard key={agent.id} agent={agent} />
      ))}
    </div>
  );
}
```

### useAgentState - Track Single Agent

```tsx
import { useAgentState } from '@agent-ui/core';

function AgentMonitor({ agentId }: { agentId: string }) {
  const { data: agent, isLoading } = useAgentState({
    agentId,
    refetchInterval: 3000,
  });

  if (isLoading) return <div>Loading agent...</div>;
  if (!agent) return <div>Agent not found</div>;

  return (
    <div>
      <h2>{agent.name}</h2>
      <p>Status: {agent.status}</p>
      <p>Last seen: {new Date(agent.lastSeen).toLocaleString()}</p>
    </div>
  );
}
```

### useMessages - Stream Messages

```tsx
import { useMessages, MessageStream } from '@agent-ui/core';

function MessagePanel() {
  const { data: messages = [], messageCount } = useMessages({
    filters: {
      types: ['task', 'response'],
    },
    maxMessages: 1000,
  });

  return (
    <div>
      <h2>Messages ({messageCount})</h2>
      <MessageStream
        messages={messages}
        maxHeight={600}
      />
    </div>
  );
}
```

### useTasks - Manage Tasks

```tsx
import { useTasks, useAssignTask } from '@agent-ui/core';

function TaskManager() {
  const { data: tasks = [] } = useTasks();
  const { mutate: assignTask } = useAssignTask();

  const handleAssign = (taskId: string, agentId: string) => {
    assignTask({ taskId, agentId, payload: { taskId } });
  };

  return (
    <div>
      {tasks.map(task => (
        <div key={task.id}>
          <h3>Task {task.payload.taskId}</h3>
          <button onClick={() => handleAssign(task.id, 'agent-1')}>
            Assign to Agent-1
          </button>
        </div>
      ))}
    </div>
  );
}
```

## Customizing Themes

### Toggle Theme

```tsx
import { useTheme } from '@agent-ui/core';

function ThemeToggle() {
  const { mode, toggleMode } = useTheme();

  return (
    <button onClick={toggleMode}>
      Current theme: {mode}
    </button>
  );
}
```

### Custom CSS Variables

```css
/* your-styles.css */
:root {
  --agent-status-active: #00ff00;
  --agent-role-worker: #0066ff;
  --agent-bg-primary: #f5f5f5;
}
```

### Runtime Theme Override

```tsx
import { applyCSSVariables } from '@agent-ui/core';

function App() {
  useEffect(() => {
    applyCSSVariables('dark');
  }, []);

  return <div>...</div>;
}
```

## Building Layouts

### Dashboard Layout

```tsx
import {
  AgentCard,
  MessageStream,
  TaskBoard,
  useAgents,
  useMessages,
  useTasks,
} from '@agent-ui/core';

function Dashboard() {
  const { data: agents = [] } = useAgents();
  const { data: messages = [] } = useMessages();
  const { data: tasks = [] } = useTasks();

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '300px 1fr',
      gap: '24px',
      padding: '24px',
    }}>
      {/* Sidebar */}
      <aside>
        <h2>Agents</h2>
        {agents.map(agent => (
          <AgentCard
            key={agent.id}
            agent={agent}
            variant="compact"
          />
        ))}
      </aside>

      {/* Main content */}
      <main>
        <section style={{ marginBottom: '24px' }}>
          <h2>Message Stream</h2>
          <MessageStream
            messages={messages}
            agents={agents}
            maxHeight={400}
          />
        </section>

        <section>
          <h2>Task Board</h2>
          <TaskBoard
            agents={agents}
            tasks={tasks}
            layout="kanban"
          />
        </section>
      </main>
    </div>
  );
}
```

## TypeScript Tips

### Type-Safe Agent Creation

```tsx
import type { Agent, AgentStatus } from '@agent-ui/core';
import { parseAgent } from '@agent-ui/core';

// Compile-time safety
const agent: Agent = {
  id: 'agent-1',
  name: 'Worker',
  role: 'worker',
  status: 'active' as AgentStatus,
  capabilities: [],
  metadata: {},
  lastSeen: Date.now(),
};

// Runtime validation
const validatedAgent = parseAgent(apiResponse);
```

### Custom Message Types

```tsx
import type { Message } from '@agent-ui/core';

type CustomMessage = Message & {
  priority: 'low' | 'medium' | 'high';
};

function CustomMessageRenderer({ message }: { message: CustomMessage }) {
  return (
    <div>
      <span>Priority: {message.priority}</span>
    </div>
  );
}
```

## Next Steps

1. Check out the [examples/](./examples/) directory for complete applications
2. Run Storybook to explore components interactively: `npm run storybook`
3. Read the [Architecture Guide](./ARCHITECTURE.md) for deeper understanding
4. Review [API Documentation](./API.md) for detailed component props

## Common Patterns

### Polling for Updates

```tsx
const { data } = useAgents({
  refetchInterval: 5000, // Poll every 5 seconds
});
```

### Optimistic Updates

```tsx
const { mutate } = useUpdateAgent();

mutate(
  { agentId: 'agent-1', update: { status: 'busy' } },
  {
    onSuccess: () => console.log('Updated!'),
    onError: () => console.log('Failed!'),
  }
);
```

### Conditional Rendering

```tsx
const { data: agent, isLoading, isError } = useAgentState({ agentId });

if (isLoading) return <Skeleton />;
if (isError) return <ErrorBoundary />;
if (!agent) return <NotFound />;

return <AgentCard agent={agent} />;
```

## Troubleshooting

### WebSocket Not Connecting
- Check the WebSocket URL is correct
- Ensure the server is running
- Check browser console for errors
- Verify CORS settings on the server

### Theme Not Applying
- Ensure `className="agent-ui-root"` is on a parent element
- Import the CSS file: `import '@agent-ui/core/styles.css'`
- Check CSS variable values in browser DevTools

### TypeScript Errors
- Ensure you're using TypeScript 5.0+
- Check that types are imported correctly
- Verify Zod schemas match your data structure

## Support

- [GitHub Issues](https://github.com/your-org/agent-ui/issues)
- [Discussions](https://github.com/your-org/agent-ui/discussions)
- [Discord Community](https://discord.gg/agent-ui)

