import { EmptyState } from "@geminexus/reactify";
import { MapPinOffIcon } from "lucide-react";

// Sem busca nenhuma: a página 404 do app, com o título em `h1`.
export default function NotFoundPage() {
  return (
    <EmptyState
      className="w-full max-w-md"
      headingLevel={1}
      icon={<MapPinOffIcon aria-hidden />}
      title="Página não encontrada"
      description="O endereço pode ter mudado ou a fatura foi cancelada."
      action={{ label: "Voltar às faturas", href: "/faturas" }}
    />
  );
}
