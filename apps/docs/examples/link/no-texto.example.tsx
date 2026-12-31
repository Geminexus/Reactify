import { Link, Text } from "@geminexus/reactify";

export default function LinkInText() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Text>
        O <Link href="/pedidos/1042">pedido 1042</Link> saiu para entrega. Você pode{" "}
        <Link href="https://transportadora.com/rastreio/BR-4F2A9C">
          acompanhar no site da transportadora
        </Link>{" "}
        ou falar com o <Link href="mailto:atendimento@lojaaurora.com.br">atendimento</Link>.
      </Text>
      <Text size="meta" color="muted">
        Ao confirmar, você aceita os <Link href="/termos">termos de uso</Link>.
      </Text>
    </div>
  );
}
