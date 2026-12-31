import { TransferList, type TransferListItem } from "@geminexus/reactify";

const permissions: TransferListItem[] = [
  {
    id: "pedidos.ver",
    label: "Ver pedidos",
    description: "Lista e detalhe de todos os pedidos da loja.",
    // O item travado fica onde está e diz por quê.
    disabled: "Todo perfil vê os pedidos",
  },
  {
    id: "pedidos.editar",
    label: "Editar pedidos",
    description: "Trocar itens, endereço e forma de entrega.",
  },
  {
    id: "pedidos.cancelar",
    label: "Cancelar pedidos",
    description: "Cancela e devolve os itens ao estoque.",
  },
  {
    id: "estoque.ajustar",
    label: "Ajustar o estoque",
    description: "Entrada, saída e inventário de cada depósito.",
  },
  {
    id: "faturas.emitir",
    label: "Emitir faturas",
    description: "Gera a fatura e envia ao cliente por e-mail.",
  },
  {
    id: "clientes.exportar",
    label: "Exportar clientes",
    description: "Baixa a lista com contato e histórico de compras.",
  },
];

export default function Permissoes() {
  return (
    <TransferList
      items={permissions}
      defaultValue={["pedidos.ver", "pedidos.editar"]}
      titles={{ available: "Não concedidas", chosen: "Concedidas ao perfil" }}
      emptyText={{ available: "O perfil tem todas as permissões." }}
      // O formulário nativo recebe um campo `permissoes` por permissão concedida.
      name="permissoes"
    />
  );
}
