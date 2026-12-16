import { Component, type ErrorInfo, type ReactNode } from 'react';
import { portfolioData } from '../data/portfolio';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  minimal?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught error:', error, info.componentStack);
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.fallback !== undefined) {
      return this.props.fallback;
    }

    if (this.props.minimal) {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none flex h-full w-full items-center justify-center opacity-40"
        >
          <div className="h-64 w-64 rounded-full border border-dashed hairline-strong" />
        </div>
      );
    }

    return (
      <div
        role="alert"
        className="flex min-h-screen items-center justify-center px-6 py-16"
        style={{ backgroundColor: 'var(--bg-void)', color: 'var(--text-primary)' }}
      >
        <div className="max-w-md border hairline-strong p-8">
          <p className="font-mono-tech text-xs tracking-widest text-[var(--text-muted)]">
            RENDER RECOVERY
          </p>
          <h1 className="font-display mt-3 text-2xl font-bold tracking-tight">
            Something went wrong while rendering this view.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            You can reload the page or reach {portfolioData.profile.name} directly via email.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="font-mono-tech cursor-pointer border hairline-strong bg-[var(--text-primary)] px-4 py-2 text-xs font-medium tracking-wider text-[var(--bg-void)]"
            >
              Reload Page
            </button>
            <a
              href={portfolioData.socials.email}
              className="font-mono-tech border hairline-border px-4 py-2 text-xs tracking-wider text-[var(--text-primary)]"
            >
              {portfolioData.profile.email}
            </a>
          </div>
        </div>
      </div>
    );
  }
}
