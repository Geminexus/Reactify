import { expect, within } from "storybook/test";

import { Heading } from "@geminexus/reactify/components/content/heading/heading";
import { Link } from "@geminexus/reactify/components/content/link/link";
import { Text } from "@geminexus/reactify/components/content/text/text";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Conteúdo/Texto, título e link",
  component: Text,
  parameters: {
    docs: {
      description: {
        component:
          "`Text`, `Heading` e `Link`: o texto, o título e o link de texto no papel tipográfico do kit.",
      },
    },
  },
});

export const Papeis = meta.story({
  name: "Papéis e cores",
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <Heading level={1}>Pedidos</Heading>
      <Text size="lead">O pedido 1042 saiu do centro de distribuição hoje cedo.</Text>
      <Text>A transportadora prevê a entrega para amanhã, até as 18h.</Text>
      <Text size="meta" color="muted">
        Atualizado há 12 minutos
      </Text>
      <Text color="success">Pagamento confirmado</Text>
      <Text color="warning">Estoque baixo em 2 itens</Text>
      <Text color="danger">A fatura venceu há 3 dias</Text>
      <Heading level={2}>Aguardando pagamento</Heading>
      <Heading level={3} size="display">
        R$ 48.200,00
      </Heading>
    </div>
  ),
});

export const Links = meta.story({
  name: "Links no texto",
  render: () => (
    <div className="flex max-w-xl flex-col gap-3">
      <Text>
        O <Link href="/pedidos/1042">pedido 1042</Link> saiu para entrega. Você pode{" "}
        <Link href="https://transportadora.com/rastreio">acompanhar na transportadora</Link>.
      </Text>
      <Text color="muted">
        <Link href="/ajuda" underline="hover" color="muted">
          Central de ajuda
        </Link>
      </Text>
    </div>
  ),
  // O crítico: o destino de fora avisa a nova aba; o do app, não.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const outside = canvas.getByRole("link", {
      name: "acompanhar na transportadora (abre em nova aba)",
    });
    expect(outside).toHaveAttribute("target", "_blank");
    expect(canvas.getByRole("link", { name: "pedido 1042" })).not.toHaveAttribute("target");
  },
});
