import { Link } from "@geminexus/reactify";
import { ArrowRightIcon, FileTextIcon } from "lucide-react";

export default function LinkIcons() {
  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <Link href="/faturas/318" prependIcon={<FileTextIcon aria-hidden />}>
        Fatura de dezembro
      </Link>
      <Link href="/pedidos" color="primary" appendIcon={<ArrowRightIcon aria-hidden />}>
        Ver todos os pedidos
      </Link>
      {/* O destino de fora abre em nova aba, com a seta e o aviso ao leitor de tela. */}
      <Link href="https://transportadora.com/rastreio/BR-4F2A9C">Rastrear na transportadora</Link>
      {/* Na mesma aba, a pedido: sem seta e sem aviso. */}
      <Link href="https://status.lojaaurora.com.br" newTab={false}>
        Estado do serviço
      </Link>
    </div>
  );
}
