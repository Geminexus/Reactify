import { ErrorPage, Page } from "@geminexus/reactify";
import { Component, useState, type ReactNode } from "react";

// O limite de erro do app (ou o do roteador, com `useRouteError()`): entrega
// o erro capturado à `ErrorPage`, que lê o tipo e o detalhe dele.
class AppErrorBoundary extends Component<
  { children: ReactNode; onReset: () => void },
  { error: unknown }
> {
  state: { error: unknown } = { error: undefined };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  render() {
    if (this.state.error === undefined) return this.props.children;
    return (
      <ErrorPage
        error={this.state.error}
        code
        homeHref="#inicio"
        onRetry={() => {
          this.props.onReset();
          this.setState({ error: undefined });
        }}
      />
    );
  }
}

// O erro que a API devolveria: o status decide o tipo e o `detail`, a descrição.
const failures = {
  server: { status: 503, detail: "O serviço de faturas está fora do ar. Tente em alguns minutos." },
  forbidden: { status: 403, detail: "Só o financeiro abre as faturas deste cliente." },
};

function Invoices({ failure }: { failure: keyof typeof failures | null }) {
  // Lança no render, como uma tela que não conseguiu os dados.
  if (failure) throw Object.assign(new Error("Request failed"), failures[failure]);
  return null;
}

export default function CapturedError() {
  const [failure, setFailure] = useState<keyof typeof failures | null>(null);
  return (
    <AppErrorBoundary onReset={() => setFailure(null)}>
      <Page
        title="Faturas"
        description="Simule a resposta da API: a tela de erro sai do erro capturado."
        actions={[
          { id: "server", label: "Falhar com 503", onSelect: () => setFailure("server") },
          { id: "forbidden", label: "Falhar com 403", onSelect: () => setFailure("forbidden") },
        ]}
      >
        <Invoices failure={failure} />
      </Page>
    </AppErrorBoundary>
  );
}
