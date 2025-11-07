# Agent UI - React Component Library for Multi-Agent Applications

A production-ready, enterprise-grade React component library designed specifically for building multi-agent system interfaces. Built with TypeScript, featuring real-time updates, comprehensive accessibility, and a powerful plugin system.

## ✨ Features

- 🎯 **Agent-Centric Design** - Purpose-built components for multi-agent systems
- 🔄 **Real-Time Updates** - WebSocket integration with reconnection and backpressure handling
- 🎨 **Beautiful UI** - Modern, accessible design with light/dark theme support
- 📦 **Type-Safe** - Full TypeScript support with Zod runtime validation
- 🔌 **Plugin System** - Extensible architecture for custom functionality
- ♿ **Accessible** - WCAG 2.1 AA compliant with keyboard navigation
- 🚀 **Performance** - Virtualized lists, optimistic updates, and efficient rendering
- 📱 **Responsive** - Works seamlessly across all device sizes
- 🧪 **Well Tested** - Comprehensive test coverage with Vitest and React Testing Library

## 📦 Installation

```bash
npm install @agent-ui/core
# or
yarn add @agent-ui/core
# or
pnpm add @agent-ui/core
```

## 🚀 Quick Start

```tsx
import React from 'react';
import {
  AgentProvider,
  ThemeProvider,
  WebSocketProvider,
  AgentCard,
  MessageStream,
  useAgents,
  useMessages,
} from '@agent-ui/core';
import '@agent-ui/core/styles.css';

function App() {
  return (
    <ThemeProvider defaultMode="light">
      <AgentProvider>
        <WebSocketProvider config={{ url: 'ws://localhost:8080' }}>
          <Dashboard />
        </WebSocketProvider>
      </AgentProvider>
    </ThemeProvider>
  );
}

function Dashboard() {
  const { data: agents = [] } = useAgents();
  const { data: messages = [] } = useMessages();

  return (
    <div className="agent-ui-root">
      <div style={{ display: 'grid', gap: '16px' }}>
        {agents.map(agent => (
          <AgentCard key={agent.id} agent={agent} variant="detailed" />
        ))}
      </div>
      <MessageStream messages={messages} agents={agents} maxHeight={600} />
    </div>
  );
}

export default App;
```

## 📚 Core Concepts

### Types with Runtime Validation

All types are validated at runtime using Zod schemas:

```tsx
import { Agent, Message, parseAgent, parseMessage } from '@agent-ui/core';

// Type-safe agent definition
const agent: Agent = {
  id: 'agent-1',
  name: 'DataProcessor',
  role: 'worker',
  status: 'active',
  capabilities: ['processing', 'validation'],
  metadata: {},
  lastSeen: Date.now(),
};

// Runtime validation
const validatedAgent = parseAgent(unknownData);
```

### Real-Time State Management

The library uses TanStack Query for server state and Zustand for UI state:

```tsx
import { useAgentState, useMessages, useSendMessage } from '@agent-ui/core';

function AgentMonitor({ agentId }: { agentId: string }) {
  // Automatically syncs with WebSocket updates
  const { data: agent, isLoading } = useAgentState({ agentId });
  const { data: messages = [] } = useMessages({ agentId });
  const { mutate: sendMessage } = useSendMessage();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h2>{agent.name}</h2>
      <p>Status: {agent.status}</p>
      <MessageStream messages={messages} />
    </div>
  );
}
```

### WebSocket with Reconnection

Robust WebSocket handling with exponential backoff and message batching:

```tsx
import { WebSocketProvider } from '@agent-ui/core';

<WebSocketProvider
  config={{
    url: 'ws://localhost:8080',
    reconnect: true,
    reconnectAttempts: 5,
    reconnectInterval: 1000,
    heartbeatInterval: 30000,
    batchInterval: 50,
    maxBufferSize: 1000,
    onConnect: () => console.log('Connected'),
    onDisconnect: () => console.log('Disconnected'),
  }}
>
  <App />
</WebSocketProvider>
```

## 🎨 Components

### AgentCard

Display agent information with status indicators and capabilities:

```tsx
<AgentCard
  agent={agent}
  variant="detailed" // 'compact' | 'detailed' | 'minimal'
  onSelect={(agent) => console.log('Selected:', agent)}
  actions={<button>Restart</button>}
/>
```

### MessageStream

Real-time message display with virtualization and filtering:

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

Kanban-style task management with drag-and-drop:

```tsx
<TaskBoard
  agents={agents}
  tasks={tasks}
  layout="kanban" // 'kanban' | 'list' | 'timeline'
  onAssign={(taskId, agentId) => assignTask(taskId, agentId)}
  renderTask={(task) => <CustomTaskCard task={task} />}
/>
```

## 🎨 Theming

Fully customizable with CSS variables:

```tsx
import { ThemeProvider, useTheme } from '@agent-ui/core';

function ThemeToggle() {
  const { mode, toggleMode } = useTheme();
  return <button onClick={toggleMode}>Toggle {mode}</button>;
}

// Custom theme
const customTheme = {
  '--agent-status-active': '#10b981',
  '--agent-role-worker': '#3b82f6',
  '--agent-bg-primary': '#ffffff',
};
```

## 🔌 Plugin System

Extend functionality with typed plugins:

```tsx
import { AgentUIPlugin, PluginRegistry } from '@agent-ui/core';

const metricsPlugin: AgentUIPlugin = {
  id: 'metrics-plugin',
  name: 'Metrics Plugin',
  version: '1.0.0',
  capabilities: {
    addMetrics: true,
  },
  setup: async (ctx) => {
    console.log('Plugin initialized');
  },
  onMessage: (msg, ctx) => {
    // Process messages
  },
  teardown: async () => {
    console.log('Plugin cleanup');
  },
};

const registry = new PluginRegistry(pluginContext);
await registry.register(metricsPlugin);
```

## 🧪 Testing

The library includes comprehensive tests:

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage
npm run test:coverage
```

Example test:

```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { AgentCard } from '@agent-ui/core';

test('calls onSelect when clicked', () => {
  const onSelect = jest.fn();
  render(<AgentCard agent={mockAgent} onSelect={onSelect} />);
  
  fireEvent.click(screen.getByText('TestAgent'));
  expect(onSelect).toHaveBeenCalledWith(mockAgent);
});
```

## 📖 Storybook

Explore components interactively:

```bash
npm run storybook
```

## 🏗️ Development

```bash
# Install dependencies
npm install

# Build packages
npm run build

# Run dev mode
npm run dev

# Run Storybook
npm run storybook

# Run tests
npm test

# Lint code
npm run lint
```

## 📦 Monorepo Structure

```
agent-ui/
├── packages/
│   └── core/              # Main component library
│       ├── src/
│       │   ├── components/  # UI components
│       │   ├── hooks/       # React hooks
│       │   ├── providers/   # Context providers
│       │   ├── theme/       # Theme system
│       │   └── types/       # TypeScript types
│       ├── .storybook/      # Storybook config
│       └── package.json
├── examples/
│   └── simple-chat/       # Example application
└── package.json
```

## 🎯 Performance Best Practices

1. **Virtualization** - Large lists use react-window
2. **Message Batching** - WebSocket messages are batched every 50ms
3. **Selective Subscriptions** - Only subscribe to needed data
4. **Optimistic Updates** - Immediate UI feedback
5. **Memoization** - Components use React.memo where appropriate

## ♿ Accessibility

- WCAG 2.1 AA compliant
- Full keyboard navigation support
- Screen reader friendly with ARIA labels
- Focus management
- High contrast mode support

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines.

## 🔗 Links

- [Documentation](https://agent-ui.dev)
- [Storybook](https://storybook.agent-ui.dev)
- [GitHub](https://github.com/your-org/agent-ui)
- [NPM](https://www.npmjs.com/package/@agent-ui/core)

## 💡 Examples

Check out the `examples/` directory for complete working examples:

- **simple-chat** - Basic multi-agent dashboard
- **task-manager** - Task orchestration system
- **monitoring** - Real-time agent monitoring

## 🙏 Acknowledgments

Built with:
- React 18
- TypeScript
- TanStack Query
- Zustand
- Zod
- React Window
- Vitest
- Storybook

---

Made with ❤️ for the multi-agent systems community

