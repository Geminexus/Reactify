import type {
  FaqItem,
  FooterColumn,
  NavConfig,
  PricingCardProps,
  StatsItem,
} from "@geminexus/reactify";
import {
  BoxesIcon,
  CakeSliceIcon,
  FileTextIcon,
  FlowerIcon,
  HammerIcon,
  LineChartIcon,
  MountainIcon,
  NotebookPenIcon,
  PackageIcon,
  ShoppingBasketIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";

// Os links do topo levam às seções da própria página.
export const navigation: NavConfig = [
  {
    id: "pagina",
    items: [
      { id: "recursos", label: "Recursos", href: "#recursos" },
      { id: "precos", label: "Preços", href: "#precos" },
      { id: "depoimentos", label: "Depoimentos", href: "#depoimentos" },
      { id: "duvidas", label: "Dúvidas", href: "#duvidas" },
    ],
  },
];

export const brands = [
  { name: "Papelaria Modelo", icon: <NotebookPenIcon aria-hidden /> },
  { name: "Casa das Ferragens", icon: <HammerIcon aria-hidden /> },
  { name: "Empório Serra Azul", icon: <MountainIcon aria-hidden /> },
  { name: "Rede Bom Preço", icon: <ShoppingBasketIcon aria-hidden /> },
  { name: "Ateliê Girassol", icon: <FlowerIcon aria-hidden /> },
  { name: "Doceria Aurora", icon: <CakeSliceIcon aria-hidden /> },
];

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

export const numbers: StatsItem[] = [
  { label: "lojas ativas", value: 2400 },
  { label: "pedidos por mês", value: 1_800_000, format: "compact" },
  { label: "de disponibilidade", value: 0.999, format: "percent", fractionDigits: 1 },
];

export const plans: (PricingCardProps & { id: string; name: string; cta: string })[] = [
  {
    id: "essencial",
    name: "Essencial",
    description: "Para quem está abrindo a primeira loja.",
    price: 49,
    cta: "Começar",
    features: ["1 loja", "Até 500 pedidos por mês", "2 usuários"],
  },
  {
    id: "profissional",
    name: "Profissional",
    description: "Para a loja que cresce e precisa de controle.",
    price: 129,
    cta: "Testar 14 dias grátis",
    featured: true,
    features: ["3 lojas", "Pedidos ilimitados", "10 usuários", "Conciliação de faturas"],
  },
  {
    id: "rede",
    name: "Rede",
    description: "Para redes com várias lojas e depósitos.",
    price: 349,
    cta: "Começar",
    features: [
      "Lojas ilimitadas",
      "Usuários ilimitados",
      "Relatórios por e-mail",
      "Gerente de conta",
    ],
  },
];

export const testimonials = [
  {
    quote: "Fechamos o mês dois dias antes. A conciliação das faturas agora é um clique.",
    name: "Marina Duarte",
    role: "Financeiro, Papelaria Modelo",
    rating: 5,
  },
  {
    quote: "O aviso de estoque acabou com a venda de produto que não tínhamos na prateleira.",
    name: "Otávio Lima",
    role: "Dono, Casa das Ferragens",
    rating: 5,
  },
  {
    quote: "Treinei a equipe nova em uma manhã. Cada pedido mostra o próximo passo.",
    name: "Helena Prado",
    role: "Gerente de operações, Empório Serra Azul",
    rating: 4.5,
  },
];

export const questions: FaqItem[] = [
  {
    id: "teste",
    question: "Preciso de cartão de crédito para testar?",
    answer: "Não. O teste dura 14 dias e só pede o cartão se você decidir continuar.",
  },
  {
    id: "migracao",
    question: "Consigo trazer os dados do sistema que uso hoje?",
    answer:
      "Sim. Produtos, clientes e pedidos em aberto entram por planilha, e a nossa equipe ajuda na primeira importação.",
  },
  {
    id: "plano",
    question: "Posso mudar de plano depois?",
    answer:
      "A qualquer momento. A diferença é cobrada proporcionalmente aos dias que faltam no mês.",
  },
  {
    id: "cancelamento",
    question: "Como funciona o cancelamento?",
    answer:
      "Sem fidelidade nem multa: cancele nas configurações e exporte os seus dados em até 30 dias.",
  },
];

// As colunas do rodapé repetem os destinos da página e somam os de fora dela.
export const footerColumns: FooterColumn[] = [
  {
    title: "Produto",
    links: [
      { label: "Recursos", href: "#recursos" },
      { label: "Preços", href: "#precos" },
      { label: "Depoimentos", href: "#depoimentos" },
    ],
  },
  {
    title: "Ajuda",
    links: [
      { label: "Dúvidas frequentes", href: "#duvidas" },
      // Outro host: abre em nova aba, com o aviso ao leitor de tela.
      { label: "Status do serviço", href: "https://status.example.com" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Sobre", href: "#inicio" },
      { label: "Trabalhe com a gente", href: "#inicio" },
    ],
  },
];
