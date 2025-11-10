/**
 * Example: Using Quick Win Features
 * 
 * This example demonstrates how to use all the newly implemented
 * quick win features in a real multi-agent dashboard.
 */

import React from 'react';
import {
  AgentProvider,
  ThemeProvider,
  WebSocketProvider,
  ConnectionIndicator,
  MessageStream,
  AgentCard,
  PluginErrorBoundary,
  useWebSocketStats,
  useMessages,
  useAgents,
} from '@agent-ui/core';
import type { AgentUIPlugin, PluginContext } from '@agent-ui/core';
import '@agent-ui/core/styles.css';

// Example plugin with error boundary
const metricsPlugin: AgentUIPlugin = {
  id: 'metrics-plugin',
  name: 'Metrics Display',
  version: '1.0.0',
  capabilities: {
    renderAgent: true,
    interceptMessages: true,
  },

  setup(ctx: PluginContext) {
    console.log('Metrics plugin initialized');
    
    // Subscribe to events with type safety
    ctx.on('message:received', (event) => {
      if (event.type === 'message:received') {
        console.log('Message received:', event.data);
      }
    });
  },

  renderAgent(agent, ctx: PluginContext) {
    // Wrapped in error boundary automatically by the registry
    return (
      <div style={{ marginTop: '8px', fontSize: '12px' }}>
        <strong>Custom Metrics:</strong>
        <div>Uptime: {Math.random().toFixed(2)}h</div>
        <div>CPU: {Math.random().toFixed(1)}%</div>
      </div>
    );
  },

  onMessage(msg, ctx: PluginContext) {
    // Emit custom events
    ctx.emit({
      type: 'custom',
      name: 'metrics-updated',
      data: { messageId: msg.id }
    });
  },

  teardown() {
    console.log('Metrics plugin cleaned up');
  }
};

// Connection status indicator component
function ConnectionStatus() {
  const stats = useWebSocketStats();

  return (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      {/* Minimal version */}
      <ConnectionIndicator variant="minimal" />
      
      {/* Detailed version */}
      <ConnectionIndicator variant="detailed" showMetrics={true} />
      
      {/* Custom warning based on stats */}
      {stats.messagesDropped > 10 && (
        <div style={{ 
          padding: '8px 12px', 
          background: '#ff000020', 
          borderRadius: '4px',
          fontSize: '14px'
        }}>
          ⚠️ High load: {stats.messagesDropped} messages dropped
        </div>
      )}
      
      {stats.averageLatency > 200 && (
        <div style={{ 
          padding: '8px 12px', 
          background: '#ffaa0020', 
          borderRadius: '4px',
          fontSize: '14px'
        }}>
          🐌 High latency: {Math.round(stats.averageLatency)}ms
        </div>
      )}
    </div>
  );
}

// Agent grid with plugin-rendered content
function AgentGrid() {
  const { data: agents = [] } = useAgents();

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '16px' 
    }}>
      {agents.map(agent => (
        <div key={agent.id}>
          <AgentCard agent={agent} variant="detailed" />
          
          {/* Plugin-rendered content with error boundary */}
          <PluginErrorBoundary 
            pluginId={metricsPlugin.id}
            onError={(error) => {
              console.error('Plugin render error:', error);
            }}
          >
            {metricsPlugin.renderAgent?.(agent, {} as PluginContext)}
          </PluginErrorBoundary>
        </div>
      ))}
    </div>
  );
}

// Enhanced message stream with all new features
function EnhancedMessageStream() {
  const { data: messages = [], messageCount } = useMessages({
    maxMessages: 1000,
  });
  
  const { data: agents = [] } = useAgents();

  return (
    <div>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '8px',
        padding: '8px'
      }}>
        <h3>Messages ({messageCount})</h3>
        <div style={{ fontSize: '12px', color: '#666' }}>
          💡 Tip: Press Ctrl/Cmd+F to search, End to jump to latest
        </div>
      </div>
      
      <MessageStream
        messages={messages}
        agents={agents}
        maxHeight={600}
        enableSearch={true}          // ✅ NEW: Search bar
        enableKeyboardShortcuts={true} // ✅ NEW: Keyboard shortcuts
        renderMessage={(message) => {
          // Custom renderer can still be used
          return null; // Use default
        }}
      />
    </div>
  );
}

// Main dashboard component
function Dashboard() {
  return (
    <div style={{ padding: '24px' }}>
      {/* Header with connection status */}
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        paddingBottom: '16px',
        borderBottom: '1px solid #ddd'
      }}>
        <h1>Multi-Agent Dashboard</h1>
        <ConnectionStatus />
      </header>

      {/* Two-column layout */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '400px 1fr',
        gap: '24px' 
      }}>
        {/* Left: Agent cards */}
        <aside>
          <h2>Active Agents</h2>
          <AgentGrid />
        </aside>

        {/* Right: Message stream */}
        <main>
          <EnhancedMessageStream />
        </main>
      </div>
    </div>
  );
}

// Root App with providers
export default function App() {
  return (
    <ThemeProvider defaultMode="light">
      <AgentProvider>
        <WebSocketProvider
          config={{
            url: 'ws://localhost:8080',
            reconnect: true,
            reconnectAttempts: 5,
            reconnectInterval: 1000,
            heartbeatInterval: 30000,
            batchInterval: 50,      // ✅ IMPROVED: Message batching
            maxBufferSize: 1000,    // ✅ IMPROVED: Backpressure control
            onConnect: () => console.log('Connected!'),
            onDisconnect: () => console.log('Disconnected'),
          }}
        >
          <Dashboard />
        </WebSocketProvider>
      </AgentProvider>
    </ThemeProvider>
  );
}

/**
 * Key Features Demonstrated:
 * 
 * 1. ✅ Stable query keys (useMessages internally)
 * 2. ✅ Message deduplication (useMessages internally)
 * 3. ✅ Fixed cache updates (useSendMessage internally)
 * 4. ✅ WebSocket stats (useWebSocketStats hook)
 * 5. ✅ ConnectionIndicator component (minimal & detailed)
 * 6. ✅ Memoized filtering (MessageStream internally)
 * 7. ✅ Search and collapsed JSON (enableSearch prop)
 * 8. ✅ Keyboard shortcuts (enableKeyboardShortcuts prop)
 * 9. ✅ Screen reader announcements (automatic in MessageStream)
 * 10. ✅ Type-safe plugin context (PluginContext type)
 * 11. ✅ Plugin error boundary (PluginErrorBoundary component)
 * 
 * All features are backward-compatible!
 */

