import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled cleanly by fallback UI without leaking verbose stack traces
  }

  handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          data-testid="app-error-boundary"
          className="mx-auto my-16 max-w-md rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-6 dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#EF4444]">
            <AlertTriangle strokeWidth={1.5} className="h-4 w-4" />
            <span>RUNTIME ERROR</span>
          </div>
          <h1 className="mt-2 text-lg font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            Something went wrong
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            This view encountered an unexpected error. Your local study progress in{' '}
            <code className="font-mono text-[11px] text-[#18181B] dark:text-[#F4F4F5]">
              localStorage
            </code>{' '}
            is unaffected.
          </p>
          {this.state.errorMessage && (
            <p className="mt-3 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-2 font-mono text-[11px] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
              {this.state.errorMessage}
            </p>
          )}
          <div className="mt-5">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
            >
              <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span>Reload App</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
