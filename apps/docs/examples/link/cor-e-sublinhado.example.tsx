import { Link, Text } from "@geminexus/reactify";

export default function LinkColorAndUnderline() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link href="/pedidos">Padrão</Link>
        <Link href="/pedidos" color="primary">
          Marca
        </Link>
        <Link href="/pedidos" color="muted">
          Apagado
        </Link>
        <Text as="span" color="danger">
          <Link href="/faturas/318" color="inherit">
            Herdado do texto
          </Link>
        </Text>
      </div>
      {/* Sem sublinhado fixo só onde o lugar já diz que é link: um menu, um rodapé. */}
      <nav aria-label="Ajuda" className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/ajuda/entregas" underline="hover" color="muted">
          Entregas
        </Link>
        <Link href="/ajuda/trocas" underline="hover" color="muted">
          Trocas
        </Link>
        <Link href="/ajuda/pagamento" underline="hover" color="muted">
          Pagamento
        </Link>
      </nav>
    </div>
  );
}
