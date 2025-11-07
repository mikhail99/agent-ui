import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { WorkflowState, PaperInput, WorkflowConfig, ProcessingResult } from '../types/workflow';
import { WorkflowStateSchema } from '../types/workflow';

export interface UseWorkflowOptions {
  apiEndpoint?: string;
  onComplete?: (result: ProcessingResult) => void;
  onError?: (error: Error) => void;
}

export const useWorkflow = ({
  apiEndpoint = '/api/workflow',
  onComplete,
  onError,
}: UseWorkflowOptions = {}) => {
  const queryClient = useQueryClient();
  const [currentWorkflowId, setCurrentWorkflowId] = useState<string | null>(null);

  // Query for current workflow state
  const workflowQuery = useQuery({
    queryKey: ['workflow', currentWorkflowId],
    queryFn: async (): Promise<WorkflowState | null> => {
      if (!currentWorkflowId) return null;

      const response = await fetch(`${apiEndpoint}/${currentWorkflowId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch workflow: ${response.statusText}`);
      }

      const data = await response.json();
      return parseWorkflowState(data);
    },
    enabled: !!currentWorkflowId,
    refetchInterval: (query) => {
      // Stop polling when workflow is complete or errored
      const data = query.state.data;
      if (!data) return false;
      if (data.status === 'completed' || data.status === 'error') {
        return false;
      }
      return 2000; // Poll every 2 seconds while running
    },
  });

  // Mutation to start a new workflow
  const startWorkflow = useMutation({
    mutationFn: async ({
      input,
      config,
    }: {
      input: PaperInput;
      config: WorkflowConfig;
    }) => {
      const response = await fetch(`${apiEndpoint}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, config }),
      });

      if (!response.ok) {
        throw new Error(`Failed to start workflow: ${response.statusText}`);
      }

      return response.json() as Promise<{ workflowId: string }>;
    },
    onSuccess: (data) => {
      setCurrentWorkflowId(data.workflowId);
      queryClient.invalidateQueries({ queryKey: ['workflow', data.workflowId] });
    },
    onError: (error) => {
      onError?.(error as Error);
    },
  });

  // Mutation to cancel a workflow
  const cancelWorkflow = useMutation({
    mutationFn: async (workflowId: string) => {
      const response = await fetch(`${apiEndpoint}/${workflowId}/cancel`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`Failed to cancel workflow: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: () => {
      if (currentWorkflowId) {
        queryClient.invalidateQueries({ queryKey: ['workflow', currentWorkflowId] });
      }
    },
  });

  // Query for workflow result
  const resultQuery = useQuery({
    queryKey: ['workflow-result', currentWorkflowId],
    queryFn: async (): Promise<ProcessingResult | null> => {
      if (!currentWorkflowId) return null;

      const response = await fetch(`${apiEndpoint}/${currentWorkflowId}/result`);
      if (!response.ok) {
        throw new Error(`Failed to fetch result: ${response.statusText}`);
      }

      return response.json() as Promise<ProcessingResult>;
    },
    enabled: workflowQuery.data?.status === 'completed' || workflowQuery.data?.status === 'error',
  });

  // Handle completion callback
  useEffect(() => {
    if (resultQuery.data && onComplete) {
      onComplete(resultQuery.data);
    }
  }, [resultQuery.data, onComplete]);

  return {
    workflow: workflowQuery.data,
    result: resultQuery.data,
    isLoading: workflowQuery.isLoading || resultQuery.isLoading,
    isProcessing: workflowQuery.data?.status === 'running',
    startWorkflow: startWorkflow.mutate,
    cancelWorkflow: cancelWorkflow.mutate,
    isStarting: startWorkflow.isPending,
    isCancelling: cancelWorkflow.isPending,
    error: workflowQuery.error || resultQuery.error,
  };
};

// Helper to parse workflow state with validation
function parseWorkflowState(data: unknown): WorkflowState {
  return WorkflowStateSchema.parse(data);
}

