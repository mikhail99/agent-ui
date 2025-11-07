# Quick Reference Guide

## Installation

```bash
npm install @agent-ui/core
```

## Basic Setup

```tsx
import { AgentProvider, ThemeProvider } from '@agent-ui/core';
import '@agent-ui/core/styles.css';

<ThemeProvider>
  <AgentProvider>
    <div className="agent-ui-root">
      {/* Your app */}
    </div>
  </AgentProvider>
</ThemeProvider>
```

## Components

### AgentCard
```tsx
<AgentCard
  agent={agent}
  variant="detailed"  // 'compact' | 'detailed' | 'minimal'
  onSelect={(agent) => console.log(agent)}
  actions={<button>Action</button>}
/>
```

### MessageStream
```tsx
<MessageStream
  messages={messages}
  agents={agents}
  maxHeight={600}
  filters={{ types: ['task'], agents: ['agent-1'] }}
  renderMessage={(msg) => <CustomMessage message={msg} />}
/>
```

### TaskBoard
```tsx
<TaskBoard
  agents={agents}
  tasks={tasks}
  layout="kanban"  // 'kanban' | 'list' | 'timeline'
  onAssign={(taskId, agentId) => assignTask(taskId, agentId)}
/>
```

## Hooks

### Data Fetching
```tsx
// All agents
const { data: agents } = useAgents({ filters: { status: 'active' } });

// Single agent with real-time updates
const { data: agent } = useAgentState({ agentId: 'agent-1' });

// Messages with filtering
const { data: messages } = useMessages({ 
  filters: { types: ['task'] },
  maxMessages: 1000 
});

// Tasks
const { data: tasks } = useTasks({ status: 'pending' });
```

### Mutations
```tsx
// Update agent
const { mutate: updateAgent } = useUpdateAgent();
updateAgent({ agentId: 'agent-1', update: { status: 'busy' } });

// Send message
const { mutate: sendMessage } = useSendMessage();
sendMessage(message);

// Assign task
const { mutate: assignTask } = useAssignTask();
assignTask({ taskId: 'task-1', agentId: 'agent-1', payload });
```

## Types

### Agent
```tsx
import type { Agent } from '@agent-ui/core';

const agent: Agent = {
  id: 'agent-1',
  name: 'Worker',
  role: 'worker',
  status: 'active',  // 'idle' | 'active' | 'busy' | 'error' | 'offline'
  capabilities: ['processing'],
  metadata: {},
  lastSeen: Date.now(),
};
```

### Message
```tsx
import type { Message } from '@agent-ui/core';
import { createTaskMessage } from '@agent-ui/core';

const message = createTaskMessage('agent-1', 'agent-2', {
  taskId: 'task-1',
  data: { action: 'process' },
  priority: 'high',
});
```

## WebSocket

```tsx
<WebSocketProvider
  config={{
    url: 'ws://localhost:8080',
    reconnect: true,
    reconnectAttempts: 5,
    heartbeatInterval: 30000,
    onConnect: () => console.log('Connected'),
  }}
>
  <App />
</WebSocketProvider>
```

## Theming

```tsx
import { useTheme } from '@agent-ui/core';

const { mode, toggleMode } = useTheme();
```

### CSS Variables
```css
:root {
  --agent-status-active: #10b981;
  --agent-role-worker: #3b82f6;
  --agent-bg-primary: #ffffff;
}
```

## Validation

```tsx
import { parseAgent, parseMessage } from '@agent-ui/core';

// Runtime validation
const agent = parseAgent(unknownData);
const message = parseMessage(unknownData);
```

## Common Patterns

### Loading State
```tsx
const { data, isLoading, error } = useAgents();

if (isLoading) return <div>Loading...</div>;
if (error) return <div>Error: {error.message}</div>;
```

### Polling
```tsx
const { data } = useAgents({
  refetchInterval: 5000,  // Poll every 5 seconds
});
```

### Optimistic Updates
```tsx
const { mutate } = useUpdateAgent();

mutate(
  { agentId: 'agent-1', update: { status: 'busy' } },
  {
    onSuccess: () => console.log('Updated'),
    onError: () => console.log('Failed'),
  }
);
```

## Scripts

```bash
# Development
npm run dev

# Build
npm run build

# Test
npm test

# Storybook
npm run storybook

# Lint
npm run lint
```

## File Structure

```
your-project/
├── src/
│   ├── App.tsx
│   └── main.tsx
├── package.json
└── vite.config.ts (or next.config.js)
```

## Import Paths

```tsx
// Named imports
import { AgentCard, useAgents, Agent } from '@agent-ui/core';

// Styles
import '@agent-ui/core/styles.css';

// Types only
import type { Agent, Message, Task } from '@agent-ui/core';
```

## Keyboard Shortcuts

- **Tab** - Navigate between elements
- **Enter/Space** - Activate buttons/cards
- **Escape** - Close modals (when implemented)
- **Arrow keys** - Navigate lists

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Modern mobile browsers

## Performance Tips

1. Use `variant="compact"` for large agent lists
2. Set `maxMessages` to limit memory usage
3. Use `filters` to reduce rendered items
4. Implement pagination for 1000+ items
5. Use `refetchInterval` wisely (don't poll too frequently)

## Troubleshooting

**WebSocket not connecting?**
- Check URL is correct
- Verify server is running
- Check browser console

**Theme not working?**
- Add `className="agent-ui-root"`
- Import CSS file
- Check CSS variables in DevTools

**TypeScript errors?**
- Update to TypeScript 5.0+
- Check import paths
- Verify Zod version compatibility

## Links

- [Full Documentation](./README.md)
- [Getting Started](./GETTING_STARTED.md)
- [Architecture](./ARCHITECTURE.md)
- [Examples](./examples/)
- [Storybook](http://localhost:6006)

