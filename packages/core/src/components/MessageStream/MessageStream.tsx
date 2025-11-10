import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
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
  enableSearch?: boolean;
  enableKeyboardShortcuts?: boolean;
}

const DefaultMessageRenderer: React.FC<{ message: Message; agents?: Agent[] }> = ({ message, agents }) => {
  const agent = agents?.find(a => a.id === message.from);
  const timestamp = new Date(message.timestamp).toLocaleTimeString();
  const [isExpanded, setIsExpanded] = useState(false);

  const getMessageTypeColor = (type: Message['type']): string => {
    switch (type) {
      case 'task': return 'var(--agent-role-orchestrator)';
      case 'response': return 'var(--agent-role-worker)';
      case 'broadcast': return 'var(--agent-role-monitor)';
      case 'system': return 'var(--agent-text-muted)';
      default: return 'var(--agent-text-secondary)';
    }
  };

  const payloadString = useMemo(() => {
    if (typeof message.payload === 'object') {
      return JSON.stringify(message.payload, null, 2);
    }
    return String(message.payload);
  }, [message.payload]);

  const isLargePayload = payloadString.length > 300;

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
          <div className="message-item__payload-container">
            <pre className={clsx('message-item__payload', {
              'message-item__payload--collapsed': isLargePayload && !isExpanded
            })}>
              {isLargePayload && !isExpanded 
                ? payloadString.slice(0, 300) + '...'
                : payloadString
              }
            </pre>
            {isLargePayload && (
              <button
                className="message-item__expand-button"
                onClick={() => setIsExpanded(!isExpanded)}
                aria-expanded={isExpanded}
              >
                {isExpanded ? 'Show less' : 'Show more'}
              </button>
            )}
            <button
              className="message-item__copy-button"
              onClick={() => navigator.clipboard.writeText(payloadString)}
              title="Copy to clipboard"
              aria-label="Copy payload to clipboard"
            >
              📋
            </button>
          </div>
        ) : (
          <p>{payloadString}</p>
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
  enableSearch = true,
  enableKeyboardShortcuts = true,
}) => {
  const listRef = useRef<List>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [containerWidth, setContainerWidth] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newMessageCount, setNewMessageCount] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const prevMessageCountRef = useRef(messages.length);

  // Memoized filtered messages
  const filteredMessages = useMemo(() => {
    return messages.filter(msg => {
      if (filters?.types && !filters.types.includes(msg.type)) {
        return false;
      }
      if (filters?.agents && !filters.agents.includes(msg.from)) {
        return false;
      }
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const payloadStr = typeof msg.payload === 'object' 
          ? JSON.stringify(msg.payload).toLowerCase()
          : String(msg.payload).toLowerCase();
        const agent = agents?.find(a => a.id === msg.from);
        const agentName = agent?.name.toLowerCase() || '';
        
        if (!payloadStr.includes(query) && 
            !msg.type.toLowerCase().includes(query) &&
            !msg.from.toLowerCase().includes(query) &&
            !agentName.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [messages, filters, searchQuery, agents]);

  // Track new messages for screen reader announcements
  useEffect(() => {
    const newCount = messages.length - prevMessageCountRef.current;
    if (newCount > 0) {
      setNewMessageCount(newCount);
      // Clear announcement after 3 seconds
      const timeout = setTimeout(() => setNewMessageCount(0), 3000);
      prevMessageCountRef.current = messages.length;
      return () => clearTimeout(timeout);
    }
  }, [messages.length]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (autoScroll && listRef.current && filteredMessages.length > 0) {
      listRef.current.scrollToItem(filteredMessages.length - 1, 'end');
    }
  }, [filteredMessages.length, autoScroll]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!enableKeyboardShortcuts) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + F to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      // Escape to clear search
      if (e.key === 'Escape' && searchQuery) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
      // End key to jump to latest
      if (e.key === 'End') {
        scrollToBottom();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboardShortcuts, searchQuery]);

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
    >
      {/* Screen reader announcements for new messages */}
      <div 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
        className="message-stream__sr-only"
      >
        {newMessageCount > 0 && (
          `${newMessageCount} new message${newMessageCount > 1 ? 's' : ''} received`
        )}
      </div>

      {enableSearch && (
        <div className="message-stream__search">
          <input
            ref={searchInputRef}
            type="text"
            className="message-stream__search-input"
            placeholder="Search messages (Ctrl/Cmd+F)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search messages"
          />
          {searchQuery && (
            <button
              className="message-stream__search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {filteredMessages.length === 0 ? (
        <div className="message-stream__empty">
          <p>{searchQuery ? 'No messages match your search' : 'No messages yet'}</p>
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

