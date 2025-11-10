import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@agent-ui/core';
import {
  WorkflowPipeline,
  ProgressIndicator,
  ControlPanel,
  ProposalEditor,
  ClarificationDialog,
  useDenarioWorkflow,
  DENARIO_STAGES,
  type DenarioStage,
  type DenarioWorkflowState,
  type ClarificationResponse,
} from '@agent-ui/deepworkflow-ui';
import './App.css';

function App() {
  const { mode: theme, toggleMode } = useTheme();
  const queryClient = useQueryClient();

  // Workflow state
  const [config, setConfig] = useState<DenarioWorkflowState['config']>({
    enableLiteratureReview: true,
    enableFeasibilityReview: true,
    maxIterations: 3,
    timeout: 600000,
  });

  const [researchPrompt, setResearchPrompt] = useState('');
  const [showClarifications, setShowClarifications] = useState(false);

  const {
    workflow,
    result,
    isProcessing,
    isAwaitingUser,
    startWorkflow,
    submitUserFeedback,
    answerClarifications,
    cancelWorkflow,
  } = useDenarioWorkflow({
    apiEndpoint: '/api/denario',
    onComplete: (result) => {
      console.log('Workflow completed:', result);
    },
    onError: (error) => {
      console.error('Workflow error:', error);
    },
    onClarificationNeeded: () => {
      setShowClarifications(true);
    },
  });

  // Handle research prompt submission
  const handleSubmit = () => {
    if (researchPrompt.trim()) {
      startWorkflow({
        input: {
          type: 'text',
          source: researchPrompt.trim(),
        },
        config,
      });
    }
  };

  // Handle clarification answers
  const handleClarificationSubmit = (answers: ClarificationResponse[]) => {
    if (workflow) {
      answerClarifications({
        workflowId: workflow.id,
        answers,
      });
      setShowClarifications(false);
    }
  };

  // Handle config changes
  const handleConfigChange = (newConfig: Partial<DenarioWorkflowState['config']>) => {
    setConfig((prev) => ({ ...prev, ...newConfig }));
  };

  // Handle user feedback on proposal
  const handleFeedbackSubmit = (feedback: string, editedProposal?: string) => {
    if (workflow) {
      submitUserFeedback({
        workflowId: workflow.id,
        feedback,
        editedProposal,
      });
    }
  };

  // Determine completed stages
  const completedStages: DenarioStage[] = workflow
    ? DENARIO_STAGES.filter((_, index) => {
        const currentIndex = DENARIO_STAGES.findIndex((s) => s.id === workflow.stage);
        return index < currentIndex;
      }).map((s) => s.id)
    : [];

  return (
    <div className="denario-app">
      {/* Header */}
      <header className="denario-header">
        <div className="denario-header__content">
          <div className="denario-header__brand">
            <h1 className="denario-header__title">
              <span className="denario-header__icon">🔬</span>
              Denario Dashboard
            </h1>
            <p className="denario-header__subtitle">
              AI for Research Project Proposal
            </p>
          </div>

          <div className="denario-header__actions">
            <button
              type="button"
              onClick={toggleMode}
              className="denario-header__theme-toggle"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="denario-main">
        {/* Sidebar */}
        <aside className="denario-sidebar">
          <ControlPanel
            config={{
              enableIndexing: config.enableLiteratureReview,
              enableReferences: config.enableFeasibilityReview,
              timeout: config.timeout,
            }}
            onConfigChange={(changes) => {
              handleConfigChange({
                enableLiteratureReview: changes.enableIndexing,
                enableFeasibilityReview: changes.enableReferences,
                timeout: changes.timeout,
              });
            }}
            disabled={isProcessing}
          />

          {/* Features List */}
          <div className="denario-features">
            <h3 className="denario-features__title">✨ Capabilities</h3>
            <ul className="denario-features__list">
              <li className="denario-features__item">
                <span className="denario-features__icon">💡</span>
                <span>Idea generation & refinement</span>
              </li>
              <li className="denario-features__item">
                <span className="denario-features__icon">📚</span>
                <span>Literature review & novelty check</span>
              </li>
              <li className="denario-features__item">
                <span className="denario-features__icon">📋</span>
                <span>Research plan development</span>
              </li>
              <li className="denario-features__item">
                <span className="denario-features__icon">🔍</span>
                <span>Feasibility review</span>
              </li>
              <li className="denario-features__item">
                <span className="denario-features__icon">✍️</span>
                <span>Proposal writing</span>
              </li>
              <li className="denario-features__item">
                <span className="denario-features__icon">🔄</span>
                <span>Iterative refinement</span>
              </li>
            </ul>
          </div>
        </aside>

        {/* Content Area */}
        <main className="denario-content">
          {!workflow && !result && (
            <div className="denario-welcome">
              <div className="denario-welcome__hero">
                <div className="denario-welcome__icon">🔬</div>
                <h2 className="denario-welcome__title">
                  Welcome to Denario Dashboard
                </h2>
                <p className="denario-welcome__description">
                  Describe your research idea and let AI agents help you develop a
                  comprehensive research proposal with literature review, methodology,
                  and feasibility analysis.
                </p>
              </div>

              <div className="denario-input">
                <h3 className="denario-input__title">🚀 Start Your Research</h3>
                <textarea
                  value={researchPrompt}
                  onChange={(e) => setResearchPrompt(e.target.value)}
                  placeholder="Example: I want to investigate the application of quantum computing algorithms to optimize neural network training for image recognition tasks..."
                  className="denario-input__textarea"
                  rows={8}
                  disabled={isProcessing}
                />
                <div className="denario-input__actions">
                  <div className="denario-input__char-count">
                    {researchPrompt.length} characters
                  </div>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={researchPrompt.trim().length < 50 || isProcessing}
                    className="denario-input__submit-button"
                  >
                    🚀 Generate Proposal
                  </button>
                </div>
              </div>

              <div className="denario-welcome__info">
                <div className="denario-welcome__info-card">
                  <span className="denario-welcome__info-icon">💡</span>
                  <h4>Idea Refinement</h4>
                  <p>AI agents iteratively improve your research idea</p>
                </div>
                <div className="denario-welcome__info-card">
                  <span className="denario-welcome__info-icon">📚</span>
                  <h4>Literature Analysis</h4>
                  <p>Automatic novelty checking and prior work review</p>
                </div>
                <div className="denario-welcome__info-card">
                  <span className="denario-welcome__info-icon">✍️</span>
                  <h4>Professional Proposal</h4>
                  <p>Generate publication-ready research proposals</p>
                </div>
              </div>
            </div>
          )}

          {workflow && (
            <div className="denario-processing">
              <div className="denario-processing__header">
                <h2 className="denario-processing__title">
                  {isAwaitingUser ? 'Review Your Proposal' : 'Generating Research Proposal'}
                </h2>
                {isProcessing && (
                  <button
                    type="button"
                    onClick={() => cancelWorkflow(workflow.id)}
                    className="denario-processing__cancel"
                  >
                    ⏹️ Cancel
                  </button>
                )}
              </div>

              {/* Progress Indicator */}
              {!isAwaitingUser && (
                <ProgressIndicator 
                  workflow={{
                    ...workflow,
                    config: {
                      enableIndexing: config.enableLiteratureReview,
                      enableReferences: config.enableFeasibilityReview,
                      timeout: config.timeout,
                    },
                  } as any}
                  showMetrics={true}
                />
              )}

              {/* Workflow Pipeline */}
              <WorkflowPipeline
                stages={DENARIO_STAGES}
                currentStage={workflow.stage}
                completedStages={completedStages}
                errorStage={workflow.status === 'error' ? workflow.stage : undefined}
              />

              {/* Clarification Questions */}
              {showClarifications && result?.clarificationQuestions && (
                <ClarificationDialog
                  questions={result.clarificationQuestions.map((q, i) => ({
                    id: `q${i}`,
                    question: q,
                    required: i === 0,
                  }))}
                  onSubmit={handleClarificationSubmit}
                  onSkip={() => setShowClarifications(false)}
                />
              )}

              {/* Input Details */}
              <div className="denario-processing__input">
                <h3 className="denario-processing__section-title">📥 Research Topic</h3>
                <div className="denario-processing__input-content">
                  {workflow.input.source}
                </div>
              </div>
            </div>
          )}

          {/* Results / Proposal Editor */}
          {result && result.proposal && (
            <div className="denario-results">
              <ProposalEditor
                content={result.proposal}
                onSubmitFeedback={handleFeedbackSubmit}
                isSubmitting={false}
              />

              {/* Additional Results */}
              {(result.literatureSummary || result.feasibilityReview) && (
                <div className="denario-results__additional">
                  {result.literatureSummary && (
                    <div className="denario-results__section">
                      <h3 className="denario-results__section-title">📚 Literature Summary</h3>
                      <div className="denario-results__section-content">
                        {result.literatureSummary}
                      </div>
                    </div>
                  )}

                  {result.feasibilityReview && (
                    <div className="denario-results__section">
                      <h3 className="denario-results__section-title">🔍 Feasibility Review</h3>
                      <div className="denario-results__section-content">
                        {result.feasibilityReview}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="denario-results__actions">
                <button
                  type="button"
                  onClick={() => {
                    queryClient.clear();
                    window.location.reload();
                  }}
                  className="denario-results__new-button"
                >
                  🔄 Start New Proposal
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="denario-footer">
        <p className="denario-footer__text">
          Built with <span className="denario-footer__heart">❤️</span> using Agent UI Library •
          Inspired by the <a href="https://astropilot-ai.github.io/DenarioPaperPage/" target="_blank" rel="noopener noreferrer">Denario Project</a>
        </p>
      </footer>
    </div>
  );
}

export default App;

