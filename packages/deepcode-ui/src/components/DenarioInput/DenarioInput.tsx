import React, { useState } from 'react';
import { clsx } from 'clsx';
import type { DenarioInput as DenarioInputType } from '../../types/denario';
import './DenarioInput.css';

export interface DenarioInputProps {
  onSubmit: (input: DenarioInputType) => void;
  disabled?: boolean;
  className?: string;
  llmQuestions?: string[];
  onAnswerQuestions?: (answers: Record<string, string>) => void;
}

export const DenarioInput: React.FC<DenarioInputProps> = ({
  onSubmit,
  disabled = false,
  className,
  llmQuestions = [],
  onAnswerQuestions,
}) => {
  const [inputType, setInputType] = useState<'text' | 'files'>('text');
  const [textValue, setTextValue] = useState('');
  const [questionAnswers, setQuestionAnswers] = useState<Record<string, string>>({});

  const handleSubmit = () => {
    if (llmQuestions.length > 0 && onAnswerQuestions) {
      // Submit answers to clarifying questions
      onAnswerQuestions(questionAnswers);
    } else {
      // Submit initial input
      const input: DenarioInputType = {
        type: inputType,
        content: textValue.trim(),
      };
      onSubmit(input);
    }
  };

  const canSubmit = () => {
    if (disabled) return false;
    
    if (llmQuestions.length > 0) {
      // Check if all questions are answered
      return llmQuestions.every((_, idx) => 
        questionAnswers[idx]?.trim().length > 0
      );
    }
    
    return textValue.trim().length > 20;
  };

  if (llmQuestions.length > 0) {
    // Show clarifying questions
    return (
      <div className={clsx('denario-input', 'denario-input--questions', className)}>
        <div className="denario-input__header">
          <h3 className="denario-input__title">💬 Clarifying Questions</h3>
          <p className="denario-input__subtitle">
            Please answer these questions to help refine your research idea:
          </p>
        </div>

        <div className="denario-input__questions">
          {llmQuestions.map((question, idx) => (
            <div key={idx} className="denario-input__question">
              <label className="denario-input__question-label">
                <span className="denario-input__question-number">{idx + 1}.</span>
                {question}
              </label>
              <textarea
                value={questionAnswers[idx] || ''}
                onChange={(e) => setQuestionAnswers({
                  ...questionAnswers,
                  [idx]: e.target.value,
                })}
                placeholder="Your answer..."
                disabled={disabled}
                className="denario-input__question-answer"
                rows={3}
              />
            </div>
          ))}
        </div>

        <div className="denario-input__actions">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit()}
            className="denario-input__submit-button"
          >
            💡 Continue with Answers
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={clsx('denario-input', className)}>
      <div className="denario-input__header">
        <h3 className="denario-input__title">🚀 Start Research Project</h3>
        <p className="denario-input__subtitle">Describe your research idea or topic:</p>
      </div>

      <div className="denario-input__method-selector">
        <button
          type="button"
          className={clsx(
            'denario-input__method-button',
            inputType === 'text' && 'denario-input__method-button--active'
          )}
          onClick={() => setInputType('text')}
          disabled={disabled}
        >
          💬 Text Prompt
        </button>
        <button
          type="button"
          className={clsx(
            'denario-input__method-button',
            inputType === 'files' && 'denario-input__method-button--active'
          )}
          onClick={() => setInputType('files')}
          disabled={disabled}
          title="Coming soon: Upload reference files"
        >
          📁 With Files (Soon)
        </button>
      </div>

      <div className="denario-input__content">
        <textarea
          value={textValue}
          onChange={(e) => setTextValue(e.target.value)}
          placeholder="Example: I want to investigate the relationship between dark matter distribution and galaxy formation using machine learning techniques on large-scale cosmological simulations..."
          disabled={disabled}
          className="denario-input__textarea"
          rows={10}
        />
        <div className="denario-input__hints">
          <p className="denario-input__hint">
            💡 <strong>Tip:</strong> Be specific about your research question, methodology, and expected outcomes
          </p>
          <div className="denario-input__char-count">
            {textValue.length} characters (minimum 20)
          </div>
        </div>
      </div>

      <div className="denario-input__actions">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit()}
          className="denario-input__submit-button"
        >
          🚀 Generate Research Proposal
        </button>
      </div>
    </div>
  );
};
