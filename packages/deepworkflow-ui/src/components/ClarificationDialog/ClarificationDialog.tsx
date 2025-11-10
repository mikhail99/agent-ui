import React, { useState } from 'react';
import { clsx } from 'clsx';
import type { ClarificationResponse } from '../../types/denario-workflow';
import './ClarificationDialog.css';

export interface ClarificationDialogProps {
  questions: Array<{
    id: string;
    question: string;
    context?: string;
    required: boolean;
  }>;
  onSubmit: (answers: ClarificationResponse[]) => void;
  onSkip?: () => void;
  isSubmitting?: boolean;
  className?: string;
}

export const ClarificationDialog: React.FC<ClarificationDialogProps> = ({
  questions,
  onSubmit,
  onSkip,
  isSubmitting = false,
  className,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = () => {
    const responses: ClarificationResponse[] = questions
      .filter((q) => answers[q.id]?.trim())
      .map((q) => ({
        questionId: q.id,
        answer: answers[q.id],
      }));

    onSubmit(responses);
  };

  const canSubmit = () => {
    const requiredQuestions = questions.filter((q) => q.required);
    return requiredQuestions.every((q) => answers[q.id]?.trim());
  };

  return (
    <div className={clsx('clarification-dialog', className)}>
      <div className="clarification-dialog__header">
        <h3 className="clarification-dialog__title">💬 AI Needs More Information</h3>
        <p className="clarification-dialog__subtitle">
          Please answer the following questions to help improve the research proposal:
        </p>
      </div>

      <div className="clarification-dialog__questions">
        {questions.map((question, index) => (
          <div key={question.id} className="clarification-dialog__question">
            <div className="clarification-dialog__question-header">
              <span className="clarification-dialog__question-number">
                Question {index + 1}
                {question.required && (
                  <span className="clarification-dialog__required">*</span>
                )}
              </span>
            </div>
            
            <div className="clarification-dialog__question-text">
              {question.question}
            </div>

            {question.context && (
              <div className="clarification-dialog__question-context">
                ℹ️ {question.context}
              </div>
            )}

            <textarea
              value={answers[question.id] || ''}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              placeholder={`Your answer${question.required ? ' (required)' : ' (optional)'}...`}
              className="clarification-dialog__answer-input"
              rows={3}
              disabled={isSubmitting}
            />
          </div>
        ))}
      </div>

      <div className="clarification-dialog__actions">
        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="clarification-dialog__button clarification-dialog__button--secondary"
            disabled={isSubmitting}
          >
            Skip Questions
          </button>
        )}
        <button
          type="button"
          onClick={handleSubmit}
          className="clarification-dialog__button clarification-dialog__button--primary"
          disabled={!canSubmit() || isSubmitting}
        >
          {isSubmitting ? '⏳ Submitting...' : '✅ Submit Answers'}
        </button>
      </div>

      <div className="clarification-dialog__hint">
        💡 Tip: More detailed answers will result in a better research proposal
      </div>
    </div>
  );
};

