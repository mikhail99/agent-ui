import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { TaskPayload } from '../types/message';
import { createTaskMessage } from '../types/message';
import { useSendMessage } from './useMessages';

export interface Task {
  id: string;
  agentId?: string;
  status: 'pending' | 'assigned' | 'in-progress' | 'completed' | 'failed';
  payload: TaskPayload;
  createdAt: number;
  updatedAt: number;
}

export interface UseTasksOptions {
  agentId?: string;
  status?: Task['status'];
  apiEndpoint?: string;
}

/**
 * Hook for managing tasks
 */
export const useTasks = ({
  agentId,
  status,
  apiEndpoint = '/api/tasks',
}: UseTasksOptions = {}) => {
  const queryKey = ['tasks', agentId, status];

  const query = useQuery({
    queryKey,
    queryFn: async (): Promise<Task[]> => {
      const params = new URLSearchParams();
      if (agentId) params.append('agentId', agentId);
      if (status) params.append('status', status);

      const url = `${apiEndpoint}?${params.toString()}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch tasks: ${response.statusText}`);
      }
      
      return response.json();
    },
  });

  return query;
};

/**
 * Hook for assigning tasks to agents
 */
export const useAssignTask = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: sendMessage } = useSendMessage();

  return useMutation({
    mutationFn: async ({
      taskId,
      agentId,
      payload,
    }: {
      taskId: string;
      agentId: string;
      payload: TaskPayload;
    }) => {
      // Send task message via WebSocket
      const message = createTaskMessage('system', agentId, payload);
      await sendMessage(message);

      // Also update via API
      const response = await fetch(`/api/tasks/${taskId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId }),
      });

      if (!response.ok) {
        throw new Error(`Failed to assign task: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: (_, { agentId }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['tasks', agentId] });
    },
  });
};

/**
 * Hook for creating new tasks
 */
export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: TaskPayload) => {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Failed to create task: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

/**
 * Hook for updating task status
 */
export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      taskId,
      status,
    }: {
      taskId: string;
      status: Task['status'];
    }) => {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update task: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

/**
 * Hook for task board management with grouped views
 */
export const useTaskBoard = (agentIds?: string[]) => {
  const { data: allTasks = [] } = useTasks({});

  const tasksByAgent = agentIds
    ? agentIds.reduce((acc, agentId) => {
        acc[agentId] = allTasks.filter(task => task.agentId === agentId);
        return acc;
      }, {} as Record<string, Task[]>)
    : {};

  const tasksByStatus = allTasks.reduce((acc, task) => {
    if (!acc[task.status]) {
      acc[task.status] = [];
    }
    acc[task.status].push(task);
    return acc;
  }, {} as Record<Task['status'], Task[]>);

  const unassignedTasks = allTasks.filter(task => !task.agentId);

  return {
    allTasks,
    tasksByAgent,
    tasksByStatus,
    unassignedTasks,
  };
};

