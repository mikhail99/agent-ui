import React, { Component, ErrorInfo, ReactNode } from 'react';
import './PluginErrorBoundary.css';

interface Props {
  children: ReactNode;
  pluginId?: string;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error boundary for plugin-rendered content
 * Prevents a single plugin from crashing the entire application
 */
export class PluginErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(
      `Plugin error${this.props.pluginId ? ` in ${this.props.pluginId}` : ''}:`,
      error,
      errorInfo
    );
    this.props.onError?.(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="plugin-error-boundary">
          <div className="plugin-error-boundary__icon">⚠️</div>
          <div className="plugin-error-boundary__content">
            <h3 className="plugin-error-boundary__title">
              Plugin Error
              {this.props.pluginId && ` (${this.props.pluginId})`}
            </h3>
            <p className="plugin-error-boundary__message">
              {this.state.error?.message || 'An unknown error occurred'}
            </p>
            <button
              className="plugin-error-boundary__button"
              onClick={() => this.setState({ hasError: false, error: null })}
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Higher-order component to wrap plugin renderers with error boundary
 */
export function withPluginErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  pluginId: string
): React.ComponentType<P> {
  return (props: P) => (
    <PluginErrorBoundary pluginId={pluginId}>
      <Component {...props} />
    </PluginErrorBoundary>
  );
}

