import { CopyButton, ErrorPage, Stack } from "@geminexus/reactify";

// Tentar de novo demora: a promessa do `onRetry` deixa o botão em andamento.
function reload() {
  return new Promise((resolve) => setTimeout(resolve, 1500));
}

export default function ServerFailure() {
  return (
    <ErrorPage status={500} code onRetry={reload} homeHref="#inicio">
      {/* O código do ocorrido, para a pessoa passar ao suporte. */}
      <Stack gap="xs" align="center">
        <span>Se continuar, informe este código ao suporte:</span>
        <Stack direction="horizontal" gap="xs" align="center">
          <code className="font-mono whitespace-nowrap text-foreground">REQ-7F3A-20418</code>
          <CopyButton value="REQ-7F3A-20418" aria-label="Copiar o código do ocorrido" size="sm" />
        </Stack>
      </Stack>
    </ErrorPage>
  );
}
