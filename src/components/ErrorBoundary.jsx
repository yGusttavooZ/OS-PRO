import { Component } from "react";
import { reportClientError } from "@/lib/errorMonitoring";

/** Segura erros de renderização: mostra saída amigável e registra o erro. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    reportClientError(error, "react.render");
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="max-w-md text-center space-y-4">
          <p className="font-heading text-xl font-bold">Algo deu errado nesta tela</p>
          <p className="text-sm text-muted-foreground">
            O erro foi registrado para a equipe do OS-PRO. Recarregue a página para continuar;
            seus dados salvos não foram afetados.
          </p>
          <button
            type="button"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            onClick={() => window.location.reload()}
          >
            Recarregar
          </button>
        </div>
      </div>
    );
  }
}
