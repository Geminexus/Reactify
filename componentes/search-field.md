# SearchField

Busca de texto livre com sugestões: Enter busca o que foi digitado, e as sugestões são atalhos (link, ação ou preencher e buscar).

```tsx
import { SearchField } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` | `ReactNode` | — | Rótulo visível. Sem ele, o nome acessível é `messages.search` ("Buscar"). |
| `open` | `boolean` | — | Painel aberto (controlado); abre de fato só com algo a mostrar. |
| `openOnFocus` | `boolean` | — | Abre ao receber foco (pelo Tab também). Padrão `false`: abre no toque, na digitação e na ↓. |
| `variant` | `FieldVariant` | `"outlined"` | Estilo da moldura: `outlined` tem o fio em volta; `filled`, fundo tingido e o fio só embaixo; `tonal`, fundo tingido, fio apagado em volta e o raio inteiro (`rounded: "full"` dá a pílula preenchida); `solo`, fundo tingido sem fio (a borda só no foco e no erro); `underlined`, só o fio de baixo (sem fundo, sombra nem raio: o `rounded` é ignorado, com aviso em dev). |
| `density` | `Responsive<KitDensity>` | — | Altura da moldura; `default` é 44px no celular e 36px a partir de `md`. Sem a prop nem padrão (`KitDefaults`, chave `Field`), segue a densidade da subárvore (`data-density` num ancestral; `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS no escopo em vigor (tela ou contêiner). A altura de cada densidade é token (`--density-<densidade>-field-height`): o tema do app a troca no CSS, sem prop (um campo de toque também na tela larga). @example <TextField name="sku" label="SKU" density={{ base: "compact", md: "default" }} /> |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do campo (`sm`); no `filled`, só nos cantos de cima. |
| `id` | `string` | — | `id` do controle; sem ele, um gerado (`useId`). |
| `defaultValue` | `string \| null` | — | Valor inicial do modo não controlado; `null` e `undefined` valem como vazio. |
| `className` | `string` | — | Classes da raiz do campo. |
| `popupHeader` | `FieldPopupContent` | — | Fixo no topo do painel, acima da lista (que rola): um título, uma ação ("Limpar recentes"). Com Tab, o foco vai do campo às ações dele; Esc ou Shift+Tab voltam ao campo. |
| `popupFooter` | `FieldPopupContent` | — | Fixo no pé do painel, abaixo da lista. Mesmo teclado do `popupHeader`. |
| `backdrop` | `"content" \| "none"` | `"none"` | O fundo com o painel aberto. `"content"` escurece e desfoca só o conteúdo do `AppShell` em volta (o `main`); as barras e as gavetas ficam nítidas, e o toque no fundo só fecha o painel. Vale com o campo fora do conteúdo (na `AppBar`); sem casca, não desenha nada. Padrão: `"none"`. |
| `classNames` | `Partial<Record<"prefix" \| "popup" \| "option" \| "group" \| "popupHeader" \| "popupFooter" \| "empty" \| "media" \| "remove" \| "backdrop" \| "control" \| "counter" \| "label" \| "hint" \| "box" \| "suffix" \| "error", string>>` | — | Classes por parte: as da moldura (`fieldParts`, chave `Field` nos padrões) e as próprias do tipo (`selectFieldParts` e afins, com a chave do campo). Somam às do kit e às dos padrões; no conflito, vence a da config. |
| `ref` | `Ref<HTMLElement>` | — | Chega ao controle: o foco no primeiro erro (`Controller`) usa. |
| `hint` | `ReactNode` | — | Texto de apoio sob o campo; entra na descrição acessível do controle. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `error` | `string \| readonly string[]` | — | Erro à vista; `""` e `[]` contam como sem erro. Com lista, o primeiro aparece e os demais vão ao selo "+N". |
| `prependIcon` | `ReactNode` | — | Ícone antes do controle, dentro da moldura. Decorativo. |
| `appendIcon` | `ReactNode` | — | Ícone depois do controle, dentro da moldura. Decorativo. |
| `slots` | `{ prependInner?: ReactNode; appendInner?: ReactNode; }` | — | Conteúdo interativo dentro da moldura (um botão "Copiar" ou "Buscar CEP", um seletor de unidade). `prependInner` fica depois do `prependIcon`, antes do controle; `appendInner` fica depois do controle (e do "Limpar"), antes do `appendIcon`. Clicar num botão ou campo deles não move o foco para o controle. Diferente dos ícones, não é decorativo: dê nome acessível ao que for interativo. |
| `loading` | `boolean` | — | Carregando (opções, validação no servidor): um traço percorre a borda da moldura e o controle fica `aria-busy`. O campo segue editável. |
| `clearable` | `boolean` | — | Botão "Limpar" dentro da moldura, antes do `appendIcon`, só quando há valor (e o campo não é `readonly`). Limpa pelo formulário (validação e estado de alterado acompanham) e devolve o foco ao controle. O padrão do app vem da chave `Field` do `KitDefaults` (`clearable`); a config do campo vence, inclusive com `false`. |
| `defaultOpen` | `boolean` | `false` | A lista (no `date`, o calendário) começa aberta ao montar; depois, abre e fecha como sempre. Não abre com `readonly` nem `disabled`. Padrão `false`. |
| `debounce` | `number` | — | Pausa, em ms, antes do `onQueryChange`. Padrão: `KitDefaults.SearchField.debounce` (250). |
| `emptyText` | `ReactNode` | — | O texto do painel sem sugestões (nada achado, a busca delas que falhou), no lugar do convite ao Enter. Com ele, o painel abre também sem `onSubmit`. O "Buscando…" do `loading` vence. |
| `value` | `string \| null` | — | Valor controlado. A presença da prop decide o modo; `null` e `undefined` valem como vazio. |
| `disabled` | `boolean` | — |  |
| `readonly` | `boolean` | — |  |
| `required` | `boolean` | — | Liga o `aria-required` e a marca do rótulo; não valida nada sozinho. |
| `name` | `string` | — | `name` do controle; sem ele, o `id`. |
| `slotProps` | `SlotProps<SearchFieldSlotProps>` | — | Props das subpeças do kit que o campo desenha (`FieldSlotProps`; no `autocomplete`, `AutocompleteFieldSlotProps`). Somam às do kit; no conflito, vence a da config. @example slotProps: { popover: { align: "start" } } |
| `width` | `Responsive<string>` | — | Largura do campo (rótulo, moldura, ajuda e erro): `"full"` (padrão, a linha toda), `"auto"` (o tamanho natural do controle, para uma fileira ou barra), um token de espaço (`"64"`, 64 × `--spacing`) ou um valor CSS (`"16rem"`, `"40%"`, `"var(--busca)"`). Por breakpoint (`{ base: "full", md: "auto" }`), no escopo em vigor (tela ou contêiner); abaixo do primeiro breakpoint dado, a linha toda. No `FormBuilder`, a largura é a do `colSpan`. @example <SelectField label="Ver como" labelPlacement="inline" width="auto" options={papeis} /> |
| `labelPlacement` | `Responsive<FieldLabelPlacement>` | — | Onde fica o rótulo: `top` (padrão) acima do controle; `hidden` só para o leitor de tela (a busca em pílula, o campo de uma barra), e o controle segue com o nome; `inline` ao lado do controle, na mesma linha (barra de filtros). A ajuda e o erro seguem embaixo. Por breakpoint (`{ base: "hidden", md: "inline" }`), resolvido por CSS no escopo em vigor (tela ou contêiner); o `data-label-placement` leva o valor do `base`. Padrão do app pela chave `Field` do `KitDefaults`. @example <SearchField label="Buscar músicas" labelPlacement="hidden" /> |
| `placeholder` | `string` | — |  |
| `items` | `readonly T[]` | — | Sugestões. Texto puro serve como sugestão de busca. |
| `renderItem` | `(item: T, state: SearchItemState) => ReactNode` | — | Desenha o conteúdo de cada sugestão; o papel de opção e o teclado seguem do campo. |
| `itemProps` | `(item: T) => SearchItemNativeProps` | — | Atributos e eventos de cada sugestão. |
| `filter` | `boolean \| ((item: T, query: string) => boolean)` | — | `false` (padrão): os itens como vieram. `true`: o kit filtra pelo texto, sem caixa nem acento. |
| `render` | `(item: T) => SearchItem` | — | Converte o registro do app na sugestão (o mesmo conversor da `List`). |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSubmit` | `(text: string) => void` | Enter sem sugestão destacada, com o texto aparado e não vazio. Com ele, o Enter não envia o `<form>` em volta. |
| `onOpenChange` | `(open: boolean) => void` | Chamado a cada pedido de abrir ou fechar (digitação, ↓, Esc, clique fora). Relata o pedido, não o aberto de fato (que sai em `data-open` na moldura): o painel sem nada a mostrar fica fechado mesmo com o pedido de abrir. O Limpar pede abrir (mostra o painel do campo vazio, como as buscas recentes), mesmo depois de um Esc; o clique nele pode emitir `false` (o foco que sai do input) e logo `true`. |
| `onBlur` | `() => void` |  |
| `onChange` | `(value: string) => void` | Chamado a cada mudança, com o valor novo (nos dois modos). Nos campos que podem esvaziar (número, moeda, escolha), limpar entrega `undefined`, como o `FormBuilder` e o `.optional()` do schema esperam. |
| `onQueryChange` | `(query: string) => void` | O texto para buscar sugestões, depois da pausa na digitação. Texto vazio (e o Limpar) sai na hora; Enter cancela o pendente. |
| `onSelect` | `(item: T) => void` | Escolha de uma sugestão sem `href`. Sem ele, a sugestão preenche o campo e vai ao `onSubmit`. |
| `onItemRemove` | `(item: T) => void` | Tirar uma sugestão com `removable` (o X da linha ou a tecla Delete); o app a tira de `items`. |

### Slots

- `slots.prependInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`
- `slots.appendInner`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode>`

### Partes

- `classNames.popup`
  - `data-empty`: O painel está sem sugestões (o vazio, o “Buscando…” ou só o cabeçalho e o rodapé).
- `classNames.popupHeader`
- `classNames.popupFooter`
- `classNames.group`
- `classNames.option`
  - `data-disabled`: A sugestão não se escolhe (`disabled`).
- `classNames.media`
- `classNames.remove`
- `classNames.empty`
- `classNames.backdrop`
  - `data-open`: O painel de sugestões está aberto.
- `classNames.prefix`
- `classNames.control`
- `classNames.counter`
- `classNames.label`
- `classNames.hint`
- `classNames.box`
  - `data-open`: O painel de sugestões está aberto.
- `classNames.suffix`
- `classNames.error`

Tipos do kit citados: [FieldLabelPlacement](https://geminexus.github.io/Reactify/api/tipos/FieldLabelPlacement.md), [FieldPopupContent](https://geminexus.github.io/Reactify/api/tipos/FieldPopupContent.md), [FieldVariant](https://geminexus.github.io/Reactify/api/tipos/FieldVariant.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SearchFieldSlotProps](https://geminexus.github.io/Reactify/api/tipos/SearchFieldSlotProps.md), [SearchItem](https://geminexus.github.io/Reactify/api/tipos/SearchItem.md), [SearchItemNativeProps](https://geminexus.github.io/Reactify/api/tipos/SearchItemNativeProps.md), [SearchItemState](https://geminexus.github.io/Reactify/api/tipos/SearchItemState.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Peças

### Highlight

O termo em destaque fora do campo, sem caixa nem acento: “cafe” marca “Café”. Para outro desenho, `highlightMatch` de `helpers` devolve os trechos.

```tsx title="destaque.tsx"
import { useState } from "react";
import { Highlight, TextField } from "@geminexus/reactify";

import { catalog } from "./catalogo";

// O termo em destaque fora do campo de busca: sem caixa nem acento ("cafe"
// marca "Café"), com o texto inteiro para o leitor de tela.
function HighlightedList() {
  const [query, setQuery] = useState("ca");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <TextField label="Filtrar" value={query} onChange={(next) => setQuery(next ?? "")} />
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-body">
        {catalog.map((hit) => (
          <li key={hit.id}>
            <Highlight text={hit.name} query={query} />
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```ts title="catalogo.ts"
/** Um produto ou uma marca do catálogo, como a API de sugestões devolve. */
export interface CatalogHit {
  id: string;
  kind: "product" | "brand";
  name: string;
  /** Categoria do produto ou número de produtos da marca. */
  detail: string;
  stock?: number;
}

export const catalog: CatalogHit[] = [
  { id: "101", kind: "product", name: "Caneca esmaltada 350 ml", detail: "Cozinha", stock: 42 },
  { id: "102", kind: "product", name: "Caneca térmica com tampa", detail: "Cozinha", stock: 8 },
  { id: "103", kind: "product", name: "Cafeteira italiana 6 xícaras", detail: "Cozinha", stock: 0 },
  {
    id: "204",
    kind: "product",
    name: "Luminária de mesa articulada",
    detail: "Escritório",
    stock: 7,
  },
  { id: "205", kind: "product", name: "Organizador de gaveta", detail: "Escritório", stock: 25 },
  { id: "301", kind: "product", name: "Vaso autoirrigável", detail: "Jardim", stock: 12 },
  { id: "ceramica-sol", kind: "brand", name: "Cerâmica Sol", detail: "18 produtos" },
  { id: "casa-cafe", kind: "brand", name: "Casa Café", detail: "6 produtos" },
];

/** A busca da API, sem caixa nem acento, com até 8 resultados. */
export function searchCatalog(query: string): CatalogHit[] {
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const term = normalize(query);
  return catalog.filter((hit) => normalize(hit.name).includes(term)).slice(0, 8);
}
```

[API do Highlight](https://geminexus.github.io/Reactify/api/Highlight.md)

## Guia

### Props

#### Sugestões do servidor

O app busca as sugestões: `onQueryChange` sai depois da pausa na digitação (`debounce`, padrão do `KitDefaults.SearchField`), `loading` liga o traço e o “Buscando…”, e `items` traz o resultado. Com `render`, o registro da API vira a sugestão (rótulo, descrição, `media`, `href` e `group`); o termo sai destacado no rótulo. Enter sem sugestão destacada chama `onSubmit` com o texto. A sugestão com `href` é o link e fecha o painel; sem `href`, vai ao `onSelect(item)`; sem `onSelect`, preenche o campo e vai ao `onSubmit`. O texto digitado nunca é reescrito ao fechar o painel. `emptyText` troca o texto do painel sem sugestões: use-o também quando a busca delas falha.

```tsx title="sugestoes.tsx"
import { useEffect, useState } from "react";
import { Avatar, SearchField } from "@geminexus/reactify";
import { Package } from "lucide-react";

import { searchCatalog, type CatalogHit } from "./catalogo";

// As sugestões vêm da "API" 600 ms depois da pausa na digitação; Enter busca o
// texto, e cada sugestão leva à página do produto ou da marca.
function CatalogSearch() {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<CatalogHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState<string>();

  useEffect(() => {
    if (query === "") {
      setHits([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      setHits(searchCatalog(query));
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SearchField
        label="Buscar no catálogo"
        placeholder="Produto ou marca"
        onQueryChange={setQuery}
        loading={loading}
        items={hits}
        render={(hit) => ({
          id: hit.id,
          label: hit.name,
          description:
            hit.kind === "brand"
              ? hit.detail
              : `${hit.detail} · ${hit.stock ? `${hit.stock} em estoque` : "sem estoque"}`,
          media:
            hit.kind === "brand" ? (
              <Avatar name={hit.name} size="sm" alt="" />
            ) : (
              <Package aria-hidden />
            ),
          href: hit.kind === "brand" ? `#marcas/${hit.id}` : `#produtos/${hit.id}`,
          group: hit.kind === "brand" ? "Marcas" : "Produtos",
        })}
        onSubmit={setSearched}
      />
      <p className="m-0 text-meta text-muted-foreground">
        {searched
          ? `Buscou “${searched}”.`
          : "Digite “ca” e aperte Enter, ou escolha uma sugestão."}
      </p>
    </div>
  );
}
```

```ts title="catalogo.ts"
/** Um produto ou uma marca do catálogo, como a API de sugestões devolve. */
export interface CatalogHit {
  id: string;
  kind: "product" | "brand";
  name: string;
  /** Categoria do produto ou número de produtos da marca. */
  detail: string;
  stock?: number;
}

export const catalog: CatalogHit[] = [
  { id: "101", kind: "product", name: "Caneca esmaltada 350 ml", detail: "Cozinha", stock: 42 },
  { id: "102", kind: "product", name: "Caneca térmica com tampa", detail: "Cozinha", stock: 8 },
  { id: "103", kind: "product", name: "Cafeteira italiana 6 xícaras", detail: "Cozinha", stock: 0 },
  {
    id: "204",
    kind: "product",
    name: "Luminária de mesa articulada",
    detail: "Escritório",
    stock: 7,
  },
  { id: "205", kind: "product", name: "Organizador de gaveta", detail: "Escritório", stock: 25 },
  { id: "301", kind: "product", name: "Vaso autoirrigável", detail: "Jardim", stock: 12 },
  { id: "ceramica-sol", kind: "brand", name: "Cerâmica Sol", detail: "18 produtos" },
  { id: "casa-cafe", kind: "brand", name: "Casa Café", detail: "6 produtos" },
];

/** A busca da API, sem caixa nem acento, com até 8 resultados. */
export function searchCatalog(query: string): CatalogHit[] {
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const term = normalize(query);
  return catalog.filter((hit) => normalize(hit.name).includes(term)).slice(0, 8);
}
```

#### No formulário

No `FormBuilder`, `type: "search"` guarda o texto e o Enter sem sugestão destacada envia o formulário. A sugestão escolhida (texto, sem `onSelect`) preenche o campo; o envio segue com o botão ou o Enter.

```tsx title="formulario.tsx"
import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ term: z.string({ error: "Digite o que buscar." }).min(2) });

// No `FormBuilder`, `type: "search"` guarda o texto; o Enter sem sugestão
// destacada envia o formulário, e a sugestão escolhida preenche o campo.
function OrderSearchForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      fields={[
        {
          name: "term",
          type: "search",
          label: "Buscar pedidos",
          placeholder: "Número, cliente ou produto",
          items: ["Mercado Bom Preço", "Padaria Central", "Hortifruti Vila Nova"],
          filter: true,
        },
      ]}
      submitLabel="Buscar"
      onSubmit={(values) => {
        toast.success(`Buscando “${values.term}”`);
      }}
    />
  );
}
```

#### Cabeçalho e rodapé do painel

`popupHeader` e `popupFooter` ficam fixos em volta da lista e entram no Tab depois do campo. Em função, recebem `{ value, close, clear, focusInput }` para agir no campo. A sugestão com `removable` ganha um X, e a tecla Delete tira a destacada: as duas chamam `onItemRemove(item)`, e o app a tira de `items`. Aqui, com o campo vazio, as buscas recentes e o “Limpar histórico”, no sublinhado (`variant="underlined"`) com o rótulo só para o leitor de tela.

```tsx title="recentes.tsx"
import { useState } from "react";
import { Button, SearchField, type SearchItem } from "@geminexus/reactify";

import { searchCatalog } from "./catalogo";

// Com o campo vazio, o painel abre no foco com as buscas recentes; o Tab
// leva ao "Limpar" do cabeçalho, que pede confirmação na mesma linha.
function RecentSearches() {
  const [text, setText] = useState("");
  const [recent, setRecent] = useState(["caneca térmica", "luminária", "vaso"]);
  const [confirming, setConfirming] = useState(false);
  const empty = text.trim() === "";
  // Vazio: as buscas recentes, num grupo; com texto, os nomes do catálogo.
  const items: (SearchItem | string)[] = empty
    ? recent.map((term) => ({ id: term, label: term, group: "Buscas recentes", removable: true }))
    : searchCatalog(text).map((hit) => hit.name);

  return (
    <SearchField
      className="w-full max-w-md"
      label="Buscar no catálogo"
      classNames={{ label: "sr-only" }}
      variant="underlined"
      openOnFocus
      value={text}
      onChange={(next) => setText(next ?? "")}
      items={items}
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
```

```ts title="catalogo.ts"
/** Um produto ou uma marca do catálogo, como a API de sugestões devolve. */
export interface CatalogHit {
  id: string;
  kind: "product" | "brand";
  name: string;
  /** Categoria do produto ou número de produtos da marca. */
  detail: string;
  stock?: number;
}

export const catalog: CatalogHit[] = [
  { id: "101", kind: "product", name: "Caneca esmaltada 350 ml", detail: "Cozinha", stock: 42 },
  { id: "102", kind: "product", name: "Caneca térmica com tampa", detail: "Cozinha", stock: 8 },
  { id: "103", kind: "product", name: "Cafeteira italiana 6 xícaras", detail: "Cozinha", stock: 0 },
  {
    id: "204",
    kind: "product",
    name: "Luminária de mesa articulada",
    detail: "Escritório",
    stock: 7,
  },
  { id: "205", kind: "product", name: "Organizador de gaveta", detail: "Escritório", stock: 25 },
  { id: "301", kind: "product", name: "Vaso autoirrigável", detail: "Jardim", stock: 12 },
  { id: "ceramica-sol", kind: "brand", name: "Cerâmica Sol", detail: "18 produtos" },
  { id: "casa-cafe", kind: "brand", name: "Casa Café", detail: "6 produtos" },
];

/** A busca da API, sem caixa nem acento, com até 8 resultados. */
export function searchCatalog(query: string): CatalogHit[] {
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const term = normalize(query);
  return catalog.filter((hit) => normalize(hit.name).includes(term)).slice(0, 8);
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `↓` `↑` | Abre o painel e anda entre as sugestões. |
| `Enter` | Sem sugestão destacada, busca o texto; com uma destacada, a escolhe. |
| `Delete` | Com uma sugestão `removable` destacada e o cursor no fim do texto, tira a sugestão da lista. |
| `Esc` | Fecha o painel; com ele fechado, apaga o texto. |
| `Tab` | Com `popupHeader` ou `popupFooter`, vai às ações do painel aberto; senão, sai do campo e fecha o painel. |

- O campo é um `combobox` de `type="search"`; sem `label`, o nome é “Buscar”. A lista é um `listbox`, e cada grupo, um `group` com o nome dele.
- A sugestão desabilitada com texto em `disabled` lê o motivo como descrição.
- A contagem de sugestões é anunciada depois da pausa na digitação; o “Buscando…” e o vazio ficam numa região de status do painel.
- As sugestões têm 44px de altura mínima abaixo de `md` e 32px a partir dele; com `density="comfortable"` no campo, ficam mais altas.
- O X da sugestão `removable` é para o ponteiro e o toque; o leitor de tela recebe o atalho Delete na opção, e a nova contagem é anunciada. Num aparelho só de toque, com leitor de tela, dê também um “Limpar” no `popupHeader`.
- `backdrop="content"` desfoca só o conteúdo do `AppShell` em volta, com o campo na `AppBar`; o toque no fundo fecha o painel sem acionar o que está por baixo.
- `onOpenChange` relata o pedido de abrir ou fechar; o aberto de fato sai em `data-open` na moldura (o painel sem nada a mostrar fica fechado).

## Quando usar e quando não usar

Use quando o texto digitado é a busca (Enter procura) e as sugestões são atalhos.

- Para escolher um valor de uma lista, use o **AutocompleteField**.
- Para buscar ações e páginas do app num atalho de teclado, use a **CommandPalette**.
- Para filtrar uma tabela, use os **TableFilters**.

## Veja também

- [AutocompleteField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md#autocomplete-field)
- [CommandPalette](https://geminexus.github.io/Reactify/componentes/command-palette.md)
- [TableFilters](https://geminexus.github.io/Reactify/componentes/table-filters.md)
