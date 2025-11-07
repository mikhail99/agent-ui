# Architecture Overview

## Design Principles

### 1. Agent-Centric Design
All components are designed around the concept of autonomous agents communicating and collaborating. The core types (`Agent`, `Message`, `Task`) serve as the foundation for all functionality.

### 2. Type Safety with Runtime Validation
- **TypeScript** for compile-time type safety
- **Zod** for runtime validation of data from external sources
- Discriminated unions for message types ensure exhaustive pattern matching

### 3. State Management Strategy

#### Server State (TanStack Query)
- Agent data
- Messages
- Tasks
- Automatic caching and refetching
- Optimistic updates for better UX

#### UI State (Zustand)
- Selected agents
- Expanded/collapsed states
- Filter preferences
- Search queries
- Minimal, ephemeral state only

#### Real-Time State (WebSocket)
- Live message streaming
- Agent status updates
- Task assignments
- Batched updates to prevent render thrashing

### 4. Performance Optimizations

#### Virtualization
- `react-window` for message lists and large agent grids
- Only renders visible items
- Handles 10,000+ items smoothly

#### Message Batching
- WebSocket messages batched every 50ms
- Prevents render thrashing from rapid updates
- Configurable batch interval

#### Selective Subscriptions
- Components only subscribe to needed data
- Granular query keys prevent unnecessary refetches
- Selective WebSocket message filtering

#### Backpressure Handling
- Maximum buffer size for incoming messages
- Drops old messages when buffer is full
- Prevents memory leaks from overwhelming message streams

### 5. Accessibility First

#### Keyboard Navigation
- All interactive elements are keyboard accessible
- Roving tabindex for lists
- Proper focus management

#### Screen Readers
- Semantic HTML elements
- ARIA labels and roles
- Live regions for dynamic content with rate limiting

#### Visual Accessibility
- WCAG 2.1 AA contrast ratios
- Support for high contrast mode
- No reliance on color alone for information

## Component Architecture

### Provider Hierarchy

```
ThemeProvider
  └── AgentProvider (QueryClientProvider + Context)
      └── WebSocketProvider (optional)
          └── Application Components
```

### Component Structure

Each component follows this pattern:

```
ComponentName/
├── ComponentName.tsx      # Main component logic
├── ComponentName.css      # Component styles
├── ComponentName.test.tsx # Unit tests
├── ComponentName.stories.tsx # Storybook stories
└── index.ts               # Barrel export
```

### Component Types

1. **Presentation Components**
   - AgentCard, TaskCard
   - Pure UI, no direct data fetching
   - Highly reusable

2. **Container Components**
   - MessageStream, TaskBoard
   - Handle data fetching and state
   - Compose presentation components

3. **Provider Components**
   - AgentProvider, WebSocketProvider, ThemeProvider
   - Manage global state and context
   - Handle side effects

## Data Flow

### 1. Initial Load
```
Component → useQuery → API → Parse with Zod → Update Cache → Render
```

### 2. Real-Time Update
```
WebSocket → Parse → Batch → Flush → Update Cache → Selective Re-render
```

### 3. User Action
```
User Input → useMutation → Optimistic Update → API → Confirm/Rollback
```

## WebSocket Protocol

### Message Format
All WebSocket messages follow this structure:

```typescript
{
  id: string;           // Unique message ID
  from: string;         // Sender agent ID
  to?: string;          // Recipient (optional for broadcasts)
  type: 'task' | 'response' | 'broadcast' | 'system';
  payload: any;         // Type-specific payload
  timestamp: number;    // Epoch timestamp
}
```

### Connection Lifecycle
1. **Connect** - Establish WebSocket connection
2. **Heartbeat** - Send ping every 30s
3. **Subscribe** - Components register message handlers
4. **Batch** - Buffer messages for 50ms
5. **Flush** - Process batched messages
6. **Reconnect** - Exponential backoff on disconnect

## Theme System

### CSS Variables Architecture
- Single source of truth in `tokens.ts`
- Generated CSS variables for runtime theming
- Support for light/dark modes
- SSR-safe initialization

### Theme Structure
```typescript
{
  colors: {
    status: { idle, active, busy, error, offline }
    roles: { orchestrator, worker, monitor }
    background: { primary, secondary, elevated }
    text: { primary, secondary, muted }
    border: { ... }
  },
  spacing: { xs, sm, md, lg, xl, 2xl },
  borderRadius: { sm, md, lg, full },
  fontSize: { xs, sm, md, lg, xl, 2xl },
  ...
}
```

## Plugin System

### Plugin Architecture
Plugins extend functionality without modifying core code:

```typescript
interface AgentUIPlugin {
  id: string;
  capabilities: {
    renderAgent?: boolean;
    interceptMessages?: boolean;
    addMetrics?: boolean;
  };
  setup?(ctx: PluginContext): void;
  renderAgent?(agent: Agent): ReactNode;
  onMessage?(msg: Message): void;
  teardown?(): void;
}
```

### Plugin Context
Plugins receive a context object with:
- QueryClient for data access
- Zustand store for UI state
- Event emitter for cross-plugin communication

### Plugin Safety
- Typed API prevents runtime errors
- Sandboxing (future: Web Workers)
- Capability-based permissions

## Testing Strategy

### Unit Tests (Vitest)
- Component behavior
- Type validation
- Utility functions
- Hook logic

### Integration Tests
- Provider interactions
- Data flow
- WebSocket handling

### Visual Tests (Storybook)
- Component variants
- Theme variations
- Interactive states

### Accessibility Tests
- `@axe-core/react` in Storybook
- Keyboard navigation
- Screen reader compatibility

## Build System

### Monorepo (Turborepo)
- Parallel builds
- Incremental computation
- Remote caching support

### Bundle (tsup)
- ESM + CJS outputs
- Type declarations
- Source maps
- Tree-shaking friendly

### Distribution
```json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.esm.js",
      "require": "./dist/index.cjs"
    },
    "./styles.css": "./dist/styles.css"
  },
  "sideEffects": false
}
```

## Security Considerations

### Input Validation
- All external data validated with Zod
- XSS prevention through React's auto-escaping
- No `dangerouslySetInnerHTML` usage

### WebSocket Security
- Token-based authentication (implementation-specific)
- Message origin validation
- Rate limiting on incoming messages

### Plugin Security
- Namespace isolation
- Capability-based permissions
- Future: Worker-based sandboxing

## Performance Benchmarks

Target performance metrics:
- Initial render: < 100ms
- Message rendering (100 items): < 16ms (60fps)
- Agent card interaction: < 50ms
- Theme toggle: < 100ms
- WebSocket message latency: < 50ms

## Future Enhancements

1. **Time-Travel Debugging**
   - Record all state changes
   - Replay actions
   - Debug complex interactions

2. **Advanced Visualizations**
   - Agent network graphs (D3/Force-directed)
   - Timeline views
   - Metrics dashboards

3. **Offline Support**
   - IndexedDB caching
   - Queue mutations
   - Sync on reconnect

4. **Worker-Based Plugins**
   - Sandbox plugins in Web Workers
   - Comlink for communication
   - Enhanced security

5. **React Server Components**
   - SSR support
   - Streaming HTML
   - Progressive enhancement

