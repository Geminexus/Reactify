import {
  BellIcon,
  CreditCardIcon,
  FileTextIcon,
  HistoryIcon,
  MessageSquareIcon,
  PackageIcon,
  ReceiptIcon,
  RotateCcwIcon,
  StoreIcon,
  TruckIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react";

import type { TabConfig } from "@geminexus/reactify/components/navigation/tabs/tabs";

/** Painel simples de exemplo: um parágrafo. */
export function Panel({ children }: { children: string }) {
  return <p className="py-4 text-body">{children}</p>;
}

/** As seções de um pedido, com ícone e contagem. */
export const orderTabs: TabConfig[] = [
  {
    value: "summary",
    label: "Resumo",
    icon: <FileTextIcon />,
    content: <Panel>Pedido feito em 12/03, pago no cartão, entrega prevista para 18/03.</Panel>,
  },
  {
    value: "items",
    label: "Itens",
    icon: <PackageIcon />,
    count: 12,
    content: <Panel>12 itens em 3 volumes.</Panel>,
  },
  {
    value: "payment",
    label: "Pagamento",
    icon: <CreditCardIcon />,
    content: <Panel>Cartão final 4021, em 3 parcelas sem juros.</Panel>,
  },
  {
    value: "shipping",
    label: "Entrega",
    icon: <TruckIcon />,
    content: <Panel>Saiu do centro de distribuição; chega em 2 dias úteis.</Panel>,
  },
  {
    value: "history",
    label: "Histórico",
    icon: <HistoryIcon />,
    count: 1284,
    content: <Panel>1.284 eventos desde a criação do pedido.</Panel>,
  },
];

/** Muitas seções de um cliente: a lista não cabe e rola, com os botões nas pontas. */
export const customerTabs: TabConfig[] = [
  { value: "profile", label: "Perfil", icon: <UserIcon /> },
  { value: "orders", label: "Pedidos", icon: <PackageIcon />, count: 48 },
  { value: "invoices", label: "Faturas", icon: <ReceiptIcon />, count: 7 },
  { value: "returns", label: "Devoluções", icon: <RotateCcwIcon />, count: 2 },
  { value: "messages", label: "Mensagens", icon: <MessageSquareIcon />, count: 135 },
  { value: "addresses", label: "Endereços de entrega" },
  { value: "payment", label: "Formas de pagamento" },
  { value: "notes", label: "Anotações internas" },
  { value: "history", label: "Histórico de alterações", icon: <HistoryIcon /> },
].map((tab) => ({ ...tab, content: <Panel>{`Seção ${tab.label} do cliente.`}</Panel> }));

/** Seção de configuração: título e texto de apoio. */
function Section({ title, children }: { title: string; children: string }) {
  return (
    <div className="flex flex-col gap-1 py-1">
      <h3 className="text-title">{title}</h3>
      <p className="max-w-prose text-body text-muted-foreground">{children}</p>
    </div>
  );
}

/** Configurações de uma loja: seções longas, que pedem a lista ao lado. */
export const storeSettingsTabs: TabConfig[] = [
  {
    value: "store",
    label: "Dados da loja",
    icon: <StoreIcon />,
    text: "Nome fantasia, CNPJ e endereço que aparecem nas faturas e nos e-mails enviados aos clientes.",
  },
  {
    value: "shipping",
    label: "Entregas",
    icon: <TruckIcon />,
    count: 3,
    text: "Três transportadoras ativas. O prazo mostrado no carrinho soma o tempo de separação do estoque.",
  },
  {
    value: "payments",
    label: "Pagamentos",
    icon: <CreditCardIcon />,
    text: "Cartão em até 6 parcelas sem juros, boleto com vencimento em 3 dias e Pix com baixa automática.",
  },
  {
    value: "notifications",
    label: "Notificações",
    icon: <BellIcon />,
    text: "Avisos de pedido novo, estoque baixo e fatura vencida, por e-mail ou no painel.",
  },
  {
    value: "team",
    label: "Equipe",
    icon: <UsersIcon />,
    count: 8,
    disabled: true,
    text: "Oito pessoas com acesso ao painel da loja.",
  },
].map(({ text, ...tab }) => ({ ...tab, content: <Section title={tab.label}>{text}</Section> }));
