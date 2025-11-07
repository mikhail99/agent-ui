/**
 * Mock Backend Server for DeepCode Dashboard
 * 
 * This server simulates the workflow processing API
 */

import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

// In-memory storage for workflows
const workflows = new Map();

// Simulate workflow stages
const STAGES = [
  { id: 'initialize', duration: 2000 },
  { id: 'analyze', duration: 3000 },
  { id: 'download', duration: 4000 },
  { id: 'plan', duration: 3000 },
  { id: 'references', duration: 5000 },
  { id: 'repos', duration: 4000 },
  { id: 'index', duration: 3000 },
  { id: 'implement', duration: 5000 },
];

const CHAT_STAGES = [
  { id: 'initialize', duration: 2000 },
  { id: 'analyze', duration: 3000 },
  { id: 'download', duration: 2000 },
  { id: 'plan', duration: 3000 },
  { id: 'implement', duration: 5000 },
];

// Generate a random ID
function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

// Simulate workflow processing
async function processWorkflow(workflowId) {
  const workflow = workflows.get(workflowId);
  if (!workflow) return;

  const stages = workflow.input.type === 'chat' ? CHAT_STAGES : STAGES;
  const totalStages = stages.length;

  for (let i = 0; i < stages.length; i++) {
    const stage = stages[i];
    
    // Update workflow state
    workflow.stage = stage.id;
    workflow.progress = Math.round(((i + 1) / totalStages) * 100);
    workflow.status = 'running';

    // Simulate stage processing
    await new Promise((resolve) => setTimeout(resolve, stage.duration));

    // Check if workflow was cancelled
    if (workflow.status === 'cancelled') {
      return;
    }
  }

  // Complete workflow
  workflow.status = 'completed';
  workflow.endTime = Date.now();
  workflow.progress = 100;

  // Generate mock result
  const result = {
    status: 'success',
    analysisResult: generateAnalysisResult(workflow.input),
    downloadResult: generateDownloadResult(workflow.input),
    repoResult: workflow.config.enableReferences ? generateRepoResult() : undefined,
    generatedFiles: generateFileList(workflow.input),
    outputDirectory: `/output/${workflowId}`,
  };

  workflow.result = result;
}

// Generate mock analysis result
function generateAnalysisResult(input) {
  return `Analysis Complete
──────────────────

Paper/Input: ${input.source}
Type: ${input.type}

Key Findings:
• Identified main algorithm and architecture
• Extracted implementation requirements
• Analyzed dependencies and prerequisites
• Mapped code structure

Complexity: Medium
Estimated Lines of Code: ~500
Technology Stack: Python, NumPy, TensorFlow

Implementation Approach:
1. Core algorithm implementation
2. Data preprocessing pipeline
3. Training loop with checkpointing
4. Evaluation metrics
5. Visualization utilities`;
}

// Generate mock download result
function generateDownloadResult(input) {
  if (input.type === 'url') {
    return `Downloaded: ${input.source}
Format: PDF
Pages: 12
Size: 2.3 MB
Status: ✓ Success`;
  } else if (input.type === 'file') {
    return `Processed: ${input.source}
Format: ${input.metadata?.type || 'application/pdf'}
Size: ${(input.metadata?.size / 1024 / 1024).toFixed(2)} MB
Status: ✓ Success`;
  } else {
    return `Chat Input Processed
Length: ${input.source.length} characters
Tokens: ~${Math.ceil(input.source.length / 4)}
Status: ✓ Success`;
  }
}

// Generate mock repo result
function generateRepoResult() {
  return `Repository Analysis
─────────────────────

Found 3 referenced repositories:
1. ✓ github.com/user/repo1 (Python, 1.2k stars)
2. ✓ github.com/user/repo2 (Python, 850 stars)
3. ✓ github.com/user/repo3 (Python, 420 stars)

Code Structure Analyzed:
• 42 Python files
• 15 configuration files
• 8 test files

Key Components Identified:
• Data loaders
• Model architectures
• Training utilities
• Evaluation scripts`;
}

// Generate mock file list
function generateFileList(input) {
  const baseFiles = [
    'main.py',
    'requirements.txt',
    'README.md',
    'config.yaml',
  ];

  if (input.type === 'chat') {
    return [
      ...baseFiles,
      'src/core.py',
      'src/utils.py',
      'tests/test_core.py',
    ];
  }

  return [
    ...baseFiles,
    'src/model.py',
    'src/dataset.py',
    'src/train.py',
    'src/evaluate.py',
    'src/visualize.py',
    'tests/test_model.py',
    'tests/test_dataset.py',
    'notebooks/demo.ipynb',
  ];
}

// API Endpoints

// Start a new workflow
app.post('/api/workflow/start', (req, res) => {
  const { input, config } = req.body;

  const workflowId = generateId();
  const workflow = {
    id: workflowId,
    stage: 'initialize',
    progress: 0,
    status: 'pending',
    input,
    config,
    startTime: Date.now(),
  };

  workflows.set(workflowId, workflow);

  // Start processing in background
  processWorkflow(workflowId).catch((error) => {
    console.error('Workflow error:', error);
    workflow.status = 'error';
    workflow.error = error.message;
    workflow.endTime = Date.now();
  });

  res.json({ workflowId });
});

// Get workflow state
app.get('/api/workflow/:id', (req, res) => {
  const workflow = workflows.get(req.params.id);
  
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  // Return workflow state without result
  const { result, ...state } = workflow;
  res.json(state);
});

// Get workflow result
app.get('/api/workflow/:id/result', (req, res) => {
  const workflow = workflows.get(req.params.id);
  
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  if (!workflow.result) {
    return res.status(404).json({ error: 'Result not available yet' });
  }

  res.json(workflow.result);
});

// Cancel workflow
app.post('/api/workflow/:id/cancel', (req, res) => {
  const workflow = workflows.get(req.params.id);
  
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  workflow.status = 'cancelled';
  workflow.endTime = Date.now();

  res.json({ message: 'Workflow cancelled' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Mock Backend Server running on http://localhost:${PORT}`);
  console.log(`   API endpoint: http://localhost:${PORT}/api/workflow`);
});

