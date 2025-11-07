import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AgentCard } from './AgentCard';
import type { Agent } from '../../types/agent';

const mockAgent: Agent = {
  id: 'agent-1',
  name: 'TestAgent',
  role: 'worker',
  status: 'active',
  capabilities: ['test', 'demo'],
  metadata: {},
  lastSeen: Date.now(),
};

describe('AgentCard', () => {
  it('renders agent information correctly', () => {
    render(<AgentCard agent={mockAgent} />);
    
    expect(screen.getByText('TestAgent')).toBeInTheDocument();
    expect(screen.getByText('worker')).toBeInTheDocument();
    expect(screen.getByText('test')).toBeInTheDocument();
    expect(screen.getByText('demo')).toBeInTheDocument();
  });

  it('displays correct status indicator', () => {
    const { container } = render(<AgentCard agent={mockAgent} />);
    
    const card = container.querySelector('.agent-card--status-active');
    expect(card).toBeInTheDocument();
    
    const statusDot = container.querySelector('.agent-card__status-dot');
    expect(statusDot).toBeInTheDocument();
  });

  it('calls onSelect when clicked', () => {
    const onSelect = vi.fn();
    render(<AgentCard agent={mockAgent} onSelect={onSelect} />);
    
    fireEvent.click(screen.getByText('TestAgent'));
    expect(onSelect).toHaveBeenCalledWith(mockAgent);
  });

  it('handles keyboard events', () => {
    const onSelect = vi.fn();
    const { container } = render(<AgentCard agent={mockAgent} onSelect={onSelect} />);
    
    const card = container.querySelector('.agent-card');
    fireEvent.keyDown(card!, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(mockAgent);
    
    fireEvent.keyDown(card!, { key: ' ' });
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it('renders minimal variant without capabilities', () => {
    render(<AgentCard agent={mockAgent} variant="minimal" />);
    
    expect(screen.getByText('TestAgent')).toBeInTheDocument();
    expect(screen.queryByText('test')).not.toBeInTheDocument();
  });

  it('renders compact variant', () => {
    const { container } = render(<AgentCard agent={mockAgent} variant="compact" />);
    
    const card = container.querySelector('.agent-card--compact');
    expect(card).toBeInTheDocument();
  });

  it('shows actions when provided', () => {
    const actions = <button>Action</button>;
    render(<AgentCard agent={mockAgent} actions={actions} />);
    
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('displays different status colors', () => {
    const statuses: Agent['status'][] = ['idle', 'active', 'busy', 'error', 'offline'];
    
    statuses.forEach(status => {
      const { container, unmount } = render(
        <AgentCard agent={{ ...mockAgent, status }} />
      );
      
      const card = container.querySelector(`.agent-card--status-${status}`);
      expect(card).toBeInTheDocument();
      
      unmount();
    });
  });

  it('has proper accessibility attributes', () => {
    const { container } = render(<AgentCard agent={mockAgent} onSelect={vi.fn()} />);
    
    const card = container.querySelector('.agent-card');
    expect(card).toHaveAttribute('role', 'button');
    expect(card).toHaveAttribute('tabIndex', '0');
    expect(card).toHaveAttribute('aria-label');
  });
});

