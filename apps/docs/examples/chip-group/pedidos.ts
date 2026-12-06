import type { ChipGroupItem } from "@geminexus/reactify";

export type Status = "aguardando" | "separacao" | "transito" | "entregue" | "cancelado";

export const statusDoPedido: ChipGroupItem[] = [
  { value: "aguardando", label: "Aguardando pagamento" },
  { value: "separacao", label: "Em separação" },
  { value: "transito", label: "Em trânsito" },
  { value: "entregue", label: "Entregue" },
  { value: "cancelado", label: "Cancelado" },
];

export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  status: Status;
}

export const pedidos: Pedido[] = [
  { codigo: "PED-1042", cliente: "Padaria Estrela", itens: 12, status: "separacao" },
  { codigo: "PED-1043", cliente: "Mercado Bom Preço", itens: 48, status: "transito" },
  { codigo: "PED-1044", cliente: "Farmácia Vida Nova", itens: 6, status: "aguardando" },
  { codigo: "PED-1045", cliente: "Empório Serra", itens: 9, status: "entregue" },
  { codigo: "PED-1046", cliente: "Açougue Boi de Ouro", itens: 3, status: "cancelado" },
  { codigo: "PED-1047", cliente: "Hortifruti da Praça", itens: 21, status: "transito" },
  { codigo: "PED-1048", cliente: "Livraria Página Um", itens: 14, status: "separacao" },
];
