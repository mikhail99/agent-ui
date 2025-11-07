import { z } from 'zod';

/**
 * Task payload schema
 */
export const TaskPayloadSchema = z.object({
  taskId: z.string(),
  data: z.unknown().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
});
export type TaskPayload = z.infer<typeof TaskPayloadSchema>;

/**
 * Response payload schema
 */
export const ResponsePayloadSchema = z.object({
  inReplyTo: z.string(),
  result: z.unknown().optional(),
  error: z.string().optional(),
});
export type ResponsePayload = z.infer<typeof ResponsePayloadSchema>;

/**
 * Discriminated union for message types
 */
export const TaskMessageSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string().optional(),
  type: z.literal('task'),
  payload: TaskPayloadSchema,
  timestamp: z.number(),
});

export const ResponseMessageSchema = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string().optional(),
  type: z.literal('response'),
  payload: ResponsePayloadSchema,
  timestamp: z.number(),
});

export const BroadcastMessageSchema = z.object({
  id: z.string(),
  from: z.string(),
  type: z.literal('broadcast'),
  payload: z.unknown(),
  timestamp: z.number(),
});

export const SystemMessageSchema = z.object({
  id: z.string(),
  from: z.string(),
  type: z.literal('system'),
  payload: z.unknown(),
  timestamp: z.number(),
});

export const MessageSchema = z.discriminatedUnion('type', [
  TaskMessageSchema,
  ResponseMessageSchema,
  BroadcastMessageSchema,
  SystemMessageSchema,
]);

export type Message = z.infer<typeof MessageSchema>;

/**
 * Utility functions
 */
export const parseMessage = (data: unknown): Message => {
  return MessageSchema.parse(data);
};

export const createTaskMessage = (
  from: string,
  to: string,
  payload: TaskPayload
): Message => ({
  id: crypto.randomUUID(),
  from,
  to,
  type: 'task',
  payload,
  timestamp: Date.now(),
});

export const createResponseMessage = (
  from: string,
  to: string,
  payload: ResponsePayload
): Message => ({
  id: crypto.randomUUID(),
  from,
  to,
  type: 'response',
  payload,
  timestamp: Date.now(),
});

