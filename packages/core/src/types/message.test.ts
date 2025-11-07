import { describe, it, expect } from 'vitest';
import {
  MessageSchema,
  parseMessage,
  createTaskMessage,
  createResponseMessage,
} from './message';

describe('Message Types', () => {
  it('validates task message', () => {
    const taskMessage = {
      id: 'msg-1',
      from: 'agent-1',
      to: 'agent-2',
      type: 'task',
      payload: {
        taskId: 'task-1',
        data: { test: true },
      },
      timestamp: Date.now(),
    };

    const result = MessageSchema.safeParse(taskMessage);
    expect(result.success).toBe(true);
  });

  it('validates response message', () => {
    const responseMessage = {
      id: 'msg-2',
      from: 'agent-2',
      to: 'agent-1',
      type: 'response',
      payload: {
        inReplyTo: 'task-1',
        result: { success: true },
      },
      timestamp: Date.now(),
    };

    const result = MessageSchema.safeParse(responseMessage);
    expect(result.success).toBe(true);
  });

  it('validates broadcast message', () => {
    const broadcastMessage = {
      id: 'msg-3',
      from: 'system',
      type: 'broadcast',
      payload: { message: 'test' },
      timestamp: Date.now(),
    };

    const result = MessageSchema.safeParse(broadcastMessage);
    expect(result.success).toBe(true);
  });

  it('rejects invalid message type', () => {
    const invalidMessage = {
      id: 'msg-4',
      from: 'agent-1',
      type: 'invalid',
      payload: {},
      timestamp: Date.now(),
    };

    const result = MessageSchema.safeParse(invalidMessage);
    expect(result.success).toBe(false);
  });

  it('creates task message with correct structure', () => {
    const message = createTaskMessage('agent-1', 'agent-2', {
      taskId: 'task-1',
      data: { test: true },
    });

    expect(message.type).toBe('task');
    expect(message.from).toBe('agent-1');
    expect(message.to).toBe('agent-2');
    expect(message.payload.taskId).toBe('task-1');
    expect(message.id).toBeDefined();
    expect(message.timestamp).toBeDefined();
  });

  it('creates response message with correct structure', () => {
    const message = createResponseMessage('agent-2', 'agent-1', {
      inReplyTo: 'task-1',
      result: { success: true },
    });

    expect(message.type).toBe('response');
    expect(message.from).toBe('agent-2');
    expect(message.to).toBe('agent-1');
    expect(message.payload.inReplyTo).toBe('task-1');
  });

  it('parses message correctly', () => {
    const data = {
      id: 'msg-1',
      from: 'agent-1',
      to: 'agent-2',
      type: 'task',
      payload: { taskId: 'task-1' },
      timestamp: Date.now(),
    };

    const message = parseMessage(data);
    expect(message.type).toBe('task');
  });
});

