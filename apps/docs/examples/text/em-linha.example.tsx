import { Text } from "@geminexus/reactify";

export default function InlineText() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Text>
        Total do pedido:{" "}
        <Text as="strong" weight="semibold" numeric>
          R$ 1.304,80
        </Text>{" "}
        <Text as="span" size="meta" color="muted">
          em 3 parcelas
        </Text>
      </Text>
      <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
        <Text as="span" color="muted">
          Frete
        </Text>
        <Text as="span" numeric>
          R$ 24,90
        </Text>
      </div>
      <Text align="center" wrap="balance" color="muted">
        Os valores podem mudar até a confirmação do pagamento pela operadora do cartão.
      </Text>
    </div>
  );
}
