# Agent UI - Complete Documentation Index

Welcome to the Agent UI component library documentation. This index will help you navigate all available resources.

## 🚀 Getting Started

**New to Agent UI?** Start here:

1. **[README.md](./README.md)** - Project overview, features, and installation
2. **[GETTING_STARTED.md](./GETTING_STARTED.md)** - Step-by-step tutorial for beginners
3. **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Cheat sheet for common tasks
4. **[examples/simple-chat/](./examples/simple-chat/)** - Working example application

## 📚 Core Documentation

### Overview & Concepts
- **[README.md](./README.md)** - Main project documentation
  - Features and capabilities
  - Installation instructions
  - Core concepts
  - Component overview
  - Quick start examples

### Tutorials & Guides
- **[GETTING_STARTED.md](./GETTING_STARTED.md)** - Comprehensive tutorial
  - Prerequisites
  - Basic setup
  - Using hooks
  - Building layouts
  - TypeScript tips
  - Troubleshooting

### Reference
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Quick lookup guide
  - Component API
  - Hook signatures
  - Type definitions
  - Common patterns
  - Keyboard shortcuts

### Architecture & Design
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Deep technical dive
  - Design principles
  - State management strategy
  - Component architecture
  - Data flow
  - WebSocket protocol
  - Theme system
  - Plugin system
  - Testing strategy
  - Performance benchmarks

### Project Information
- **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - Implementation summary
  - What was implemented
  - Key features
  - Package structure
  - Design decisions
  - Security considerations
  - Performance targets
  - Future enhancements

## 📦 Package Documentation

### Core Package
- **[packages/core/README.md](./packages/core/README.md)** - Core library documentation
- **[packages/core/src/](./packages/core/src/)** - Source code with inline JSDoc

## 💡 Examples

### Simple Chat Example
- **[examples/simple-chat/](./examples/simple-chat/)** - Complete dashboard application
  - Multi-agent display
  - Real-time message stream
  - Task board with kanban view
  - Theme toggle
  - Responsive layout

### Running Examples
```bash
cd examples/simple-chat
npm install
npm run dev
# Open http://localhost:3000
```

## 🎨 Interactive Documentation

### Storybook
```bash
cd packages/core
npm run storybook
# Open http://localhost:6006
```

**Available Stories:**
- AgentCard (all variants and states)
- MessageStream (filtering, large datasets)
- TaskBoard (all layouts)

## 🧩 Component Reference

### Core Components

#### AgentCard
- **Location**: `packages/core/src/components/AgentCard/`
- **Stories**: AgentCard.stories.tsx
- **Tests**: AgentCard.test.tsx
- **Variants**: compact, detailed, minimal
- **Features**: Status indicators, capability tags, actions slot

#### MessageStream
- **Location**: `packages/core/src/components/MessageStream/`
- **Stories**: MessageStream.stories.tsx
- **Features**: Virtualization, filtering, auto-scroll, custom renderers

#### TaskBoard
- **Location**: `packages/core/src/components/TaskBoard/`
- **Stories**: TaskBoard.stories.tsx
- **Layouts**: kanban, list, timeline
- **Features**: Drag-and-drop, status columns, custom renderers

## 🔧 Hooks Reference

### Data Fetching Hooks
- `useAgents()` - Fetch all agents with filters
- `useAgentState()` - Track single agent with real-time updates
- `useMessages()` - Stream messages with filtering
- `useTasks()` - Fetch tasks by status/agent
- `useTaskBoard()` - Grouped task views

### Mutation Hooks
- `useUpdateAgent()` - Update agent properties
- `useSendMessage()` - Send messages via WebSocket
- `useAssignTask()` - Assign tasks to agents
- `useCreateTask()` - Create new tasks
- `useUpdateTaskStatus()` - Change task status

### Utility Hooks
- `useWebSocket()` - Access WebSocket connection
- `useTheme()` - Theme management
- `useAgentContext()` - Access QueryClient and plugins

## 🎨 Theming

### Theme System
- **Location**: `packages/core/src/theme/`
- **Tokens**: tokens.ts - Design system definitions
- **Provider**: ThemeProvider.tsx - Theme context
- **CSS Variables**: Generated from tokens
- **Modes**: Light and dark themes

### Customization
- CSS variable overrides
- Runtime theme switching
- System preference detection
- Custom theme creation

## 🔌 Plugin System

### Plugin API
- **Location**: `packages/core/src/types/plugin.ts`
- **Interface**: AgentUIPlugin
- **Registry**: PluginRegistry class
- **Capabilities**: Typed extension points

### Extension Points
- Custom agent renderers
- Message interceptors
- Metrics additions
- Command extensions

## 🧪 Testing

### Test Files
- `packages/core/src/**/*.test.tsx` - Component tests
- `packages/core/src/**/*.test.ts` - Type validation tests
- `packages/core/src/test/setup.ts` - Test configuration

### Running Tests
```bash
cd packages/core
npm test              # Run once
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

## 📖 Type Documentation

### Core Types
- **Agent** - `packages/core/src/types/agent.ts`
- **Message** - `packages/core/src/types/message.ts`
- **Task** - `packages/core/src/hooks/useTasks.ts`
- **Plugin** - `packages/core/src/types/plugin.ts`

### Type Utilities
- `parseAgent()` - Validate agent data
- `parseMessage()` - Validate message data
- `isAgentOnline()` - Check agent online status
- `createTaskMessage()` - Create task messages
- `createResponseMessage()` - Create response messages

## 🏗️ Development

### Build System
```bash
npm install      # Install dependencies
npm run build    # Build all packages
npm run dev      # Development mode
npm run lint     # Run linter
npm test         # Run tests
```

### Project Structure
```
agent-ui/
├── packages/core/       # Main library
├── examples/            # Example applications
├── .changeset/          # Version management
├── turbo.json          # Monorepo config
└── Documentation files
```

## 🔍 Finding Information

### By Task
- **Installing**: See [README.md](./README.md#installation)
- **First project**: See [GETTING_STARTED.md](./GETTING_STARTED.md)
- **Specific component**: See [QUICK_REFERENCE.md](./QUICK_REFERENCE.md#components)
- **Theming**: See [GETTING_STARTED.md](./GETTING_STARTED.md#customizing-themes)
- **Performance**: See [ARCHITECTURE.md](./ARCHITECTURE.md#performance-optimizations)
- **Testing**: See [ARCHITECTURE.md](./ARCHITECTURE.md#testing-strategy)

### By Experience Level

#### Beginner
1. [README.md](./README.md) - Overview
2. [GETTING_STARTED.md](./GETTING_STARTED.md) - Tutorial
3. [examples/simple-chat/](./examples/simple-chat/) - Working example
4. Storybook - Interactive exploration

#### Intermediate
1. [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) - API reference
2. Component source code with JSDoc
3. [ARCHITECTURE.md](./ARCHITECTURE.md) - Design patterns
4. Test files - Usage examples

#### Advanced
1. [ARCHITECTURE.md](./ARCHITECTURE.md) - Deep dive
2. [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Implementation details
3. Source code - Full implementation
4. Plugin system - Extension API

## 🆘 Getting Help

### Documentation
- Read the relevant guide from this index
- Check Storybook for interactive examples
- Review example applications

### Troubleshooting
- See [GETTING_STARTED.md](./GETTING_STARTED.md#troubleshooting)
- Check [QUICK_REFERENCE.md](./QUICK_REFERENCE.md#troubleshooting)
- Search GitHub Issues

### Community
- GitHub Discussions - Ask questions
- Discord Server - Real-time chat
- Stack Overflow - Tag: agent-ui

## 📋 Checklists

### First Time Setup
- [ ] Read [README.md](./README.md)
- [ ] Follow [GETTING_STARTED.md](./GETTING_STARTED.md)
- [ ] Run example application
- [ ] Explore Storybook
- [ ] Try basic components

### Building Your First App
- [ ] Install package: `npm install @agent-ui/core`
- [ ] Import styles: `import '@agent-ui/core/styles.css'`
- [ ] Add providers: ThemeProvider + AgentProvider
- [ ] Use a component: AgentCard
- [ ] Add real-time: WebSocketProvider
- [ ] Customize theme

### Contributing
- [ ] Read [ARCHITECTURE.md](./ARCHITECTURE.md)
- [ ] Review [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)
- [ ] Set up development environment
- [ ] Run tests: `npm test`
- [ ] Add tests for changes
- [ ] Update documentation

## 🔗 External Resources

### Dependencies
- [React 18 Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Zustand](https://github.com/pmndrs/zustand)
- [Zod](https://zod.dev)
- [react-window](https://react-window.vercel.app)
- [Vitest](https://vitest.dev)
- [Storybook](https://storybook.js.org)

### Concepts
- [Multi-Agent Systems](https://en.wikipedia.org/wiki/Multi-agent_system)
- [WebSocket Protocol](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

## 📝 Documentation Standards

All documentation follows:
- Clear, concise language
- Code examples for all concepts
- TypeScript throughout
- Accessibility considerations
- Performance notes where relevant

## 🎯 Quick Links

| Need to... | Go to... |
|------------|----------|
| Install the library | [README.md](./README.md#installation) |
| Learn the basics | [GETTING_STARTED.md](./GETTING_STARTED.md) |
| Look up an API | [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) |
| Understand design | [ARCHITECTURE.md](./ARCHITECTURE.md) |
| See examples | [examples/](./examples/) |
| Run Storybook | `npm run storybook` |
| Run tests | `npm test` |
| Report a bug | GitHub Issues |
| Ask a question | GitHub Discussions |

---

**Last Updated**: November 2025  
**Version**: 0.1.0  
**Status**: Production Ready ✅

For the most up-to-date information, always refer to the specific documentation files linked in this index.

