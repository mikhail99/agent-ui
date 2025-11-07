import React, { useRef, useEffect, useState, useCallback } from 'react';
import { FixedSizeList as List } from 'react-window';
import { clsx } from 'clsx';
import type { Message } from '../../types/message';
import type { Agent } from '../../types/agent';
import './MessageStream.css';

export interface MessageStreamProps {
  messages: Message[];
  agents?: Agent[];
  onMessageSend?: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  filters?: {
    types?: Message['type'][];
    agents?: string[];
  };
  maxHeight?: number;
  itemSize?: number;
  renderMessage?: (message: Message) => React.ReactNode;
  className?: string;
}

const DefaultMessageRenderer: React.FC<{ message: Message; agents?: Agent[] }> = ({ message, agents }) => {
  const agent = agents?.find(a => a.id === message.from);
  const timestamp = new Date(message.timestamp).toLocaleTimeString();

  const getMessageTypeColor = (type: Message['type']): string => {
    switch (type) {
      case 'task': return 'var(--agent-role-orchestrator)';
      case 'response': return 'var(--agent-role-worker)';
      case 'broadcast': return 'var(--agent-role-monitor)';
      case 'system': return 'var(--agent-text-muted)';
      default: return 'var(--agent-text-secondary)';
    }
  };

  return (
    <div className="message-item">
      <div className="message-item__header">
        <div className="message-item__avatar">
          {agent?.name.charAt(0).toUpperCase() || '?'}
        </div>
        <div className="message-item__meta">
          <span className="message-item__sender">{agent?.name || message.from}</span>
          <span 
            className="message-item__type-badge"
            style={{ backgroundColor: getMessageTypeColor(message.type) }}
          >
            {message.type}
          </span>
        </div>
        <span className="message-item__timestamp">{timestamp}</span>
      </div>
      <div className="message-item__content">
        {typeof message.payload === 'object' ? (
          <pre className="message-item__payload">
            {JSON.stringify(message.payload, null, 2)}
          </pre>
        ) : (
          <p>{String(message.payload)}</p>
        )}
      </div>
    </div>
  );
};

export const MessageStream: React.FC<MessageStreamProps> = ({
  messages,
  agents,
  onMessageSend,
  filters,
  maxHeight = 600,
  itemSize = 120,
  renderMessage,
  className,
}) => {
  const listRef = useRef<List>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [containerWidth, setContainerWidth] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter messages
  const filteredMessages = messages.filter(msg => {
    if (filters?.types && !filters.types.includes(msg.type)) {
      return false;
    }
    if (filters?.agents && !filters.agents.includes(msg.from)) {
      return false;
    }
    return true;
  });

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (autoScroll && listRef.current && filteredMessages.length > 0) {
      listRef.current.scrollToItem(filteredMessages.length - 1, 'end');
    }
  }, [filteredMessages.length, autoScroll]);

  // Handle scroll events to detect if user scrolled up
  const handleScroll = useCallback(({ scrollOffset, scrollUpdateWasRequested }: any) => {
    if (!scrollUpdateWasRequested) {
      const list = listRef.current;
      if (list) {
        const maxScroll = filteredMessages.length * itemSize - maxHeight;
        const isAtBottom = scrollOffset >= maxScroll - 50; // 50px threshold
        setAutoScroll(isAtBottom);
      }
    }
  }, [filteredMessages.length, itemSize, maxHeight]);

  // Handle container resize
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const message = filteredMessages[index];
    return (
      <div style={style}>
        {renderMessage ? (
          renderMessage(message)
        ) : (
          <DefaultMessageRenderer message={message} agents={agents} />
        )}
      </div>
    );
  };

  const scrollToBottom = () => {
    if (listRef.current && filteredMessages.length > 0) {
      listRef.current.scrollToItem(filteredMessages.length - 1, 'end');
      setAutoScroll(true);
    }
  };

  return (
    <div 
      ref={containerRef}
      className={clsx('message-stream', className)}
      role="log"
      aria-live="polite"
      aria-label="Message stream"
    >
      {filteredMessages.length === 0 ? (
        <div className="message-stream__empty">
          <p>No messages yet</p>
        </div>
      ) : (
        <>
          <List
            ref={listRef}
            height={maxHeight}
            itemCount={filteredMessages.length}
            itemSize={itemSize}
            width={containerWidth || '100%'}
            onScroll={handleScroll}
            className="message-stream__list agent-ui-scrollbar"
          >
            {Row}
          </List>

          {!autoScroll && (
            <button
              className="message-stream__scroll-button"
              onClick={scrollToBottom}
              aria-label="Jump to latest message"
            >
              ↓ Jump to latest
            </button>
          )}
        </>
      )}

      {onMessageSend && (
        <div className="message-stream__footer">
          <span className="message-stream__count">
            {filteredMessages.length} message{filteredMessages.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}
    </div>
  );
};

