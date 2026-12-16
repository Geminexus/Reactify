import { useEffect, useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import { Coffee, CookingPot, Lamp, Sprout, UtensilsCrossed } from "lucide-react";

import { Avatar } from "@geminexus/reactify/components/content/avatar/avatar";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import { SearchField } from "@geminexus/reactify/components/form/fields/search-field";
import { AppBar } from "@geminexus/reactify/components/shell/app-bar/app-bar";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import type { SearchItem } from "@geminexus/reactify/components/form/field-types";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Formulário/Campos/Busca",
  component: SearchField<SearchItem | string>,
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  args: {
    label: "Buscar produtos",
    placeholder: "Nome, marca ou SKU",
    hint: "",
    items: ["caneca esmaltada", "caneca térmica", "cafeteira italiana", "jogo de facas"],
    filter: true,
    variant: "outlined",
    density: "default",
    clearable: true,
    openOnFocus: false,
    loading: false,
    readonly: false,
    disabled: false,
    onSubmit: fn(),
    onChange: fn(),
    onQueryChange: fn(),
  },
  argTypes: {
    label: { control: "text", description: "Rótulo visível; sem ele, o nome é “Buscar”." },
    placeholder: { control: "text", description: "Texto do campo vazio." },
    hint: { control: "text", description: "Ajuda sob o campo; no desabilitado, o motivo." },
    items: { control: "object", description: "Sugestões: `SearchItem` ou texto." },
    filter: {
      control: "boolean",
      description: "`true`: o kit filtra pelo texto, sem caixa nem acento.",
      table: { defaultValue: { summary: "false" } },
    },
    variant: {
      control: "inline-radio",
      options: ["outlined", "filled", "underlined"],
      description: "Estilo da moldura.",
      table: { defaultValue: { summary: "outlined" } },
    },
    density: {
      control: "inline-radio",
      options: ["compact", "default", "comfortable"],
      description: "Altura da moldura (e das sugestões no `comfortable`).",
      table: { defaultValue: { summary: "default" } },
    },
    clearable: {
      control: "boolean",
      description: "Botão Limpar com texto no campo.",
      table: { defaultValue: { summary: "true" } },
    },
    openOnFocus: {
      control: "boolean",
      description: "Abre o painel ao focar, também pelo Tab.",
      table: { defaultValue: { summary: "false" } },
    },
    loading: { control: "boolean", description: "Traço na moldura e “Buscando…” sem itens." },
    readonly: { control: "boolean", description: "Texto visível e focável, sem edição." },
    disabled: { control: "boolean", description: "Fora do Tab; diga o motivo na `hint`." },
    onSubmit: { description: "Enter sem sugestão destacada, com o texto aparado." },
    onChange: { description: "O texto do campo (`undefined` ao limpar)." },
    onQueryChange: { description: "O texto para buscar sugestões, depois da pausa." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Busca de texto livre com sugestões: Enter busca o texto; as sugestões são atalhos (link, `onSelect` ou preencher e buscar).",
      },
    },
  },
});

export const Playground = meta.story();

/** A miniatura do produto: o ícone da categoria num quadrado do tom da superfície. */
function Thumb({ icon: Icon }: { icon: typeof Coffee }) {
  return (
    <span className="flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
      <Icon aria-hidden className="size-4" />
    </span>
  );
}

const catalog: SearchItem[] = [
  {
    id: "p-101",
    label: "Caneca esmaltada 350 ml",
    description: "Cozinha · 42 em estoque",
    media: <Thumb icon={Coffee} />,
    href: "#produtos/101",
    group: "Produtos",
  },
  {
    id: "p-102",
    label: "Caneca térmica com tampa",
    description: "Cozinha · 8 em estoque",
    media: <Thumb icon={Coffee} />,
    href: "#produtos/102",
    group: "Produtos",
  },
  {
    id: "p-103",
    label: "Cafeteira italiana 6 xícaras",
    description: "Cozinha · sem estoque",
    media: <Thumb icon={CookingPot} />,
    href: "#produtos/103",
    group: "Produtos",
  },
  {
    id: "p-204",
    label: "Luminária de mesa articulada",
    description: "Escritório · 7 em estoque",
    media: <Thumb icon={Lamp} />,
    href: "#produtos/204",
    group: "Produtos",
  },
  {
    id: "p-301",
    label: "Vaso autoirrigável",
    description: "Jardim · 12 em estoque",
    media: <Thumb icon={Sprout} />,
    href: "#produtos/301",
    group: "Produtos",
  },
  {
    id: "m-1",
    label: "Cerâmica Sol",
    description: "Marca · 18 produtos",
    media: <Avatar name="Cerâmica Sol" size="sm" alt="" />,
    href: "#marcas/ceramica-sol",
    group: "Marcas",
  },
  {
    id: "m-2",
    label: "Casa Café",
    description: "Marca · 6 produtos",
    media: <Avatar name="Casa Café" size="sm" alt="" />,
    href: "#marcas/casa-cafe",
    group: "Marcas",
  },
];

export const SugestoesEmGrupos = meta.story({
  name: "Sugestões em grupos, com mídia",
  args: {
    label: "Buscar no catálogo",
    items: catalog,
    filter: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Digite “ca”: produtos e marcas em grupos, com miniatura e o termo destacado; cada sugestão com `href` é o link.",
      },
    },
  },
});

/** As buscas recentes do app: a lista e o “Limpar” em dois passos no cabeçalho. */
function RecentSearchDemo(props: { variant?: "outlined" | "filled" | "underlined" }) {
  const [text, setText] = useState("");
  const [recent, setRecent] = useState(["caneca térmica", "luminária", "vaso autoirrigável"]);
  const [confirming, setConfirming] = useState(false);
  const empty = text.trim() === "";
  const matches = catalog.filter((item) =>
    String(item.label).toLowerCase().includes(text.trim().toLowerCase()),
  );
  return (
    <SearchField
      label="Buscar no catálogo"
      classNames={{ label: "sr-only" }}
      variant={props.variant}
      openOnFocus
      value={text}
      onChange={(next) => setText(next ?? "")}
      items={
        empty
          ? recent.map((term) => ({
              id: term,
              label: term,
              group: "Buscas recentes",
              removable: true,
            }))
          : matches
      }
      onItemRemove={(item) =>
        typeof item !== "string" && setRecent((list) => list.filter((t) => t !== item.id))
      }
      onSubmit={(term) =>
        setRecent((list) => [term, ...list.filter((t) => t !== term)].slice(0, 5))
      }
      popupHeader={
        empty && recent.length > 0
          ? ({ focusInput }) =>
              confirming ? (
                <>
                  <span className="mr-auto text-muted-foreground">Apagar o histórico?</span>
                  <Button size="sm" variant="text" onClick={() => setConfirming(false)}>
                    Cancelar
                  </Button>
                  <Button
                    size="sm"
                    variant="text"
                    color="destructive"
                    onClick={() => {
                      setRecent([]);
                      setConfirming(false);
                      focusInput();
                    }}
                  >
                    Apagar
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  variant="text"
                  className="ml-auto"
                  onClick={() => setConfirming(true)}
                >
                  Limpar histórico
                </Button>
              )
          : undefined
      }
    />
  );
}

export const RecentesComCabecalho = meta.story({
  name: "Recentes com cabeçalho",
  render: () => <RecentSearchDemo />,
  parameters: {
    docs: {
      description: {
        story:
          "Com o campo vazio, o painel abre no foco com as buscas recentes; o Tab leva ao “Limpar histórico” do cabeçalho, que confirma na mesma linha.",
      },
    },
  },
});

export const Sublinhado = meta.story({
  name: "Sublinhado na barra do app",
  render: () => <RecentSearchDemo variant="underlined" />,
  parameters: {
    docs: {
      description: {
        story:
          '`variant="underlined"`: só o fio de baixo, que acende no foco; o rótulo fica para o leitor de tela (`classNames.label: "sr-only"`).',
      },
    },
  },
});

export const FundoSobreOConteudo = meta.story({
  name: "Fundo sobre o conteúdo",
  decorators: [],
  render: () => (
    <AppShell
      appBar={
        <AppBar>
          <SearchField
            label="Buscar no catálogo"
            classNames={{ label: "sr-only" }}
            items={catalog}
            backdrop="content"
          />
        </AppBar>
      }
    >
      <div className="sticky top-0 z-20 bg-background p-6" data-testid="faixa">
        Filtros
      </div>
      <div className="p-6">
        <h1 className="text-heading">Produtos</h1>
        <p className="text-body">Com o painel aberto, só esta região fica desfocada.</p>
      </div>
    </AppShell>
  ),
  // A faixa presa do conteúdo também fica sob o fundo; o Esc fecha antes do a11y.
  play: async ({ canvas, userEvent }) => {
    const strip = canvas.getByTestId("faixa");
    const box = strip.getBoundingClientRect();
    await userEvent.click(canvas.getByRole("combobox"));
    // Do topo para baixo, no meio da faixa (o painel pode estar por cima dos dois).
    await waitFor(() => {
      const layers = document.elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      const backdrop = layers.findIndex((el) => el.matches("[data-slot=search-field-backdrop]"));
      expect(backdrop).toBeGreaterThanOrEqual(0);
      expect(layers.indexOf(strip)).toBeGreaterThan(backdrop);
    });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("listbox")).not.toBeInTheDocument());
  },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        story:
          '`backdrop="content"`: toque no campo da `AppBar`: o painel aberto desfoca só o conteúdo do `AppShell`.',
      },
    },
  },
});

/** Sugestões do “servidor”: a lista chega 800 ms depois da pausa na digitação. */
function ServerSearchDemo() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (query === "") {
      setItems([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      const term = query.toLowerCase();
      setItems(catalog.filter((item) => String(item.label).toLowerCase().includes(term)));
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [query]);
  return (
    <SearchField
      label="Buscar produtos"
      hint="As sugestões vêm da API depois da pausa na digitação."
      onQueryChange={setQuery}
      loading={loading}
      items={items}
      onSubmit={fn()}
    />
  );
}

export const Carregando = meta.story({
  name: "Carregando do servidor",
  render: () => <ServerSearchDemo />,
  parameters: {
    docs: {
      description: {
        story:
          "Com `loading`, o traço anda na moldura e, sem itens ainda, o painel diz “Buscando…”; os itens antigos ficam até os novos chegarem.",
      },
    },
  },
});

export const SemSugestoes = meta.story({
  name: "Sem sugestões",
  args: { items: [], defaultValue: "garrafa de vidro" },
  parameters: {
    docs: {
      description: {
        story:
          "Sem sugestão para o texto e com `onSubmit`, o painel convida ao Enter: “Nenhuma sugestão. Aperte Enter para buscar…”.",
      },
    },
  },
});

const manyOrders = Array.from({ length: 60 }, (_, index) => {
  const number = 4810 + index;
  return {
    id: `pedido-${number}`,
    label: `Pedido #${number}`,
    textValue: `Pedido ${number}`,
    description: `Cliente ${["Mercado Bom Preço", "Padaria Central", "Hortifruti Vila Nova"][index % 3]} · ${3 + (index % 9)} itens`,
  } satisfies SearchItem;
});

export const MuitosItens = meta.story({
  name: "Muitos itens",
  args: {
    label: "Buscar pedidos",
    placeholder: "Número ou cliente",
    items: manyOrders,
    filter: true,
    openOnFocus: true,
  },
  parameters: {
    docs: {
      description: {
        story: "60 sugestões: a lista rola dentro do painel, na altura disponível.",
      },
    },
  },
});

export const TextoLongo = meta.story({
  name: "Texto longo e rodapé",
  args: {
    label: "Buscar tarefas",
    openOnFocus: true,
    items: [
      {
        id: "t-1",
        label:
          "Conferir as notas fiscais de entrada do fornecedor de embalagens antes do fechamento do mês",
        description: "Financeiro · vence sexta-feira · responsável: equipe de contas a pagar",
        media: <UtensilsCrossed aria-hidden className="size-4" />,
      },
      {
        id: "t-2",
        label: "Reagendar a entrega do pedido #4821 para o período da tarde",
        description: "Logística · o cliente pediu depois das 14h",
      },
      {
        id: "t-3",
        label: "Atualizar o estoque",
        description: "Estoque",
        disabled: "Sem permissão para editar o estoque",
      },
    ],
    popupFooter: ({ value }: { value: string }) => (
      <Button size="sm" variant="text" className="ml-auto">
        {value ? `Ver todos os resultados de “${value}”` : "Ver todas as tarefas"}
      </Button>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          "Rótulo e descrição longos quebram linha; a sugestão desabilitada diz o motivo; o rodapé fica fixo sob a lista e entra no Tab.",
      },
    },
  },
});

export const Desabilitado = meta.story({
  args: {
    disabled: true,
    defaultValue: "caneca",
    hint: "A busca volta quando a sincronização do catálogo terminar.",
  },
});

export const SomenteLeitura = meta.story({
  name: "Somente leitura",
  args: { readonly: true, defaultValue: "caneca esmaltada" },
});

export const NoCelular = meta.story({
  name: "No celular",
  args: { label: "Buscar no catálogo", items: catalog, filter: true, density: "comfortable" },
  globals: { viewport: { value: "celular", isRotated: false } },
  parameters: {
    docs: {
      description: {
        story:
          "Abaixo de `md`, a moldura e cada sugestão têm 44px de altura mínima, e o Limpar, 44px de toque.",
      },
    },
  },
});
