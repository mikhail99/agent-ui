import React from 'react';
import { clsx } from 'clsx';
import type { Agent } from '../../types/agent';
import { isAgentOnline } from '../../types/agent';
import './AgentCard.css';

export interface AgentCardProps {
  agent: Agent;
  onSelect?: (agent: Agent) => void;
  actions?: React.ReactNode;
  variant?: 'compact' | 'detailed' | 'minimal';
  className?: string;
}

export const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  onSelect,
  actions,
  variant = 'detailed',
  className,
}) => {
  const isOnline = isAgentOnline(agent);
  const lastSeenText = new Date(agent.lastSeen).toLocaleString();

  const handleClick = () => {
    onSelect?.(agent);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(agent);
    }
  };

  return (
    <div
      className={clsx(
        'agent-card',
        `agent-card--${variant}`,
        `agent-card--status-${agent.status}`,
        onSelect && 'agent-card--clickable',
        className
      )}
      onClick={onSelect ? handleClick : undefined}
      onKeyDown={onSelect ? handleKeyDown : undefined}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      aria-label={`Agent ${agent.name}, status: ${agent.status}`}
    >
      <div className="agent-card__header">
        <div className="agent-card__status-indicator">
          <span
            className={clsx(
              'agent-card__status-dot',
              agent.status === 'active' && 'agent-card__status-dot--pulse'
            )}
            aria-label={`Status: ${agent.status}`}
          />
        </div>

        <div className="agent-card__info">
          <h3 className="agent-card__name">{agent.name}</h3>
          <span className="agent-card__role" data-role={agent.role}>
            {agent.role}
          </span>
        </div>

        {actions && <div className="agent-card__actions">{actions}</div>}
      </div>

      {variant !== 'minimal' && (
        <>
          {agent.capabilities.length > 0 && (
            <div className="agent-card__capabilities">
              {agent.capabilities.map((cap) => (
                <span key={cap} className="agent-card__capability-tag">
                  {cap}
                </span>
              ))}
            </div>
          )}

          {variant === 'detailed' && (
            <div className="agent-card__footer">
              <span className="agent-card__last-seen">
                {isOnline ? 'Online' : `Last seen: ${lastSeenText}`}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

