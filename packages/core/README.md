# @agent-ui/core

Core React component library for building multi-agent system interfaces.

## Installation

```bash
npm install @agent-ui/core
```

## Quick Start

```tsx
import {
  AgentProvider,
  ThemeProvider,
  AgentCard,
  useAgents,
} from '@agent-ui/core';
import '@agent-ui/core/styles.css';

function App() {
  return (
    <ThemeProvider>
      <AgentProvider>
        <Dashboard />
      </AgentProvider>
    </ThemeProvider>
  );
}

function Dashboard() {
  const { data: agents = [] } = useAgents();
  
  return (
    <div className="agent-ui-root">
      {agents.map(agent => (
        <AgentCard key={agent.id} agent={agent} />
      ))}
    </div>
  );
}
```

## Documentation

See the main [README](../../README.md) for full documentation.

## Features

- 🎯 Agent-centric components
- 🔄 Real-time WebSocket updates
- 🎨 Customizable theming
- 📦 Type-safe with Zod validation
- ♿ Accessible (WCAG 2.1 AA)
- 🚀 High performance with virtualization

## License

MIT

