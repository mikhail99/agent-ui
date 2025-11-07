/**
 * Mock Backend Server for Denario Dashboard
 * 
 * This server simulates the Denario workflow processing API
 */

import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3004;

app.use(cors());
app.use(express.json());

// In-memory storage for workflows
const workflows = new Map();

// Simulate Denario workflow stages
const DENARIO_STAGES = [
  { id: 'initialize', duration: 2000 },
  { id: 'idea', duration: 4000 },
  { id: 'literature', duration: 5000 },
  { id: 'planning', duration: 4000 },
  { id: 'review', duration: 3000 },
  { id: 'writing', duration: 6000 },
  { id: 'user_review', duration: 0 }, // Waits for user input
];

// Generate a random ID
function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

// Simulate workflow processing
async function processWorkflow(workflowId) {
  const workflow = workflows.get(workflowId);
  if (!workflow) return;

  const totalStages = DENARIO_STAGES.length - 1; // Exclude user_review from progress

  for (let i = 0; i < DENARIO_STAGES.length; i++) {
    const stage = DENARIO_STAGES[i];
    
    // Update workflow state
    workflow.stage = stage.id;
    workflow.progress = Math.round((i / totalStages) * 100);
    workflow.status = 'running';

    // Check if workflow was cancelled
    if (workflow.status === 'cancelled') {
      return;
    }

    // If we reached user_review stage, wait for user input
    if (stage.id === 'user_review') {
      workflow.status = 'awaiting_user';
      workflow.progress = 100;
      return;
    }

    // Simulate stage processing
    await new Promise((resolve) => setTimeout(resolve, stage.duration));
  }

  // If we get here without user_review, mark as completed
  workflow.status = 'completed';
  workflow.endTime = Date.now();
  workflow.progress = 100;

  // Generate mock result
  const result = generateMockResult(workflow.input);
  workflow.result = result;
}

// Generate mock research proposal
function generateMockResult(input) {
  const topic = input.source;
  
  return {
    status: 'success',
    proposal: `# Research Proposal

## Title
${generateTitle(topic)}

## Abstract
This research proposal outlines a comprehensive study investigating ${topic.substring(0, 100)}... 

The proposed research aims to address critical gaps in current understanding and develop novel methodologies that advance the state of the art.

## 1. Introduction

### 1.1 Background
Recent advances in the field have highlighted the importance of this research area. This study builds upon foundational work while introducing innovative approaches.

### 1.2 Problem Statement
Despite significant progress, several key challenges remain unaddressed:
- Limited understanding of underlying mechanisms
- Lack of comprehensive frameworks
- Need for improved methodologies

### 1.3 Research Questions
1. How can we develop a robust framework for addressing these challenges?
2. What are the key factors influencing outcomes in this domain?
3. How can findings be generalized to broader contexts?

## 2. Literature Review

### 2.1 Current State of Research
Extensive literature review reveals significant work in related areas. Key studies include:
- Smith et al. (2023): Foundational framework development
- Johnson et al. (2024): Empirical validation studies
- Lee & Park (2024): Novel methodological approaches

### 2.2 Research Gap
While existing research provides valuable insights, gaps remain in:
- Integration of multiple theoretical perspectives
- Scalability of proposed solutions
- Real-world applicability

## 3. Methodology

### 3.1 Research Design
This study employs a mixed-methods approach combining:
- Quantitative analysis of empirical data
- Qualitative investigation of underlying processes
- Computational modeling and simulation

### 3.2 Data Collection
- Primary data: Original experiments and surveys (n=500)
- Secondary data: Existing datasets and published results
- Timeline: 12-18 months

### 3.3 Analysis Plan
- Statistical analysis using advanced techniques
- Machine learning models for pattern recognition
- Validation through cross-validation and replication

## 4. Expected Outcomes

### 4.1 Theoretical Contributions
- Novel framework integrating multiple perspectives
- Enhanced understanding of key mechanisms
- Testable predictions for future research

### 4.2 Practical Applications
- Actionable insights for practitioners
- Improved decision-making frameworks
- Tool development for broader implementation

## 5. Timeline

- Months 1-3: Literature review and methodology refinement
- Months 4-9: Data collection and preliminary analysis
- Months 10-15: In-depth analysis and model development
- Months 16-18: Validation, write-up, and dissemination

## 6. Budget

Estimated total: $150,000
- Personnel: $80,000
- Equipment and materials: $35,000
- Data collection: $20,000
- Travel and dissemination: $15,000

## 7. References

1. Smith, J., et al. (2023). "Foundational Framework Development." *Journal of Advanced Research*, 45(2), 123-145.
2. Johnson, A., et al. (2024). "Empirical Validation Studies." *Nature Methods*, 21(3), 234-250.
3. Lee, K., & Park, S. (2024). "Novel Methodological Approaches." *Science*, 378(6621), 890-895.

## 8. Conclusion

This research proposal presents a comprehensive plan for advancing knowledge in this critical area. The proposed methodology is rigorous, feasible, and poised to generate significant theoretical and practical contributions.`,
    ideaSummary: `Research idea focuses on ${topic.substring(0, 150)}... 

Key innovation: Novel integration of multiple approaches to address existing gaps.

Potential impact: High - addresses critical needs in the field.`,
    literatureSummary: `**Literature Review Summary**

Analyzed 150+ papers from the last 5 years.

**Key Findings:**
- Strong foundation exists in related areas
- Limited work on proposed specific approach
- Opportunity for novel contribution

**Novelty Assessment:** HIGH
This research idea presents unique perspectives not fully explored in existing literature.

**Related Work:**
1. Smith et al. (2023) - Related but different focus
2. Johnson et al. (2024) - Complementary methodology
3. Lee & Park (2024) - Different application domain

**Research Gap:** Clear opportunity exists for advancing the field through proposed research.`,
    feasibilityReview: `**Feasibility Assessment**

**Overall Score: 8.5/10** (Highly Feasible)

**Strengths:**
✅ Clear methodology with established techniques
✅ Realistic timeline (12-18 months)
✅ Appropriate resource requirements
✅ Well-defined success criteria
✅ Strong theoretical foundation

**Considerations:**
⚠️ Data collection may require additional time
⚠️ Computational resources need verification
⚠️ Consider collaboration opportunities

**Recommendations:**
1. Begin literature review immediately
2. Establish data collection protocols early
3. Develop preliminary models for validation
4. Seek collaborations with domain experts

**Risk Assessment: LOW**
Project has high likelihood of success with proper execution.`,
    generatedCode: [],
    plots: [],
    outputDirectory: `/output/denario_${generateId()}`,
  };
}

function generateTitle(topic) {
  const keywords = topic.split(' ').slice(0, 8).join(' ');
  return `Investigating ${keywords}: A Comprehensive Framework`;
}

// API Endpoints

// Start a new workflow
app.post('/api/denario/start', (req, res) => {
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
    iterationCount: 0,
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
app.get('/api/denario/:id', (req, res) => {
  const workflow = workflows.get(req.params.id);
  
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  // Return workflow state without result
  const { result, ...state } = workflow;
  res.json(state);
});

// Get workflow result
app.get('/api/denario/:id/result', (req, res) => {
  const workflow = workflows.get(req.params.id);
  
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  if (!workflow.result) {
    return res.status(404).json({ error: 'Result not available yet' });
  }

  res.json(workflow.result);
});

// Submit user feedback and restart workflow
app.post('/api/denario/:id/feedback', async (req, res) => {
  const workflow = workflows.get(req.params.id);
  
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  const { feedback, editedProposal } = req.body;
  
  workflow.userFeedback = feedback;
  if (editedProposal) {
    workflow.result.proposal = editedProposal;
  }
  
  workflow.iterationCount++;
  
  // Check if max iterations reached
  if (workflow.iterationCount >= workflow.config.maxIterations) {
    workflow.status = 'completed';
    workflow.endTime = Date.now();
  } else {
    // Restart from idea stage with feedback
    workflow.stage = 'idea';
    workflow.status = 'running';
    workflow.progress = 20;
    
    // Continue processing
    processWorkflow(workflow.id).catch((error) => {
      console.error('Workflow error:', error);
      workflow.status = 'error';
      workflow.error = error.message;
      workflow.endTime = Date.now();
    });
  }

  res.json({ message: 'Feedback submitted', iterationCount: workflow.iterationCount });
});

// Answer clarification questions
app.post('/api/denario/:id/clarify', (req, res) => {
  const workflow = workflows.get(req.params.id);
  
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  const { answers } = req.body;
  
  // Store clarifications
  if (!workflow.input.clarifications) {
    workflow.input.clarifications = {};
  }
  
  answers.forEach((answer) => {
    workflow.input.clarifications[answer.questionId] = answer.answer;
  });

  // Resume workflow
  workflow.status = 'running';
  processWorkflow(workflow.id).catch((error) => {
    console.error('Workflow error:', error);
    workflow.status = 'error';
    workflow.error = error.message;
    workflow.endTime = Date.now();
  });

  res.json({ message: 'Clarifications received' });
});

// Cancel workflow
app.post('/api/denario/:id/cancel', (req, res) => {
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
  console.log(`🔬 Denario Mock Backend Server running on http://localhost:${PORT}`);
  console.log(`   API endpoint: http://localhost:${PORT}/api/denario`);
});

