# Utilitários

Máscaras, regras, formatação, breakpoints, motor de dados e os hooks que o kit usa por dentro, públicos em helpers para a peça própria do app.

O que o kit usa por dentro e serve ao app sai de um lugar só: `@geminexus/reactify/helpers` (e a raiz do pacote). O que não está lá é interno e pode mudar sem aviso.

| Área                                                                                         | O que tem                                                                                                                           |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Máscaras                                                                                     | `applyMask`, `unmask`, `maskPresets`                                                                                                |
| [Validação](https://geminexus.github.io/Reactify/recursos/validacao.md)                      | `rules`, `createKitErrorMap`                                                                                                        |
| [Formatação](https://geminexus.github.io/Reactify/recursos/idioma-e-formatacao.md)           | `useFormat`, `formatNumber`, `formatDate`, `formatCount`, `formatBytes`, `formatPlural`, `formatMoney`, `parseMoney`, `compareText` |
| Datas digitadas                                                                              | `dateInputFormat`, `formatDateInput`, `parseDateInput`, `toLocalDate`                                                               |
| [Breakpoints](https://geminexus.github.io/Reactify/recursos/breakpoints-e-responsividade.md) | `useDisplay`, `useBreakpoint`, `useContainerDisplay`, `useResponsiveValue`, `useResponsiveClasses`, `hideClass`…                    |
| Motor de dados                                                                               | `useCollection` e as funções puras (`queryItems`, `sortItems`…)                                                                     |
| Estado e edição                                                                              | `useControllableState`, `useDraft`, `useUnsavedChanges`, `useSingleValue`                                                           |
| Interação                                                                                    | `useCopy`, `useAnnounce`, `useDebouncedValue`, `useDebouncedCallback`, `useHaptic`, `haptic`                                        |
| Medida e rota                                                                                | `useElementMeasure`, `useHideClass`, `matchActivePath`, `isExternalHref`, `createLinkRenderer`, `splitHref`                         |
| Erro e navegação                                                                             | `errorStatus`, `errorDetail`, `findActiveNavId`                                                                                     |
| Classes e movimento                                                                          | `cn`, `listItemPresence`                                                                                                            |
| Rolagem e casca                                                                              | `useInView`, `useShellGeometry`                                                                                                     |
| Nome e rede                                                                                  | `initials`, `useOnline`                                                                                                             |
| Cor                                                                                          | `parseColor`, `formatColor`, `colorContrast`                                                                                        |

## Máscaras

`applyMask(valor, preset)` formata e `unmask(valor, preset)` devolve só o que caiu nos tokens. Os presets são `cpf`, `cnpj`, `phone` e `cep`; o CNPJ aceita letras nas 12 primeiras posições e as põe em maiúscula. O campo de texto usa o mesmo preset em `mask`.

### Os quatro presets

```tsx title="mascaras.tsx"
import {
  ButtonToggle,
  TextField,
  applyMask,
  maskPresets,
  unmask,
  type MaskPreset,
} from "@geminexus/reactify";
import { useState } from "react";

const presetLabels = {
  cpf: "CPF",
  cnpj: "CNPJ",
  phone: "Telefone",
  cep: "CEP",
} satisfies Record<MaskPreset, string>;

// Um valor de amostra por preset; o CNPJ alfanumérico mostra as letras em maiúscula.
const samples = {
  cpf: "52998224725",
  cnpj: "12abc34501de35",
  phone: "31987654321",
  cep: "30130100",
} satisfies Record<MaskPreset, string>;

function MaskHelpers() {
  const [preset, setPreset] = useState<MaskPreset>("cnpj");
  const [typed, setTyped] = useState<string | undefined>(samples.cnpj);
  const value = typed ?? "";
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ButtonToggle
        label="Preset"
        mandatory
        value={[preset]}
        onValueChange={([next]) => {
          if (!next) return;
          setPreset(next as MaskPreset);
          setTyped(samples[next as MaskPreset]);
        }}
        items={maskPresets.map((item) => ({ value: item, label: presetLabels[item] }))}
      />
      <TextField label="Texto digitado" value={typed} onChange={setTyped} />
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-muted-foreground">applyMask</dt>
        <dd className="m-0 font-mono">{applyMask(value, preset)}</dd>
        <dt className="text-muted-foreground">unmask</dt>
        <dd className="m-0 font-mono">{unmask(value, preset)}</dd>
      </dl>
    </div>
  );
}
```

## Motor de dados

`useCollection(itens, opções)` busca, ordena e pagina em memória: é o mesmo motor do modo cliente da `DataTable`. A `List` só mostra; o app compõe o motor com os campos, a `List` e a `Pagination`. A busca ignora caixa e acento ("cafe" acha "Café").

### Catálogo com busca, ordem e página

```tsx title="catalogo.tsx"
import {
  Col,
  List,
  Pagination,
  Row,
  SelectField,
  TextField,
  useCollection,
  useFormat,
} from "@geminexus/reactify";

import { catalog, type Product } from "./produtos";

// Fora do render: o mesmo objeto a cada render.
const catalogOptions = {
  // "Mais vendidos" não é um campo: é uma ordem própria do catálogo.
  sortBy: { bestSellers: (a: Product, b: Product) => b.sold - a.sold },
  search: { keys: ["name", "category"] },
  defaultState: { pageSize: 6, sort: { id: "bestSellers", desc: false } },
} as const;

const sorts = [
  { value: "bestSellers", label: "Mais vendidos" },
  { value: "price", label: "Menor preço" },
  { value: "name", label: "Nome (A–Z)" },
];

function ProductCatalog() {
  const { formatNumber, formatCount } = useFormat();
  const products = useCollection(catalog, catalogOptions);
  return (
    <div className="flex w-full flex-col gap-4">
      <Row gap="sm">
        <Col cols={12} sm={8}>
          <TextField
            label="Buscar produto"
            placeholder="Nome ou categoria"
            value={products.state.search ?? ""}
            onChange={(text) => products.setSearch(text ?? "")}
          />
        </Col>
        <Col cols={12} sm={4}>
          <SelectField
            label="Ordenar por"
            options={sorts}
            value={products.state.sort?.id ?? "bestSellers"}
            onChange={(id) => products.setSort({ id: id ?? "bestSellers", desc: false })}
          />
        </Col>
      </Row>
      <List
        layout="grid"
        label="Produtos"
        items={products.items}
        empty={{ title: "Nenhum produto encontrado", description: "Tente outro nome." }}
        render={(product) => ({
          id: product.id,
          title: product.name,
          description: product.category,
          details: (
            <>
              <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
              <span className="tabular-nums">{formatCount(product.sold)} vendidos</span>
            </>
          ),
        })}
      />
      {products.pageCount > 1 && (
        <Pagination
          page={products.page}
          pageCount={products.pageCount}
          onPageChange={products.setPage}
        />
      )}
    </div>
  );
}
```

```ts title="produtos.ts"
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  /** Unidades vendidas no mês: a ordem "mais vendidos". */
  sold: number;
}

export const catalog: Product[] = [
  { id: "p01", name: "Café torrado em grãos 250 g", category: "Cafés", price: 38.9, sold: 412 },
  { id: "p02", name: "Café moído extraforte 500 g", category: "Cafés", price: 29.5, sold: 655 },
  { id: "p03", name: "Caneca de cerâmica 350 ml", category: "Utensílios", price: 54, sold: 98 },
  { id: "p04", name: "Filtro de papel nº 102", category: "Acessórios", price: 12.5, sold: 870 },
  { id: "p05", name: "Prensa francesa 600 ml", category: "Utensílios", price: 149, sold: 41 },
  { id: "p06", name: "Moedor manual de café", category: "Utensílios", price: 219, sold: 27 },
  {
    id: "p07",
    name: "Garrafa térmica de inox 1 l",
    category: "Utensílios",
    price: 129.9,
    sold: 133,
  },
  { id: "p08", name: "Chá-mate tostado 250 g", category: "Chás", price: 14.9, sold: 302 },
  { id: "p09", name: "Açúcar demerara 1 kg", category: "Mercearia", price: 9.8, sold: 520 },
  { id: "p10", name: "Biscoito amanteigado 200 g", category: "Mercearia", price: 11.9, sold: 377 },
  { id: "p11", name: "Coador de pano com cabo", category: "Acessórios", price: 18, sold: 64 },
  { id: "p12", name: "Chaleira de bico fino 1 l", category: "Utensílios", price: 189, sold: 19 },
];
```

```tsx
// Fora do render: o mesmo objeto a cada render.
const catalogOptions = {
  // "Mais vendidos" não é um campo: é uma ordem própria do catálogo.
  sortBy: { bestSellers: (a: Product, b: Product) => b.sold - a.sold },
  search: { keys: ["name", "category"] },
  defaultState: { pageSize: 6, sort: { id: "bestSellers", desc: false } },
} as const;
```

Sem `fields`, o motor lê as propriedades do item. Ele devolve a página (`items`), `filtered`, `total`, `page`, `pageCount`, o `state` e os setters (`setPage`, `setPageSize`, `setSort`, `setFilters`, `setSearch`; os quatro últimos voltam à página 1). `manual: true` só guarda o estado, para a página que vem do servidor (com `total`). O tamanho padrão da página vem do `KitDefaults` (`Collection: { pageSize }`, padrão 10).

Sem React

`filterItems`, `searchItems`, `sortItems`, `paginateItems` e `queryItems` fazem o mesmo, puras, e recebem o `locale`: para um script, um teste ou o servidor.

## Estado e edição

- **`useControllableState({ value, defaultValue, onChange, name })`**: o estado que aceita os dois modos, controlado por `value` ou não controlado por `defaultValue`. É o contrato de toda peça do kit; use na peça própria.
- **`useDraft(valorSalvo)`**: o rascunho de um valor salvo para editar fora do `FormBuilder`, com a `SaveBar`. Devolve `draft`, `setDraft`, `dirty`, `reset()` e `commit(enviado)`; o valor salvo novo vira a base, e o rascunho o segue só sem alteração pendente.
- **`useSingleValue(valor, setValor)`**: a seleção única em valor simples para os grupos que marcam em lista (`ButtonToggle`, `ChipGroup`). Devolve o `value` e o `onValueChange` prontos para espalhar na peça; o app guarda um valor só, com o tipo do próprio estado (uma união de textos volta tipada), e desmarcar entrega `undefined`.
- **`useUnsavedChanges(dirty, { warnOnUnload, confirm })`**: protege alterações não salvas. Enquanto `dirty` vale, o navegador pergunta antes de fechar ou recarregar a aba, e `confirmLeave()` abre a confirmação do kit antes de uma saída dentro do app (sem alteração, resolve `true` na hora). O kit não conhece o roteador: chame o `confirmLeave` no bloqueador dele (`useBlocker` do React Router, `useBlocker` do TanStack Router) e no botão de voltar. A [SaveBar](https://geminexus.github.io/Reactify/componentes/save-bar.md) já liga o aviso do navegador sozinha.

## Interação

- **`useCopy({ timeout, announce, onError })`**: copia pela área de transferência e devolve `copy(texto)` (resolve `true` ou `false`) e `copied`, que fica `true` pelo `Timing.success` (2000 ms). Anuncia `messages.copied` ao leitor de tela; com `Button success={copied}`, o botão já anuncia: passe `announce: false`. Na recusa (sem permissão, contexto inseguro), `copied` fica `false`, `onError` recebe o erro e o anúncio é `messages.copyFailed`. É o mesmo do botão de copiar do `CodeBlock`.
- **`useAnnounce()`**: devolve `announce(texto, { politeness })`, que fala pela região viva única do kit, montada pelo `KitProvider`. `assertive` interrompe a leitura: só para erro que pede ação. Use este em vez de montar um `aria-live` junto com o texto.
- **`useDebouncedValue(valor, delay)`** e **`useDebouncedCallback(fn, delay)`**: a espera da digitação. O valor só muda, e a função só roda, depois da pausa; cada chamada reinicia a espera. A função tem identidade estável, `cancel()` e `flush()`, e a espera cai ao desmontar. Sem `delay`, vale o `Timing.debounce` (300 ms), o mesmo da busca do `SearchField`, do `Autocomplete` e do filtro de texto da `DataTable`.
- **`useHaptic()`** e **`haptic(padrão, { patterns, enabled })`**: vibram o aparelho. O padrão é um nome (`tap`, o padrão; `double`, `triple`, `long`; os do app em `KitDefaults.Haptics.patterns`) ou a série crua da Vibration API (`20`, `[30, 40, 30]`: vibra, pausa, vibra). Chame dentro do tratador de um gesto (`onClick`): o navegador ignora a vibração sem gesto recente. No Android, vai ao `navigator.vibrate`; no iOS 18+, que não tem essa API, o kit clica num switch escondido que dá o toque do sistema, um toque por trecho de vibração (`long` é um toque só, e os toques depois do primeiro podem ser ignorados); no desktop, não faz nada. Nunca lança, e o movimento reduzido não a desliga (`Haptics.enabled: false` desliga). O `useHaptic` liga a função ao `KitDefaults.Haptics`; o `haptic` puro recebe os nomes por argumento. Para o retorno de um botão, use o `feedback` do [Button](https://geminexus.github.io/Reactify/componentes/button.md).

## Cor

As funções do [ColorField](https://geminexus.github.io/Reactify/componentes/campos-de-escolha.md), puras e sem DOM.

- **`parseColor(texto)`**: lê hex (`#1d4ed8`, `#18f`, com alfa em `#1d4ed880`), `rgb()` e `hsl()`, com vírgulas ou espaços, e devolve `{ r, g, b, a }`; texto que não é uma dessas notações devolve `undefined`. Nome de cor, `oklch()` e `var()` são do navegador, não desta função.
- **`formatColor(cor, formato, { alpha })`**: escreve a cor em `hex` (maiúsculo, o padrão), `rgb` ou `hsl`. O alfa só entra com `alpha: true` e quando é menor que 1.
- **`colorContrast(a, b)`**: o contraste WCAG 2 entre duas cores opacas, de 1 a 21, em partes ou em texto. 4,5 é o AA do texto comum e 3, o do texto grande e dos controles: serve para avisar, numa tela de aparência, que a cor da marca escolhida não dá leitura.

## Medida e rota

- **`useElementMeasure(alvo, medir, inicial, deps)`**: uma medida do elemento, refeita a cada mudança de tamanho dele, com um observer dividido entre todos os usos. O estado só muda quando o valor muda: uma medida que devolve um nome ou um booleano não renderiza a cada pixel. É a base do `useElementSize` e do `useContainerDisplay`.
- **`useHideClass(hide, rótulo)`**: a classe do `hide` (`true` ou `{ base, sm, md, lg, xl, mobile }`) no escopo de breakpoint em vigor (tela ou contêiner) e com o breakpoint de celular do provider. É o que a prop `hide` das peças usa; para a função pura, sem React, há `hideClass`.
- **`matchActivePath(candidatos, caminho)`**: o `id` do destino da página aberta entre `{ id, href, exact, disabled }` (`PathCandidate`): o `href` mais longo igual ao caminho ou prefixo dele por segmento inteiro (`/pedidos` casa `/pedidos/42`, não `/pedidos-antigos`). Desabilitado e link externo ficam de fora. É o cálculo do item ativo da navegação e das abas.
- **`isExternalHref(href)`**: o destino sai do app (`https:`, `mailto:`, `//host`)? Decide pela forma do texto, igual no servidor e no cliente. Use este em vez de outra regex.
- **`createLinkRenderer(Link, { router, parseSearch, linkProps })`**: o `linkRenderer` do `KitProvider` feito do `Link` do router, criado uma vez fora do componente. Destino interno vai pelo `Link`; o externo fica num `<a>`; as props do kit (classe, `aria-current`, `data-*`) chegam aos dois. `router` diz como o destino vira props: `react-router` (padrão, em `to`), `next` (em `href`) ou `tanstack` (`to`, `search` como objeto e `hash`; `parseSearch` troca a leitura da busca pela do seu router). Para outro router ou rota tipada, `linkProps(href)` devolve as props do destino.
- **`splitHref(href)`**: parte um destino interno em `{ path, search, hash }` (a busca com o `?`, a âncora sem o `#`), sem ler a página. É o que o `createLinkRenderer` usa no `tanstack`.

## Erro, navegação, classes

- **`errorStatus(erro)` e `errorDetail(erro)`**: o status HTTP e o detalhe do servidor, lidos por estrutura (`status`, `problem.detail`, `detail`), nunca pela `message` crua. É o que o `QueryState` mostra.
- **`findActiveNavId(nav, caminho)`**: o `id` do item da navegação cujo `href` casa o caminho, o mesmo cálculo da `Drawer` e da `BottomNav`.
- **`toLocalDate(valor)`**: `Date`, timestamp ou texto ISO; `yyyy-MM-dd` vira a meia-noite local, não UTC.
- **`cn(...)`**: junta classes e resolve os conflitos do Tailwind, ciente da escala do kit. Use este, nunca o pacote `cn` direto.
- **`listItemPresence()`**: as props de `motion` para um item de lista que entra e sai com fade; no movimento reduzido, a troca é direta.

## Rolagem e casca

- **`useInView(alvo, { rootMargin, threshold, once, enabled, onChange })`**: se o elemento está na área visível do rolador da casca (o `main`, ou a tela fora dela). Renderiza só quando vira, e alvos com as mesmas opções dividem um observer. É a base da rolagem infinita da `List`.
- **`useShellGeometry()`**: `scroller` (o `main` que rola, ou `null` quando é o documento), `scrollMode`, `insets` (o que a app bar, a `BottomNav` e a área segura cobrem, em px), `inShell` e `scrollToTop()` (suave, instantâneo com movimento reduzido). Os mesmos números estão no CSS como `--shell-top`, `--shell-bottom`, `--shell-left` e `--shell-right`.

## Nome e rede

- **`initials(nome, locale, { max })`**: o primeiro caractere (letra ou número) da primeira e da última palavra, em caixa alta no `locale` (`initials("Maria da Silva", "pt-BR")` dá `"MS"`; `max: 1` dá só `"M"`). Pula o que não é letra nem número e conta grafemas.
- **`useOnline()`**: `true` com rede, pelo `navigator.onLine` e pelos eventos `online` e `offline`. No servidor e antes de hidratar, `true`. Não diz se o servidor responde: falha de requisição é do `QueryState`.

O `Avatar` sem imagem já mostra as iniciais; o `useOnline` cabe no `banner` do `AppShell` para avisar a falta de rede.

### Iniciais dos clientes e o estado da rede

```tsx title="nome-e-rede.tsx"
import { Chip, initials, useKit, useOnline } from "@geminexus/reactify";

const customers = ["Maria da Silva", "João Pedro Alves", "Mercado Central", "Érica Ônix"];

function NameAndNetwork() {
  const { locale } = useKit();
  const online = useOnline();
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Chip
        variant="tonal"
        color={online ? "success" : "warning"}
        density="compact"
        className="self-start"
      >
        {online ? "Com rede" : "Sem rede: as alterações ficam na fila"}
      </Chip>
      <table className="w-full text-body">
        <thead className="text-meta text-muted-foreground">
          <tr>
            <th className="pb-2 text-start font-medium">Cliente</th>
            <th className="pb-2 text-start font-medium">Iniciais</th>
            <th className="pb-2 text-start font-medium">max: 1</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((name) => (
            <tr key={name} className="border-t border-border">
              <td className="py-2">{name}</td>
              <td className="py-2">{initials(name, locale)}</td>
              <td className="py-2">{initials(name, locale, { max: 1 })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```
