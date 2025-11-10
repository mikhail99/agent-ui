# @agent-ui/deepworkflow-ui

DeepWorkflow UI components for orchestrating multi-stage research workflows using the Agent UI library.

## Features

- 🚀 **Workflow Pipeline** - Visual pipeline showing processing stages
- 📥 **Multi-Input Support** - File upload, URL, and chat input modes
- 📊 **Progress Tracking** - Real-time progress indicators with metrics
- ⚙️ **Control Panel** - Configurable processing options
- 📄 **Results Display** - Comprehensive output visualization
- 🎨 **Modern Design** - Beautiful, responsive UI with dark/light themes

## Installation

```bash
npm install @agent-ui/deepworkflow-ui @agent-ui/core
```

## Quick Start

```tsx
import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@agent-ui/core';
import {
  PaperInput,
  WorkflowPipeline,
  ProgressIndicator,
  useWorkflow,
  WORKFLOW_STAGES,
  type WorkflowConfig,
} from '@agent-ui/deepworkflow-ui';
import '@agent-ui/core/styles.css';

const queryClient = new QueryClient();

function App() {
  const [config, setConfig] = useState<WorkflowConfig>({
    enableIndexing: true,
    enableReferences: true,
    timeout: 300000,
  });

  const { workflow, result, startWorkflow } = useWorkflow();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <PaperInput onSubmit={(input) => startWorkflow({ input, config })} />
        
        {workflow && (
          <>
            <ProgressIndicator workflow={workflow} />
            <WorkflowPipeline
              stages={WORKFLOW_STAGES}
              currentStage={workflow.stage}
              completedStages={[]}
            />
          </>
        )}
      </ThemeProvider>
    </QueryClientProvider>
  );
}
```

## Components

### PaperInput

Input component supporting file upload, URL, and chat modes.

```tsx
<PaperInput
  onSubmit={(input) => console.log(input)}
  disabled={false}
/>
```

### WorkflowPipeline

Visual pipeline showing workflow stages.

```tsx
<WorkflowPipeline
  stages={WORKFLOW_STAGES}
  currentStage="analyze"
  completedStages={['initialize']}
  errorStage={undefined}
/>
```

### ProgressIndicator

Real-time progress tracking with metrics.

```tsx
<ProgressIndicator
  workflow={workflowState}
  showMetrics={true}
/>
```

### ControlPanel

Sidebar control panel for settings.

```tsx
<ControlPanel
  config={config}
  onConfigChange={(newConfig) => setConfig({ ...config, ...newConfig })}
  disabled={false}
/>
```

### ResultsDisplay

Display processing results.

```tsx
<ResultsDisplay
  result={processingResult}
  onDownload={() => console.log('Download')}
/>
```

## Hooks

### useWorkflow

Main hook for workflow management.

```tsx
const {
  workflow,        // Current workflow state
  result,          // Processing result
  isProcessing,    // Is currently processing
  startWorkflow,   // Start new workflow
  cancelWorkflow,  // Cancel workflow
  isStarting,      // Is starting workflow
  error,           // Error if any
} = useWorkflow({
  apiEndpoint: '/api/workflow',
  onComplete: (result) => console.log('Complete', result),
  onError: (error) => console.error('Error', error),
});
```

## Types

### WorkflowState

```typescript
interface WorkflowState {
  id: string;
  stage: WorkflowStage;
  progress: number;
  status: 'pending' | 'running' | 'completed' | 'error';
  input: PaperInput;
  config: WorkflowConfig;
  startTime: number;
  endTime?: number;
  error?: string;
}
```

### PaperInput

```typescript
interface PaperInput {
  type: 'file' | 'url' | 'chat';
  source: string;
  metadata?: Record<string, unknown>;
}
```

### WorkflowConfig

```typescript
interface WorkflowConfig {
  enableIndexing: boolean;
  enableReferences: boolean;
  timeout: number;
}
```

### ProcessingResult

```typescript
interface ProcessingResult {
  status: 'success' | 'error';
  analysisResult?: string;
  downloadResult?: string;
  repoResult?: string;
  error?: string;
  traceback?: string;
  generatedFiles?: string[];
  outputDirectory?: string;
}
```

## Workflow Stages

Two predefined stage sets are available:

### WORKFLOW_STAGES

Full pipeline for paper processing:
1. Initialize
2. Analyze
3. Download
4. Plan
5. References
6. Repos
7. Index
8. Implement

### CHAT_WORKFLOW_STAGES

Simplified pipeline for chat input:
1. Initialize
2. Planning
3. Setup
4. Save Plan
5. Implement

## Example Application

See `examples/deepcode-dashboard` for a complete implementation.

## API Backend

The components expect a backend API with the following endpoints:

- `POST /api/workflow/start` - Start workflow
- `GET /api/workflow/:id` - Get workflow state
- `GET /api/workflow/:id/result` - Get workflow result
- `POST /api/workflow/:id/cancel` - Cancel workflow

A mock server is provided in `examples/deepcode-dashboard/server.js`.

## License

MIT

