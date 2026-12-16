import { Highlight, SearchField, type FieldVariant, type KitDensity } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import catalogo from "../../../examples/search-field/catalogo.ts?raw";
import destaque from "../../../examples/search-field/destaque.example.tsx?raw";
import formulario from "../../../examples/search-field/formulario.example.tsx?raw";
import recentes from "../../../examples/search-field/recentes.example.tsx?raw";
import sugestoes from "../../../examples/search-field/sugestoes.example.tsx?raw";

const suggestions = ["caneca esmaltada", "caneca térmica", "cafeteira italiana", "jogo de facas"];

// O Uso desenha a busca com sugestões em texto, filtradas pelo kit.
function ProductSearch(props: {
  variant?: FieldVariant;
  density?: KitDensity;
  loading?: boolean;
  readonly?: boolean;
  disabled?: boolean;
}) {
  return (
    <SearchField
      {...props}
      className="w-72 max-w-full"
      label="Buscar produtos"
      items={suggestions}
      filter
      onSubmit={() => {}}
    />
  );
}

export default defineComponentDoc({
  name: "SearchField",
  slug: "search-field",
  category: "formulario",
  summary:
    "Busca de texto livre com sugestões: Enter busca o que foi digitado, e as sugestões são atalhos (link, ação ou preencher e buscar).",
  thumbnail: <SearchField className="w-72" label="Buscar no catálogo" defaultValue="caneca" />,
  thumbnailScale: 0.75,
  usage: {
    component: ProductSearch,
    codeProps: {
      label: '"Buscar produtos"',
      items: "suggestions",
      filter: "true",
      onSubmit: "(text) => navigate(`/busca?q=${encodeURIComponent(text)}`)",
    },
    controls: [
      { prop: "variant", kind: "segment", options: ["outlined", "filled", "underlined"] },
      {
        prop: "density",
        kind: "segment",
        options: ["compact", "default", "comfortable"],
        initial: "default",
      },
      { prop: "loading", kind: "switch" },
      { prop: "readonly", kind: "switch" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["SearchField"],
  members: [
    {
      name: "Highlight",
      text: "O termo em destaque fora do campo, sem caixa nem acento: “cafe” marca “Café”. Para outro desenho, `highlightMatch` de `helpers` devolve os trechos.",
      example: exampleRef("search-field-destaque", {
        "destaque.tsx": destaque,
        "catalogo.ts": catalogo,
      }),
      thumbnail: (
        <p className="m-0 w-60 text-body">
          <Highlight text="Caneca esmaltada 350 ml" query="cane" />
        </p>
      ),
      thumbnailScale: 0.9,
    },
  ],
  guide: {
    props: [
      {
        title: "Sugestões do servidor",
        text: "O app busca as sugestões: `onQueryChange` sai depois da pausa na digitação (`debounce`, padrão do `KitDefaults.SearchField`), `loading` liga o traço e o “Buscando…”, e `items` traz o resultado. Com `render`, o registro da API vira a sugestão (rótulo, descrição, `media`, `href` e `group`); o termo sai destacado no rótulo. Enter sem sugestão destacada chama `onSubmit` com o texto. A sugestão com `href` é o link e fecha o painel; sem `href`, vai ao `onSelect(item)`; sem `onSelect`, preenche o campo e vai ao `onSubmit`. O texto digitado nunca é reescrito ao fechar o painel. `emptyText` troca o texto do painel sem sugestões: use-o também quando a busca delas falha.",
        example: exampleRef("search-field-sugestoes", {
          "sugestoes.tsx": sugestoes,
          "catalogo.ts": catalogo,
        }),
      },
      {
        title: "No formulário",
        text: 'No `FormBuilder`, `type: "search"` guarda o texto e o Enter sem sugestão destacada envia o formulário. A sugestão escolhida (texto, sem `onSelect`) preenche o campo; o envio segue com o botão ou o Enter.',
        example: exampleRef("search-field-formulario", {
          "formulario.tsx": formulario,
        }),
      },
      {
        title: "Cabeçalho e rodapé do painel",
        text: '`popupHeader` e `popupFooter` ficam fixos em volta da lista e entram no Tab depois do campo. Em função, recebem `{ value, close, clear, focusInput }` para agir no campo. A sugestão com `removable` ganha um X, e a tecla Delete tira a destacada: as duas chamam `onItemRemove(item)`, e o app a tira de `items`. Aqui, com o campo vazio, as buscas recentes e o “Limpar histórico”, no sublinhado (`variant="underlined"`) com o rótulo só para o leitor de tela.',
        example: exampleRef("search-field-recentes", {
          "recentes.tsx": recentes,
          "catalogo.ts": catalogo,
        }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["↓", "↑"], action: "Abre o painel e anda entre as sugestões." },
      {
        keys: ["Enter"],
        action: "Sem sugestão destacada, busca o texto; com uma destacada, a escolhe.",
      },
      {
        keys: ["Delete"],
        action:
          "Com uma sugestão `removable` destacada e o cursor no fim do texto, tira a sugestão da lista.",
      },
      { keys: ["Esc"], action: "Fecha o painel; com ele fechado, apaga o texto." },
      {
        keys: ["Tab"],
        action:
          "Com `popupHeader` ou `popupFooter`, vai às ações do painel aberto; senão, sai do campo e fecha o painel.",
      },
    ],
    notes: [
      'O campo é um `combobox` de `type="search"`; sem `label`, o nome é “Buscar”. A lista é um `listbox`, e cada grupo, um `group` com o nome dele.',
      "A sugestão desabilitada com texto em `disabled` lê o motivo como descrição.",
      "A contagem de sugestões é anunciada depois da pausa na digitação; o “Buscando…” e o vazio ficam numa região de status do painel.",
      'As sugestões têm 44px de altura mínima abaixo de `md` e 32px a partir dele; com `density="comfortable"` no campo, ficam mais altas.',
      "O X da sugestão `removable` é para o ponteiro e o toque; o leitor de tela recebe o atalho Delete na opção, e a nova contagem é anunciada. Num aparelho só de toque, com leitor de tela, dê também um “Limpar” no `popupHeader`.",
      '`backdrop="content"` desfoca só o conteúdo do `AppShell` em volta, com o campo na `AppBar`; o toque no fundo fecha o painel sem acionar o que está por baixo.',
      "`onOpenChange` relata o pedido de abrir ou fechar; o aberto de fato sai em `data-open` na moldura (o painel sem nada a mostrar fica fechado).",
    ],
  },
  related: ["AutocompleteField", "CommandPalette", "TableFilters"],
  whenToUse:
    "Use quando o texto digitado é a busca (Enter procura) e as sugestões são atalhos.\n\n- Para escolher um valor de uma lista, use o **AutocompleteField**.\n- Para buscar ações e páginas do app num atalho de teclado, use a **CommandPalette**.\n- Para filtrar uma tabela, use os **TableFilters**.",
});
