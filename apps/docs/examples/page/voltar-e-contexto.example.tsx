import { Chip, DescriptionList, Page, useFormat } from "@geminexus/reactify";

import { pedido } from "./pedido";

export default function OrderDetail() {
  const { formatDate, formatNumber } = useFormat();
  const total = pedido.itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
  return (
    <Page
      // O voltar leva à lista de onde a pessoa veio; o rótulo diz para onde.
      back={{ href: "#pedidos", label: "Pedidos" }}
      // A linha acima do título diz o que é o registro aberto.
      eyebrow="Pedido"
      title={pedido.codigo}
      meta={
        <>
          <Chip variant="tonal" color="warning">
            Em separação
          </Chip>
          <span>{formatDate(pedido.criadoEm, "datetime")}</span>
        </>
      }
      primaryAction={{ id: "dispatch", label: "Despachar", onSelect: () => {} }}
    >
      <DescriptionList
        items={[
          { label: "Cliente", value: pedido.cliente },
          { label: "Cidade", value: pedido.cidade },
          { label: "Itens", value: formatNumber("integer", pedido.itens.length) },
          { label: "Total", value: formatNumber("currency", total) },
        ]}
      />
    </Page>
  );
}
