import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Erro de aplicação capturado:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F6F8] px-4">
          <div className="max-w-md rounded-xl border border-[#071B33]/15 bg-white p-8 text-center">
            <h1 className="font-editorial text-2xl font-semibold text-[#071B33]">
              Ocorreu um erro inesperado
            </h1>
            <p className="mt-2 text-sm text-[#071B33]/75">
              Recarregue a página para tentar novamente.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-md bg-[#071B33] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
