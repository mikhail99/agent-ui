# Visual Architecture Overview

## 🏗️ System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Your Application                         │
└─────────────────────────────────────────────────────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    │                         │
         ┌──────────▼────────┐     ┌─────────▼──────────┐
         │  ThemeProvider    │     │   AgentProvider     │
         │  - Light/Dark     │     │   - QueryClient     │
         │  - CSS Variables  │     │   - Plugin Registry │
         └──────────┬────────┘     └─────────┬───────────┘
                    │                        │
                    └───────────┬────────────┘
                                │
                    ┌───────────▼────────────┐
                    │  WebSocketProvider     │
                    │  - Reconnection        │
                    │  - Backpressure        │
                    │  - Message Batching    │
                    └───────────┬────────────┘
                                │
           ┌────────────────────┼────────────────────┐
           │                    │                    │
   ┌───────▼────────┐  ┌───────▼────────┐  ┌───────▼────────┐
   │  AgentCard     │  │ MessageStream  │  │   TaskBoard    │
   │  - Status      │  │ - Virtualized  │  │  - Kanban      │
   │  - Capabilities│  │ - Real-time    │  │  - Drag/Drop   │
   └────────────────┘  └────────────────┘  └────────────────┘
```

## 📊 Data Flow Diagram

```
┌──────────────┐
│  Component   │
└──────┬───────┘
       │
       │ calls
       ▼
┌──────────────┐     fetches      ┌─────────────┐
│   useAgents  │ ───────────────> │  API Server │
│   useMessages│                   └─────────────┘
└──────┬───────┘                          │
       │                                  │
       │ updates cache                    │
       ▼                                  │
┌──────────────┐                          │
│ TanStack     │ <────────────────────────┘
│ Query Cache  │      returns data
└──────┬───────┘
       │
       │ re-render
       ▼
┌──────────────┐
│  Component   │
└──────────────┘


WebSocket Flow:
┌──────────────┐     message      ┌─────────────┐
│  WS Server   │ ───────────────> │ WS Provider │
└──────────────┘                  └──────┬──────┘
                                         │
                                    batch 50ms
                                         │
                                         ▼
                                  ┌──────────────┐
                                  │   Buffer     │
                                  └──────┬───────┘
                                         │
                                    flush batch
                                         │
                                         ▼
                                  ┌──────────────┐
                                  │ Update Cache │
                                  └──────┬───────┘
                                         │
                                         ▼
                                  ┌──────────────┐
                                  │  Component   │
                                  │  Re-renders  │
                                  └──────────────┘
```

## 🎨 Component Hierarchy

```
App
├── ThemeProvider
│   └── AgentProvider (QueryClientProvider)
│       ├── WebSocketProvider (optional)
│       │   └── Dashboard
│       │       ├── Header
│       │       │   └── ThemeToggle
│       │       ├── AgentGrid
│       │       │   └── AgentCard (multiple)
│       │       │       ├── StatusIndicator
│       │       │       ├── CapabilityTags
│       │       │       └── Actions
│       │       ├── MessagePanel
│       │       │   └── MessageStream
│       │       │       └── VirtualList
│       │       │           └── MessageItem (multiple)
│       │       └── TaskPanel
│       │           └── TaskBoard
│       │               ├── KanbanColumn (multiple)
│       │               │   └── TaskCard (multiple)
│       │               ├── ListView
│       │               └── TimelineView
│       └── ModalsOrDialogs (as needed)
```

## 🔄 State Management Layers

```
┌─────────────────────────────────────────────────────────┐
│                     UI State (Zustand)                   │
│  - selectedAgentId                                       │
│  - expandedAgentIds                                      │
│  - filterStatus                                          │
│  - searchQuery                                           │
│  [Ephemeral, Local, Fast]                               │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│              Server State (TanStack Query)               │
│  - agents (cached, refetchable)                          │
│  - messages (cached, append-only)                        │
│  - tasks (cached, invalidatable)                         │
│  [Persistent, Synced, Optimistic Updates]               │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│            Real-Time Transport (WebSocket)               │
│  - Live message stream                                   │
│  - Agent status updates                                  │
│  - Task notifications                                    │
│  [Streaming, Batched, Reconnectable]                    │
└─────────────────────────────────────────────────────────┘
```

## 🎯 Component Variants

### AgentCard Variants

```
┌─────────────────┐  ┌────────────────────────────┐  ┌──────────────┐
│   MINIMAL       │  │        COMPACT             │  │   DETAILED   │
│                 │  │                            │  │              │
│ 🟢 Agent-01     │  │ 🟢 Agent-01                │  │ 🟢 Agent-01  │
│    worker       │  │    worker                  │  │    worker    │
│                 │  │    [process] [validate]    │  │              │
│                 │  │                            │  │ [process]    │
│                 │  │                            │  │ [validate]   │
│                 │  │                            │  │ [transform]  │
│                 │  │                            │  │              │
│                 │  │                            │  │ Online       │
└─────────────────┘  └────────────────────────────┘  └──────────────┘
```

### TaskBoard Layouts

```
KANBAN:
┌─────────┬─────────┬─────────┬─────────┬─────────┐
│ Pending │Assigned │Progress │Complete │ Failed  │
├─────────┼─────────┼─────────┼─────────┼─────────┤
│ Task 1  │ Task 3  │ Task 5  │ Task 7  │ Task 9  │
│ Task 2  │ Task 4  │ Task 6  │ Task 8  │         │
└─────────┴─────────┴─────────┴─────────┴─────────┘

LIST:
┌────────────────────────────────────────────┐
│ Task 1 - Pending    - High Priority       │
│ Task 2 - Assigned   - Medium Priority     │
│ Task 3 - Progress   - Low Priority        │
└────────────────────────────────────────────┘

TIMELINE:
│
● Task 1 (2 hours ago)
│
● Task 2 (1 hour ago)
│
● Task 3 (30 minutes ago)
│
```

## 🔌 Plugin Architecture

```
┌──────────────────────────────────────────────────┐
│              Core Application                     │
└───────────────────┬──────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
┌───────▼──────┐      ┌─────────▼────────┐
│ Plugin API   │      │ Plugin Registry   │
│ - setup()    │      │ - register()      │
│ - teardown() │      │ - unregister()    │
│ - onMessage()│      │ - get()           │
│ - render()   │      │ - getAll()        │
└───────┬──────┘      └─────────┬─────────┘
        │                       │
        └───────────┬───────────┘
                    │
    ┌───────────────┼───────────────┐
    │               │               │
┌───▼────┐   ┌──────▼──┐   ┌───────▼──────┐
│Metrics │   │ Custom  │   │   Analytics  │
│Plugin  │   │ Render  │   │   Plugin     │
└────────┘   └─────────┘   └──────────────┘
```

## 📦 Package Structure Visualization

```
agent-ui/
│
├── 📦 packages/
│   └── core/                    [Main Library]
│       ├── 🎨 components/       [UI Components]
│       │   ├── AgentCard/
│       │   ├── MessageStream/
│       │   └── TaskBoard/
│       ├── 🎣 hooks/            [React Hooks]
│       │   ├── useAgentState
│       │   ├── useMessages
│       │   └── useTasks
│       ├── 🔧 providers/        [Context Providers]
│       │   ├── AgentProvider
│       │   ├── WebSocketProvider
│       │   └── ThemeProvider
│       ├── 🎨 theme/            [Design System]
│       │   ├── tokens
│       │   └── ThemeProvider
│       ├── 📝 types/            [TypeScript Types]
│       │   ├── agent
│       │   ├── message
│       │   └── plugin
│       └── 🧪 test/             [Test Utilities]
│
├── 💡 examples/
│   └── simple-chat/             [Demo Application]
│       └── src/
│           ├── App.tsx
│           └── main.tsx
│
└── 📚 docs/
    ├── README.md
    ├── GETTING_STARTED.md
    ├── ARCHITECTURE.md
    └── ...
```

## 🎭 Theme System Visualization

```
Theme Tokens (tokens.ts)
         │
         │ generates
         ▼
   CSS Variables
         │
    ┌────┴────┐
    │         │
    ▼         ▼
  Light     Dark
  Mode      Mode
    │         │
    └────┬────┘
         │
         │ applied to
         ▼
  :root element
         │
         │ inherited by
         ▼
   Components
```

## 🔄 WebSocket Lifecycle

```
[Disconnected]
      │
      │ connect()
      ▼
[Connecting] ──timeout──> [Error] ──retry──┐
      │                      ▲              │
      │                      │              │
      │ onopen              │              │
      ▼                      │              │
[Connected] ───error────────┘              │
      │                                     │
      │ heartbeat (30s)                    │
      ├─> ping ──> pong                    │
      │                                     │
      │ onmessage                          │
      ├─> buffer ──> batch ──> flush       │
      │                                     │
      │ onclose                            │
      ▼                                     │
[Disconnected] <───────────────────────────┘
      │
      │ reconnect (exponential backoff)
      └──────────────────────────────────> [Connecting]
```

## 📊 Performance Optimization Points

```
Components
    │
    ├─> React.memo() ────────> Skip re-renders
    │
    ├─> useMemo() ──────────> Cache computations
    │
    └─> useCallback() ──────> Stable functions

Lists
    │
    └─> react-window ────────> Virtualization
                               (Only render visible)

WebSocket
    │
    ├─> Batching ────────────> Batch 50ms
    │                          (Reduce renders)
    │
    └─> Backpressure ────────> Drop old messages
                               (Memory control)

Queries
    │
    ├─> Selective keys ──────> Granular cache
    │
    ├─> staleTime ───────────> Reduce refetches
    │
    └─> Optimistic updates ──> Immediate feedback
```

## 🎯 User Interaction Flow

```
User Action
    │
    ▼
Click AgentCard
    │
    ├─> onSelect handler
    │       │
    │       ▼
    │   Update Zustand state
    │   (selectedAgentId)
    │       │
    │       ▼
    │   Component re-renders
    │   (shows selection)
    │
    └─> (optional) Fetch details
            │
            ▼
        useAgentState()
            │
            ▼
        TanStack Query
            │
            ▼
        Cache & Display
```

## 🧪 Testing Pyramid

```
                  ▲
                 ╱ ╲
                ╱   ╲
               ╱ E2E ╲         (Playwright - Future)
              ╱───────╲
             ╱         ╲
            ╱Integration╲      (React Testing Library)
           ╱─────────────╲
          ╱               ╲
         ╱  Unit Tests     ╲   (Vitest)
        ╱───────────────────╲
       ╱  Type Validation    ╲ (Zod + TypeScript)
      ╱───────────────────────╲
```

## 📱 Responsive Breakpoints

```
Mobile          Tablet              Desktop           Wide
(< 640px)       (640-1024px)        (1024-1440px)    (> 1440px)
│               │                   │                 │
├─ 1 column     ├─ 2 columns       ├─ 3 columns     ├─ 4 columns
├─ Stack        ├─ Grid            ├─ Grid          ├─ Grid
└─ Compact      └─ Mixed           └─ Detailed      └─ Detailed

AgentCard:      AgentCard:         AgentCard:        AgentCard:
minimal         compact            detailed          detailed

TaskBoard:      TaskBoard:         TaskBoard:        TaskBoard:
list            list/kanban        kanban            kanban
```

## 🔐 Security Layers

```
┌────────────────────────────────────────────┐
│         Input Validation (Zod)              │  ← Runtime validation
├────────────────────────────────────────────┤
│         Type Safety (TypeScript)            │  ← Compile-time safety
├────────────────────────────────────────────┤
│         XSS Prevention (React)              │  ← Auto-escaping
├────────────────────────────────────────────┤
│         WebSocket Auth (Token)              │  ← Authentication
├────────────────────────────────────────────┤
│         Plugin Permissions                  │  ← Capability-based
└────────────────────────────────────────────┘
```

---

These diagrams provide a visual understanding of how Agent UI is structured and how data flows through the system. For detailed explanations, refer to the [ARCHITECTURE.md](./ARCHITECTURE.md) document.

