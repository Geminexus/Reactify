import { SplitLayout } from "./split-layout";
import { Section } from "../section/section";
import preview from "../../../../.storybook/preview";

const items = Array.from({ length: 12 }, (_, index) => ({
  id: index + 1,
  name: `Produto ${String(index + 1).padStart(2, "0")}`,
  qty: (index % 3) + 1,
  price: 39.9 + index * 12.5,
}));

const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function ItemList() {
  return (
    <Section title="Itens do pedido">
      <ul className="flex flex-col divide-y divide-border">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-4 py-4 text-body">
            <span>
              {item.name} <span className="text-muted-foreground">× {item.qty}</span>
            </span>
            <span className="tabular-nums">{money(item.price * item.qty)}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function OrderSummary() {
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return (
    <Section variant="card" title="Resumo do pedido" headingLevel={3}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-meta">
        <dt className="text-muted-foreground">Itens</dt>
        <dd className="text-right tabular-nums">{items.length}</dd>
        <dt className="text-muted-foreground">Frete</dt>
        <dd className="text-right tabular-nums">{money(19.9)}</dd>
        <dt className="text-muted-foreground">Total</dt>
        <dd className="text-right font-medium tabular-nums">{money(total + 19.9)}</dd>
      </dl>
    </Section>
  );
}

function Filters() {
  const groups = ["Categoria", "Faixa de preço", "Marca", "Avaliação", "Entrega", "Cor", "Tamanho"];
  return (
    <Section variant="card" title="Filtros" headingLevel={3}>
      <ul className="flex flex-col gap-3 text-body">
        {groups.map((group) => (
          <li key={group} className="rounded-md border border-border px-3 py-2">
            {group}
          </li>
        ))}
      </ul>
    </Section>
  );
}

// "Conteúdo fixo": a fatura fica à vista enquanto o histórico ao lado, longo,
// rola com a página.
function InvoicePreview() {
  return (
    <Section variant="card" title="Fatura #1093" headingLevel={3}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body">
        <dt className="text-muted-foreground">Cliente</dt>
        <dd className="text-right">Mercado Boa Vista</dd>
        <dt className="text-muted-foreground">Vencimento</dt>
        <dd className="text-right tabular-nums">15/12/2026</dd>
        <dt className="text-muted-foreground">Itens</dt>
        <dd className="text-right tabular-nums">{items.length}</dd>
        <dt className="text-muted-foreground">Total</dt>
        <dd className="text-right font-medium tabular-nums">{money(2846.3)}</dd>
      </dl>
    </Section>
  );
}

const history = [
  "Fatura criada",
  "Itens conferidos",
  "Desconto de 5% aplicado",
  "Enviada para aprovação",
  "Aprovada pelo financeiro",
  "Enviada ao cliente por e-mail",
  "Cliente abriu o e-mail",
  "Lembrete de vencimento enviado",
  "Boleto gerado",
  "Cliente pediu segunda via",
  "Segunda via enviada",
  "Pagamento em processamento",
];

function InvoiceHistory() {
  return (
    <Section title="Histórico" headingLevel={3}>
      <ol className="flex flex-col divide-y divide-border">
        {history.map((entry, index) => (
          <li key={entry} className="flex flex-col gap-0.5 py-4 text-body">
            {entry}
            <span className="text-meta text-muted-foreground tabular-nums">
              {String(index + 1).padStart(2, "0")}/12/2026
            </span>
          </li>
        ))}
      </ol>
    </Section>
  );
}

const meta = preview.meta({
  title: "Cascas/SplitLayout",
  component: SplitLayout,
  args: {
    asideLabel: "Resumo do pedido",
    sticky: "end",
    stickyOffset: "4",
    children: <ItemList />,
    aside: <OrderSummary />,
  },
  argTypes: {
    aside: { control: false, description: "Coluna lateral (resumo, filtros, metadados)." },
    asideLabel: { control: "text", description: "Nome acessível da lateral." },
    sticky: {
      control: "inline-radio",
      options: [undefined, "start", "end"],
      description:
        "Lado que fica preso ao rolar a página: `end` é a lateral, `start` é o conteúdo. Só a partir de `lg` (1024px).",
      table: { defaultValue: { summary: "undefined" } },
    },
    stickyOffset: {
      control: "text",
      description:
        'Distância do topo: número puro é token de espaçamento (`"4"`); valor CSS é usado como veio (`"4rem"`, `"var(--header-h)"`). Outro formato lança erro.',
      table: { defaultValue: { summary: '"4"' } },
    },
    className: { control: false, description: "Classes extras do contêiner." },
    children: { control: false, description: "Conteúdo principal." },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `Duas colunas: conteúdo e uma lateral de 20rem.

**Responsivo**
- A partir de \`lg\` (1024px): lado a lado.
- Abaixo de \`lg\`: empilham, com a lateral depois do conteúdo, e nenhum lado fica preso.

**Lado fixo**
- \`sticky="end"\` prende a lateral; \`sticky="start"\`, o conteúdo.
- \`stickyOffset\` define a distância do topo: número puro é token de espaçamento (\`"4"\`); valor CSS é usado como veio (\`"4rem"\`, \`"var(--header-h)"\`). Outro formato lança erro.
- Lado preso mais alto que a tela rola por dentro, para não ficar inalcançável. Só então ele para o Tab (para rolar pelas setas); o conteúdo preso vira uma região com nome (\`mainLabel\`, padrão "Conteúdo principal"). Empilhado ou cabendo na tela, não para o Tab.

**Quando usar**
- Detalhe de um recurso com resumo ao lado (pedido, cliente, fatura).
- Resultados com filtros sempre à vista.

**Quando não usar**
- Para colunas iguais: use o \`Grid\`.
- Para lista e detalhe navegáveis: use páginas separadas.`,
      },
    },
  },
});

export const Playground = meta.story();

export const SemLadoFixo = meta.story({ name: "Sem lado fixo", args: { sticky: undefined } });

export const FiltrosFixos = meta.story({
  name: "Filtros fixos ao lado dos resultados",
  args: { asideLabel: "Filtros", aside: <Filters /> },
});

export const ConteudoFixo = meta.story({
  name: "Conteúdo fixo (start)",
  args: {
    sticky: "start",
    children: <InvoicePreview />,
    aside: <InvoiceHistory />,
    asideLabel: "Histórico da fatura",
  },
  parameters: {
    docs: {
      description: {
        story:
          "A fatura (conteúdo) fica presa enquanto o histórico ao lado rola com a página. A partir de 1024px; abaixo disso, empilham e nada fica preso.",
      },
    },
  },
});

export const DistanciaEmCss = meta.story({
  name: "Distância em valor CSS",
  args: { stickyOffset: "6rem" },
});

export const LateralMaisAltaQueATela = meta.story({
  name: "Lateral mais alta que a tela",
  args: {
    asideLabel: "Filtros",
    aside: (
      <div className="flex flex-col gap-4">
        <Filters />
        <Filters />
        <Filters />
      </div>
    ),
  },
  // O mesmo cartão "Filtros" três vezes só para a lateral passar da altura da
  // tela: as seções repetem o nome por causa do enchimento, não da peça.
  parameters: { a11y: { config: { rules: [{ id: "landmark-unique", enabled: false }] } } },
});

export const Celular = meta.story({
  name: "Celular (empilhado)",
  globals: { viewport: { value: "celular", isRotated: false } },
});
