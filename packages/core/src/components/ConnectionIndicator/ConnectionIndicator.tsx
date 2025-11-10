import React from 'react';
import { useWebSocketStats } from '../../providers/WebSocketProvider';
import './ConnectionIndicator.css';

export interface ConnectionIndicatorProps {
  variant?: 'minimal' | 'detailed';
  className?: string;
  showMetrics?: boolean;
}

export const ConnectionIndicator: React.FC<ConnectionIndicatorProps> = ({
  variant = 'minimal',
  className = '',
  showMetrics = false,
}) => {
  const stats = useWebSocketStats();

  const getStatusColor = () => {
    if (!stats.isConnected) return 'var(--agent-status-error)';
    if (stats.reconnectAttempts > 0) return 'var(--agent-status-busy)';
    return 'var(--agent-status-active)';
  };

  const getStatusText = () => {
    if (!stats.isConnected) {
      if (stats.reconnectAttempts > 0) {
        return `Reconnecting (attempt ${stats.reconnectAttempts})`;
      }
      return 'Disconnected';
    }
    return 'Connected';
  };

  const formatLatency = (ms: number) => {
    return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;
  };

  if (variant === 'minimal') {
    return (
      <div className={`connection-indicator connection-indicator--minimal ${className}`}>
        <div
          className="connection-indicator__dot"
          style={{ backgroundColor: getStatusColor() }}
          title={getStatusText()}
          role="status"
          aria-label={getStatusText()}
        />
      </div>
    );
  }

  return (
    <div className={`connection-indicator connection-indicator--detailed ${className}`}>
      <div className="connection-indicator__status">
        <div
          className="connection-indicator__dot"
          style={{ backgroundColor: getStatusColor() }}
          aria-hidden="true"
        />
        <span className="connection-indicator__text">{getStatusText()}</span>
      </div>

      {showMetrics && stats.isConnected && (
        <div className="connection-indicator__metrics">
          <div className="connection-indicator__metric">
            <span className="connection-indicator__metric-label">Latency:</span>
            <span className="connection-indicator__metric-value">
              {formatLatency(stats.averageLatency)}
            </span>
          </div>
          <div className="connection-indicator__metric">
            <span className="connection-indicator__metric-label">Messages:</span>
            <span className="connection-indicator__metric-value">
              ↓{stats.messagesReceived} ↑{stats.messagesSent}
            </span>
          </div>
          {stats.messagesDropped > 0 && (
            <div className="connection-indicator__metric connection-indicator__metric--warning">
              <span className="connection-indicator__metric-label">Dropped:</span>
              <span className="connection-indicator__metric-value">
                {stats.messagesDropped}
              </span>
            </div>
          )}
          {stats.bufferUsage > 0 && (
            <div className="connection-indicator__metric">
              <span className="connection-indicator__metric-label">Buffer:</span>
              <span className="connection-indicator__metric-value">
                {stats.bufferUsage}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

