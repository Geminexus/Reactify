import { ErrorPage } from "@geminexus/reactify";

function reconnect() {
  return new Promise((resolve) => setTimeout(resolve, 1500));
}

// Sem conexão não há para onde voltar: só tentar de novo.
export default function Offline() {
  return <ErrorPage status="offline" onRetry={reconnect} homeHref={false} />;
}
