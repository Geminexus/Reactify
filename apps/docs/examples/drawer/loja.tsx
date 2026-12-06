import {
  Button,
  Chip,
  KitProvider,
  Page,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import {
  BellIcon,
  BoxesIcon,
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  StoreIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação do app, uma vez só: a Drawer e a BottomNav leem a mesma config.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      {
        id: "inicio",
        label: "Início",
        icon: <HouseIcon aria-hidden />,
        href: "/inicio",
        mobile: true,
      },
      {
        id: "pedidos",
        label: "Pedidos",
        icon: <PackageIcon aria-hidden />,
        href: "/pedidos",
        badge: 3,
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        icon: <UsersIcon aria-hidden />,
        href: "/clientes",
        mobile: true,
      },
      {
        // Grupo: abre os filhos em acordeão (ou flyout, com `submenu`).
        id: "entregas",
        label: "Entregas",
        icon: <TruckIcon aria-hidden />,
        badge: 2,
        children: [
          { id: "rotas", label: "Rotas de hoje", href: "/entregas" },
          { id: "ocorrencias", label: "Ocorrências", href: "/entregas/ocorrencias", badge: 2 },
          {
            // Terceiro nível: um grupo de links dentro do grupo.
            id: "transportadoras",
            label: "Transportadoras",
            children: [
              {
                id: "contratos",
                label: "Contratos",
                href: "/entregas/transportadoras/contratos",
              },
              { id: "fretes", label: "Tabela de frete", href: "/entregas/transportadoras/fretes" },
            ],
          },
        ],
      },
      {
        id: "estoque",
        label: "Estoque",
        icon: <BoxesIcon aria-hidden />,
        badge: 4,
        children: [
          { id: "posicao", label: "Posição do estoque", href: "/estoque" },
          { id: "movimentacoes", label: "Movimentações", href: "/estoque/movimentacoes" },
          {
            id: "inventario",
            label: "Inventário",
            badge: 4,
            children: [
              { id: "contagens", label: "Contagens abertas", href: "/estoque/inventario" },
              {
                id: "divergencias",
                label: "Divergências",
                href: "/estoque/inventario/divergencias",
                badge: 4,
              },
            ],
          },
        ],
      },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
  {
    // Sem ícone: no rail recolhido, cada loja aparece pela inicial.
    id: "lojas",
    label: "Lojas",
    items: [
      { id: "centro", label: "Centro", href: "/lojas/centro" },
      { id: "savassi", label: "Savassi", href: "/lojas/savassi" },
      { id: "pampulha", label: "Pampulha", href: "/lojas/pampulha" },
    ],
  },
];

/** A marca da loja; `compacta` deixa só o símbolo (o rail recolhido). */
export function Marca({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      {compacta ? <span className="sr-only">Loja Aurora</span> : "Loja Aurora"}
    </span>
  );
}

/** Quem está logado: as iniciais e, aberta, o nome e o cargo. */
export function Conta({ compacta = false }: { compacta?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
      <span className={compacta ? "sr-only" : "flex min-w-0 flex-col"}>
        <span className="break-words text-ui text-foreground">Marina Alves</span>
        <span className="break-words text-meta text-muted-foreground">Gerente</span>
      </span>
    </span>
  );
}

/** As ações da barra do topo: os avisos e as iniciais de quem está logado. */
export function AcoesDaBarra() {
  return (
    <>
      <Button variant="text" size="icon" aria-label="Avisos">
        <BellIcon aria-hidden />
      </Button>
      <span
        role="img"
        aria-label="Marina Alves"
        className="flex size-8 items-center justify-center rounded-full bg-secondary text-meta font-semibold text-secondary-foreground"
      >
        MA
      </span>
    </>
  );
}

/**
 * O app de exemplo: no app de verdade, o caminho e a navegação vêm do router;
 * aqui, um estado faz o papel dele e o `KitProvider` marca o item ativo pelo
 * `currentPath`.
 */
export function AppDeExemplo({
  inicial = "/pedidos",
  children,
}: {
  inicial?: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          // O clique do kit (fechar a drawer temporária) roda antes.
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      {children(caminho)}
    </KitProvider>
  );
}

interface Linha {
  id: string;
  titulo: string;
  detalhe: string;
  valor?: string;
  status?: { texto: string; cor: "warning" | "progress" | "success" | "info" };
}

const telas: Record<string, { titulo: string; resumo: string; linhas: Linha[] }> = {
  "/inicio": {
    titulo: "Início",
    resumo: "Quarta, 9 de dezembro · loja Centro",
    linhas: [
      { id: "a", titulo: "Pedidos para aprovar", detalhe: "Desde ontem às 18h", valor: "3" },
      { id: "b", titulo: "Entregas na rua", detalhe: "4 rotas saíram às 8h30", valor: "17" },
      { id: "c", titulo: "Produtos abaixo do mínimo", detalhe: "Reposição sugerida", valor: "6" },
    ],
  },
  "/pedidos": {
    titulo: "Pedidos",
    resumo: "128 pedidos · 3 aguardando pagamento",
    linhas: [
      {
        id: "4821",
        titulo: "Mercado Bom Preço",
        detalhe: "#4821 · entrega 12/12",
        valor: "R$ 1.249,90",
        status: { texto: "Aguardando pagamento", cor: "warning" },
      },
      {
        id: "4820",
        titulo: "Padaria Trigo Fino",
        detalhe: "#4820 · entrega 11/12",
        valor: "R$ 386,00",
        status: { texto: "Em separação", cor: "progress" },
      },
      {
        id: "4819",
        titulo: "Café Serra Azul",
        detalhe: "#4819 · entrega 10/12",
        valor: "R$ 2.180,50",
        status: { texto: "Entregue", cor: "success" },
      },
      {
        id: "4818",
        titulo: "Empório Vila Rica",
        detalhe: "#4818 · entrega 10/12",
        valor: "R$ 714,20",
        status: { texto: "Entregue", cor: "success" },
      },
    ],
  },
  "/clientes": {
    titulo: "Clientes",
    resumo: "864 clientes · 12 novos no mês",
    linhas: [
      {
        id: "a",
        titulo: "Mercado Bom Preço Ltda.",
        detalhe: "Belo Horizonte",
        valor: "142 pedidos",
      },
      { id: "b", titulo: "Padaria Trigo Fino", detalhe: "Contagem", valor: "87 pedidos" },
      { id: "c", titulo: "Café Serra Azul", detalhe: "Nova Lima", valor: "63 pedidos" },
    ],
  },
  "/entregas": {
    titulo: "Entregas",
    resumo: "9 rotas hoje · 2 atrasadas",
    linhas: [
      {
        id: "a",
        titulo: "Rota Centro",
        detalhe: "5 paradas · saída 08:30",
        status: { texto: "Em rota", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Rota Savassi",
        detalhe: "4 paradas · saída 09:00",
        status: { texto: "Atrasada", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Rota Pampulha",
        detalhe: "6 paradas · saída 10:15",
        status: { texto: "Concluída", cor: "success" },
      },
    ],
  },
  "/estoque": {
    titulo: "Estoque",
    resumo: "412 produtos · 6 abaixo do mínimo",
    linhas: [
      {
        id: "a",
        titulo: "Café torrado em grãos 1 kg",
        detalhe: "CAF-1KG",
        valor: "18 un.",
        status: { texto: "Abaixo do mínimo", cor: "warning" },
      },
      { id: "b", titulo: "Açúcar cristal 5 kg", detalhe: "ACU-5KG", valor: "240 un." },
      { id: "c", titulo: "Farinha de trigo 1 kg", detalhe: "FAR-1KG", valor: "96 un." },
    ],
  },
  "/faturas": {
    titulo: "Faturas",
    resumo: "Dezembro · 2 vencem esta semana",
    linhas: [
      {
        id: "a",
        titulo: "Fatura 2026-118",
        detalhe: "Mercado Bom Preço · vence 12/12",
        valor: "R$ 4.380,00",
        status: { texto: "Em aberto", cor: "info" },
      },
      {
        id: "b",
        titulo: "Fatura 2026-117",
        detalhe: "Café Serra Azul · paga 05/12",
        valor: "R$ 2.180,50",
        status: { texto: "Paga", cor: "success" },
      },
    ],
  },
  "/entregas/transportadoras/contratos": {
    titulo: "Contratos",
    resumo: "3 transportadoras · 1 contrato vence em janeiro",
    linhas: [
      {
        id: "a",
        titulo: "Expresso Serrano",
        detalhe: "Capital e região metropolitana · até 30/06",
        status: { texto: "Vigente", cor: "success" },
      },
      {
        id: "b",
        titulo: "TransMinas Cargas",
        detalhe: "Interior · até 15/01",
        status: { texto: "Renovar", cor: "warning" },
      },
    ],
  },
  "/entregas/transportadoras/fretes": {
    titulo: "Tabela de frete",
    resumo: "Valores por faixa de peso · atualizada em 01/12",
    linhas: [
      { id: "a", titulo: "Até 5 kg", detalhe: "Capital", valor: "R$ 18,90" },
      { id: "b", titulo: "De 5 a 30 kg", detalhe: "Capital", valor: "R$ 34,50" },
      { id: "c", titulo: "Acima de 30 kg", detalhe: "Capital", valor: "R$ 1,40/kg" },
    ],
  },
  "/estoque/movimentacoes": {
    titulo: "Movimentações",
    resumo: "Hoje · 38 entradas e 112 saídas",
    linhas: [
      {
        id: "a",
        titulo: "Entrada · NF 88.412",
        detalhe: "Café torrado em grãos 1 kg",
        valor: "+60 un.",
      },
      { id: "b", titulo: "Saída · pedido #4821", detalhe: "Açúcar cristal 5 kg", valor: "−12 un." },
    ],
  },
  "/estoque/inventario": {
    titulo: "Contagens abertas",
    resumo: "2 contagens em andamento",
    linhas: [
      {
        id: "a",
        titulo: "Corredor A · secos",
        detalhe: "Iniciada às 7h · 84 de 120 itens",
        status: { texto: "Em contagem", cor: "progress" },
      },
      {
        id: "b",
        titulo: "Câmara fria",
        detalhe: "Agendada para 16h",
        status: { texto: "Agendada", cor: "info" },
      },
    ],
  },
  "/estoque/inventario/divergencias": {
    titulo: "Divergências",
    resumo: "4 itens com diferença na última contagem",
    linhas: [
      {
        id: "a",
        titulo: "Farinha de trigo 1 kg",
        detalhe: "FAR-1KG · sistema 96, contado 90",
        valor: "−6 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Óleo de soja 900 ml",
        detalhe: "OLE-900 · sistema 40, contado 42",
        valor: "+2 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "c",
        titulo: "Açúcar cristal 5 kg",
        detalhe: "ACU-5KG · sistema 30, contado 27",
        valor: "−3 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
      {
        id: "d",
        titulo: "Café torrado 1 kg",
        detalhe: "CAF-1KG · sistema 18, contado 19",
        valor: "+1 un.",
        status: { texto: "Revisar", cor: "warning" },
      },
    ],
  },
  "/entregas/ocorrencias": {
    titulo: "Ocorrências",
    resumo: "2 abertas · última às 11h20",
    linhas: [
      {
        id: "a",
        titulo: "Cliente ausente",
        detalhe: "Rota Savassi · parada 3",
        status: { texto: "Reagendar", cor: "warning" },
      },
      {
        id: "b",
        titulo: "Volume avariado",
        detalhe: "Rota Centro · parada 5",
        status: { texto: "Em análise", cor: "info" },
      },
    ],
  },
  "/lojas/centro": {
    titulo: "Loja Centro",
    resumo: "Av. Afonso Pena, 1500 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "42" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 18.430,00" },
    ],
  },
  "/lojas/savassi": {
    titulo: "Loja Savassi",
    resumo: "Rua Pernambuco, 880 · aberta até 22h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "27" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 11.205,40" },
    ],
  },
  "/lojas/pampulha": {
    titulo: "Loja Pampulha",
    resumo: "Av. Otacílio Negrão de Lima, 3200 · aberta até 20h",
    linhas: [
      { id: "a", titulo: "Pedidos hoje", detalhe: "Até 14h", valor: "19" },
      { id: "b", titulo: "Faturamento do dia", detalhe: "Até 14h", valor: "R$ 7.982,10" },
    ],
  },
};

/** A página aberta: o título, o resumo e as linhas da rota. */
export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho] ?? telas["/pedidos"];
  return (
    <Page title={tela.titulo} description={tela.resumo}>
      <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
        {tela.linhas.map((linha) => (
          <li key={linha.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            {/* `basis-44`: sem espaço, o selo e o valor descem para a linha de baixo. */}
            <span className="flex min-w-0 flex-1 basis-44 flex-col">
              <span className="break-words text-body text-foreground">{linha.titulo}</span>
              <span className="text-meta text-muted-foreground tabular-nums">{linha.detalhe}</span>
            </span>
            {linha.status && (
              <Chip variant="tonal" color={linha.status.cor} density="compact">
                {linha.status.texto}
              </Chip>
            )}
            {linha.valor && <span className="text-body tabular-nums">{linha.valor}</span>}
          </li>
        ))}
      </ul>
    </Page>
  );
}
