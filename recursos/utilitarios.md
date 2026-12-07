# Utilitários

Máscaras, regras, formatação, breakpoints, motor de dados e os hooks que o kit usa por dentro, públicos em helpers para a peça própria do app.

O que o kit usa por dentro e serve ao app sai de um lugar só: `@geminexus/reactify/helpers` (e a raiz do pacote). O que não está lá é interno e pode mudar sem aviso.

| Área                                                                                         | O que tem                                                                                                           |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Máscaras                                                                                     | `applyMask`, `unmask`, `maskPresets`                                                                                |
| [Validação](https://geminexus.github.io/Reactify/recursos/validacao.md)                      | `rules`, `createKitErrorMap`                                                                                        |
| [Formatação](https://geminexus.github.io/Reactify/recursos/idioma-e-formatacao.md)           | `useFormat`, `formatNumber`, `formatDate`, `formatCount`, `formatBytes`, `formatMoney`, `parseMoney`, `compareText` |
| Datas digitadas                                                                              | `dateInputFormat`, `formatDateInput`, `parseDateInput`, `toLocalDate`                                               |
| [Breakpoints](https://geminexus.github.io/Reactify/recursos/breakpoints-e-responsividade.md) | `useDisplay`, `useBreakpoint`, `useContainerDisplay`, `useResponsiveValue`, `useResponsiveClasses`, `hideClass`…    |
| Motor de dados                                                                               | `useCollection` e as funções puras (`queryItems`, `sortItems`…)                                                     |
| Estado e edição                                                                              | `useControllableState`, `useDraft`                                                                                  |
| Erro e navegação                                                                             | `errorStatus`, `errorDetail`, `findActiveNavId`                                                                     |
| Classes e movimento                                                                          | `cn`, `listItemPresence`                                                                                            |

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

## Erro, navegação, classes

- **`errorStatus(erro)` e `errorDetail(erro)`**: o status HTTP e o detalhe do servidor, lidos por estrutura (`status`, `problem.detail`, `detail`), nunca pela `message` crua. É o que o `QueryState` mostra.
- **`findActiveNavId(nav, caminho)`**: o `id` do item da navegação cujo `href` casa o caminho, o mesmo cálculo da `Drawer` e da `BottomNav`.
- **`toLocalDate(valor)`**: `Date`, timestamp ou texto ISO; `yyyy-MM-dd` vira a meia-noite local, não UTC.
- **`cn(...)`**: junta classes e resolve os conflitos do Tailwind, ciente da escala do kit. Use este, nunca o pacote `cn` direto.
- **`listItemPresence()`**: as props de `motion` para um item de lista que entra e sai com fade; no movimento reduzido, a troca é direta.
