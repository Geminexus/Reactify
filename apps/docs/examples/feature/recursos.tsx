import {
  BoxesIcon,
  FileTextIcon,
  LineChartIcon,
  PackageIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";

export const features = [
  {
    icon: <PackageIcon aria-hidden />,
    title: "Pedidos em um fluxo só",
    description: "Do carrinho à entrega, cada pedido mostra a etapa em que está e quem cuida dela.",
  },
  {
    icon: <BoxesIcon aria-hidden />,
    title: "Estoque que avisa",
    description: "Saldo por depósito e alerta de reposição antes de o produto acabar.",
  },
  {
    icon: <FileTextIcon aria-hidden />,
    title: "Faturas conciliadas",
    description: "Emissão, vencimento e baixa automática quando o pagamento cai.",
  },
  {
    icon: <TruckIcon aria-hidden />,
    title: "Entregas rastreadas",
    description: "Rotas do dia, prova de entrega e aviso ao cliente a cada mudança.",
  },
  {
    icon: <UsersIcon aria-hidden />,
    title: "Clientes com histórico",
    description: "Compras, contatos e preferências de cada cliente numa ficha só.",
  },
  {
    icon: <LineChartIcon aria-hidden />,
    title: "Relatórios prontos",
    description: "Receita, margem e giro por período, sem montar planilha.",
  },
];
