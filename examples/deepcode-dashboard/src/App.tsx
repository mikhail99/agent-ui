import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@agent-ui/core';
import {
  PaperInput,
  WorkflowPipeline,
  ProgressIndicator,
  ControlPanel,
  ResultsDisplay,
  useWorkflow,
  WORKFLOW_STAGES,
  CHAT_WORKFLOW_STAGES,
  type PaperInput as PaperInputType,
  type WorkflowConfig,
  type WorkflowStage,
} from '@agent-ui/deepworkflow-ui';
import './App.css';

function App() {
  const { mode: theme, toggleMode } = useTheme();
  const queryClient = useQueryClient();

  // Workflow state
  const [config, setConfig] = useState<WorkflowConfig>({
    enableIndexing: true,
    enableReferences: true,
    timeout: 300000,
  });

  const { workflow, result, isProcessing, startWorkflow, cancelWorkflow } = useWorkflow({
    apiEndpoint: '/api/workflow',
    onComplete: (result) => {
      console.log('Workflow completed:', result);
    },
    onError: (error) => {
      console.error('Workflow error:', error);
    },
  });

  // Handle paper input submission
  const handleSubmit = (input: PaperInputType) => {
    startWorkflow({ input, config });
  };

  // Handle config changes
  const handleConfigChange = (newConfig: Partial<WorkflowConfig>) => {
    setConfig((prev) => ({ ...prev, ...newConfig }));
  };

  // Determine which stages to show based on input type
  const stages = workflow?.input.type === 'chat' ? CHAT_WORKFLOW_STAGES : WORKFLOW_STAGES;

  // Determine completed stages
  const completedStages: WorkflowStage[] = workflow
    ? WORKFLOW_STAGES.filter((_, index) => {
        const currentIndex = WORKFLOW_STAGES.findIndex((s) => s.id === workflow.stage);
        return index < currentIndex;
      }).map((s) => s.id)
    : [];

  return (
    <div className="deepcode-app">
      {/* Header */}
      <header className="deepcode-header">
        <div className="deepcode-header__content">
          <div className="deepcode-header__brand">
            <h1 className="deepcode-header__title">
              <span className="deepcode-header__icon">🧬</span>
              DeepCode Dashboard
            </h1>
            <p className="deepcode-header__subtitle">
              Transform Research Papers into Production Code
            </p>
          </div>

          <div className="deepcode-header__actions">
            <button
              type="button"
              onClick={toggleMode}
              className="deepcode-header__theme-toggle"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="deepcode-main">
        {/* Sidebar */}
        <aside className="deepcode-sidebar">
          <ControlPanel
            config={config}
            onConfigChange={handleConfigChange}
            disabled={isProcessing}
          />

          {/* Features List */}
          <div className="deepcode-features">
            <h3 className="deepcode-features__title">✨ Features</h3>
            <ul className="deepcode-features__list">
              <li className="deepcode-features__item">
                <span className="deepcode-features__icon">📄</span>
                <span>Multi-format paper support</span>
              </li>
              <li className="deepcode-features__item">
                <span className="deepcode-features__icon">🔍</span>
                <span>Reference extraction</span>
              </li>
              <li className="deepcode-features__item">
                <span className="deepcode-features__icon">📦</span>
                <span>Repository analysis</span>
              </li>
              <li className="deepcode-features__item">
                <span className="deepcode-features__icon">💻</span>
                <span>Code generation</span>
              </li>
              <li className="deepcode-features__item">
                <span className="deepcode-features__icon">🗂️</span>
                <span>Intelligent indexing</span>
              </li>
            </ul>
          </div>
        </aside>

        {/* Content Area */}
        <main className="deepcode-content">
          {!workflow && !result && (
            <div className="deepcode-welcome">
              <div className="deepcode-welcome__hero">
                <div className="deepcode-welcome__icon">🚀</div>
                <h2 className="deepcode-welcome__title">
                  Welcome to DeepCode Dashboard
                </h2>
                <p className="deepcode-welcome__description">
                  Upload a research paper, provide a URL, or describe your requirements
                  to start generating production-ready code powered by AI.
                </p>
              </div>

              <PaperInput onSubmit={handleSubmit} disabled={isProcessing} />

              <div className="deepcode-welcome__info">
                <div className="deepcode-welcome__info-card">
                  <span className="deepcode-welcome__info-icon">📈</span>
                  <h4>Smart Analysis</h4>
                  <p>Advanced AI analyzes papers and extracts implementation details</p>
                </div>
                <div className="deepcode-welcome__info-card">
                  <span className="deepcode-welcome__info-icon">⚡</span>
                  <h4>Fast Processing</h4>
                  <p>Optimized workflow completes in minutes, not hours</p>
                </div>
                <div className="deepcode-welcome__info-card">
                  <span className="deepcode-welcome__info-icon">🎯</span>
                  <h4>Production Ready</h4>
                  <p>Generate clean, documented, and deployable code</p>
                </div>
              </div>
            </div>
          )}

          {workflow && (
            <div className="deepcode-processing">
              <div className="deepcode-processing__header">
                <h2 className="deepcode-processing__title">Processing Your Request</h2>
                {isProcessing && (
                  <button
                    type="button"
                    onClick={() => cancelWorkflow(workflow.id)}
                    className="deepcode-processing__cancel"
                  >
                    ⏹️ Cancel
                  </button>
                )}
              </div>

              {/* Progress Indicator */}
              <ProgressIndicator workflow={workflow} showMetrics={true} />

              {/* Workflow Pipeline */}
              <WorkflowPipeline
                stages={stages}
                currentStage={workflow.stage}
                completedStages={completedStages}
                errorStage={workflow.status === 'error' ? workflow.stage : undefined}
              />

              {/* Input Details */}
              <div className="deepcode-processing__input">
                <h3 className="deepcode-processing__section-title">📥 Input</h3>
                <div className="deepcode-processing__input-details">
                  <div className="deepcode-processing__input-field">
                    <span className="deepcode-processing__input-label">Type:</span>
                    <span className="deepcode-processing__input-value">
                      {workflow.input.type.toUpperCase()}
                    </span>
                  </div>
                  <div className="deepcode-processing__input-field">
                    <span className="deepcode-processing__input-label">Source:</span>
                    <span className="deepcode-processing__input-value">
                      {workflow.input.source}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {result && (
            <div className="deepcode-results">
              <div className="deepcode-results__header">
                <h2 className="deepcode-results__title">Results</h2>
                <button
                  type="button"
                  onClick={() => {
                    queryClient.clear();
                    window.location.reload();
                  }}
                  className="deepcode-results__new"
                >
                  🔄 Start New
                </button>
              </div>

              <ResultsDisplay
                result={result}
                onDownload={() => {
                  console.log('Downloading files...');
                }}
              />
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="deepcode-footer">
        <p className="deepcode-footer__text">
          Built with <span className="deepcode-footer__heart">❤️</span> using Agent UI Library
        </p>
      </footer>
    </div>
  );
}

export default App;

