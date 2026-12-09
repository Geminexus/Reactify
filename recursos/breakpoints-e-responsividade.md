# Breakpoints e responsividade

Um formato só para valor por largura, três portas para a mesma condição, tela ou contêiner, e o que resolve por CSS ou por JS.

O kit tem quatro breakpoints, iguais para a tela e para o contêiner. Abaixo de `sm` vale a `base`, o celular.

| Nome | A partir de | Tela  | Contêiner  |
| ---- | ----------- | ----- | ---------- |
| `sm` | 640px       | `sm:` | `@kit-sm:` |
| `md` | 768px       | `md:` | `@kit-md:` |
| `lg` | 1024px      | `lg:` | `@kit-lg:` |
| `xl` | 1280px      | `xl:` | `@kit-xl:` |

`mobile` é o aparelho: abaixo do `display.mobileBreakpoint` do `KitProvider` (padrão `md`). É ali que a casca troca a navegação lateral pela de baixo e o `Dialog` vira sheet.

## A escala não move os breakpoints

Abaixo do breakpoint do celular a UI fica cerca de 6,7% maior (a `scale` padrão, `{ mobile: 1.0667 }`), e a pessoa escolhe um degrau por cima. Os breakpoints não escalam: são rem lidos em relação à fonte inicial do navegador, não ao `font-size` do `html`, e a escala não mexe nele. Veja [Configuração](https://geminexus.github.io/Reactify/recursos/configuracao.md#escala).

## Três portas

Toda condição de largura sai por três portas, para a mesma regra servir à peça do kit, ao elemento do app e ao CSS:

1. **A prop** (ou o padrão no `KitDefaults`): `block={{ mobile: true }}`, `hide="mobile"`.
2. **O helper**, para elemento próprio: `hideClass("mobile")`, `useResponsiveClasses`, `useResponsiveValue`.
3. **O `data-*`** estável da peça, para estilizar só por CSS; cada peça lista os dela em `<nome>States`.

Não escreva classe de breakpoint do Tailwind (`w-full md:w-auto`) no uso de uma peça: use a prop. O exemplo abre no celular; troque a largura na barra para ver as ações mudarem.

### Ações do pedido

```tsx title="acoes.tsx"
import { Button, Card, Chip, Stack, hideClass, useFormat } from "@geminexus/reactify";
import { CopyIcon, FileTextIcon, PrinterIcon } from "lucide-react";

const order = { id: "4821", customer: "Mercado Bom Preço", total: 1249.9, items: 14 };

function OrderActions() {
  const { formatNumber } = useFormat();
  return (
    <div className="w-full p-4">
      <Card
        headingLevel={2}
        title={`Pedido #${order.id}`}
        subtitle={`${order.customer} · ${order.items} itens`}
        actions={
          <Chip variant="tonal" color="warning" density="compact">
            Aguardando pagamento
          </Chip>
        }
      >
        <p className="m-0 mb-4 text-title font-semibold tabular-nums">
          {formatNumber("currency", order.total)}
        </p>
        <Stack direction="horizontal" gap="sm">
          <Button color="primary" prependIcon={<FileTextIcon aria-hidden />}>
            Emitir nota
          </Button>
          {/* Só ícone no celular: o `aria-label` contém o rótulo visível. */}
          <Button
            size={{ mobile: "icon" }}
            aria-label="Imprimir pedido"
            prependIcon={<PrinterIcon aria-hidden />}
          >
            Imprimir
          </Button>
          {/* Some no celular; continua montado. */}
          <Button hide="mobile" prependIcon={<CopyIcon aria-hidden />}>
            Duplicar
          </Button>
        </Stack>
        {/* A linha inteira só no celular. */}
        <Button variant="tonal" block={{ mobile: true }} className="mt-3">
          Enviar cobrança
        </Button>
        {/* Num elemento nativo, a mesma condição pelo helper. */}
        <p className={`m-0 mt-3 text-meta text-muted-foreground ${hideClass("mobile")}`}>
          Atalho: Ctrl + P imprime o pedido.
        </p>
      </Card>
    </div>
  );
}
```

```tsx
<Stack direction="horizontal" gap="sm">
  <Button color="primary" prependIcon={<FileTextIcon aria-hidden />}>
    Emitir nota
  </Button>
  {/* Só ícone no celular: o `aria-label` contém o rótulo visível. */}
  <Button
    size={{ mobile: "icon" }}
    aria-label="Imprimir pedido"
    prependIcon={<PrinterIcon aria-hidden />}
  >
    Imprimir
  </Button>
  {/* Some no celular; continua montado. */}
  <Button hide="mobile" prependIcon={<CopyIcon aria-hidden />}>
    Duplicar
  </Button>
</Stack>
{/* A linha inteira só no celular. */}
<Button variant="tonal" block={{ mobile: true }} className="mt-3">
  Enviar cobrança
</Button>
{/* Num elemento nativo, a mesma condição pelo helper. */}
<p className={`m-0 mt-3 text-meta text-muted-foreground ${hideClass("mobile")}`}>
  Atalho: Ctrl + P imprime o pedido.
</p>
```

## O formato

Toda prop de forma aceita `T | { base, sm, md, lg, xl, mobile }`:

- Valor simples vale em todo breakpoint.
- Breakpoint não citado herda do menor citado abaixo dele; sem `base`, vale o padrão da peça.
- `{ mobile: v }` vale `v` abaixo do breakpoint de celular e, acima, o padrão. Misturar `mobile` com `sm`…`xl` no mesmo objeto gera `console.error` em dev.

Só as props de forma aceitam objeto (por exemplo `size` e `block` do `Button`, `density`, `direction`, `layout`, `gap`, `cols`); cada peça as lista em `<peça>ResponsiveProps`, e a página de API marca "aceita breakpoint". `variant`, `color`, `disabled` e `loading` não aceitam: o objeto avisa em dev e fica no padrão.

Só ícone por breakpoint (`size={{ mobile: "icon" }}`) exige `aria-label`, e ele contém o texto do rótulo visível: rótulo "Imprimir", `aria-label="Imprimir pedido"`. Quem fala o que vê acha o botão.

## Esconder

Toda peça visível do kit aceita `hide`, resolvido por CSS: `hide` (sempre), `hide={semPermissao}`, `hide="md"` (do `md` para cima), `hide="mobile"` (só no celular) ou um objeto (`{ base: true, lg: false }`). As peças em portal (`Dialog`, `Popover`, `Tooltip`, toast…) ficam de fora. Num elemento nativo, use `hideClass` com o mesmo valor.

`hide` é visual: a peça continua montada. Um campo escondido segue no formulário, valida no envio, e o foco de erro iria a um elemento invisível. Para tirar algo da tela de verdade, não o renderize: `{podeEditar && <Campo />}`.

## Tela ou contêiner

Fora de qualquer escopo, os breakpoints são os da tela. Dentro de um painel do `SplitLayout` e de uma `Drawer`, são os do contêiner: um `Stack` com `direction={{ md: "horizontal" }}` numa drawer de 320px fica em pilha. `Card` e `Dialog` viram contêiner só com `breakpointsOf="container"`; `breakpointsOf="screen"` volta à tela em qualquer um. Veja o painel do `SplitLayout` em [Escopo do painel](https://geminexus.github.io/Reactify/componentes/split-layout.md).

- `mobile` segue sempre a tela, mesmo dentro de um painel: `hide="mobile"` numa drawer estreita numa tela de 1440px não esconde.
- O que abre em portal (menu, popover, tooltip, a lista do select) segue a tela.
- O contêiner é CSS de verdade (`@container`): ali dentro, um `position: fixed` ancora no painel. Se atrapalhar, `breakpointsOf="screen"` tira o contêiner.

## Peça própria

Prefira o CSS: ele não salta na primeira pintura. Use o JS quando o que muda é a árvore ou um valor (quantas colunas, qual modo). Neste exemplo, o painel é um contêiner: escolha a largura e veja a grade e o cabeçalho seguirem o painel, não a tela.

### Grade que segue o painel

```tsx title="painel.tsx"
import {
  ButtonToggle,
  Chip,
  ResponsiveScopeProvider,
  useContainerDisplay,
  useDisplay,
  useFormat,
  useResponsiveClasses,
  useResponsiveValue,
  type ResponsiveTables,
} from "@geminexus/reactify";
import { useState } from "react";

const products = [
  { sku: "CAF-250", name: "Café torrado em grãos 250 g", price: 38.9, stock: 46 },
  { sku: "CAF-500", name: "Café moído extraforte 500 g", price: 29.5, stock: 120 },
  { sku: "CAN-350", name: "Caneca de cerâmica 350 ml", price: 54, stock: 0 },
  { sku: "PRE-600", name: "Prensa francesa 600 ml", price: 149, stock: 9 },
  { sku: "MOE-MAN", name: "Moedor manual de café", price: 219, stock: 12 },
  { sku: "GAR-1L", name: "Garrafa térmica de inox 1 l", price: 129.9, stock: 58 },
];

const widths = [
  { value: "360", label: "360 px" },
  { value: "700", label: "700 px" },
  { value: "900", label: "900 px" },
];

// As classes escritas por inteiro, para o Tailwind vê-las: uma tabela para a
// tela e outra para o contêiner.
const headerTables = {
  screen: {
    base: { row: "flex-row", column: "flex-col" },
    sm: { row: "sm:flex-row", column: "sm:flex-col" },
    md: { row: "md:flex-row", column: "md:flex-col" },
    lg: { row: "lg:flex-row", column: "lg:flex-col" },
    xl: { row: "xl:flex-row", column: "xl:flex-col" },
  },
  container: {
    base: { row: "flex-row", column: "flex-col" },
    sm: { row: "@kit-sm:flex-row", column: "@kit-sm:flex-col" },
    md: { row: "@kit-md:flex-row", column: "@kit-md:flex-col" },
    lg: { row: "@kit-lg:flex-row", column: "@kit-lg:flex-col" },
    xl: { row: "@kit-xl:flex-row", column: "@kit-xl:flex-col" },
  },
} satisfies ResponsiveTables<"row" | "column">;

/** O conteúdo do painel: lê o escopo de contêiner do provider em volta. */
function Catalog() {
  const { formatNumber } = useFormat();
  // Por JS: muda a árvore (quantas colunas). Dentro do escopo, mede o painel.
  const columns = useResponsiveValue({ base: 1, sm: 2, md: 3 }) ?? 1;
  // Por CSS: só a direção do cabeçalho; sem salto na primeira pintura.
  const header = useResponsiveClasses({ base: "column", sm: "row" }, headerTables, "column");
  return (
    <>
      <div className={`flex justify-between gap-1 ${header}`}>
        <span className="text-ui font-semibold">Catálogo</span>
        <span className="text-meta text-muted-foreground">{products.length} produtos</span>
      </div>
      <ul
        aria-label="Produtos"
        className="m-0 grid list-none gap-3 p-0"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {products.map((product) => (
          <li
            key={product.sku}
            className="flex flex-col gap-1 rounded-md border border-border p-3 text-body"
          >
            <span className="font-medium">{product.name}</span>
            <span className="flex items-baseline justify-between gap-2">
              <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
              <span className="text-meta text-muted-foreground tabular-nums">
                {product.stock === 0 ? "Sem estoque" : `${product.stock} em estoque`}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function PanelBreakpoints() {
  const [width, setWidth] = useState("700");
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const screen = useDisplay();
  const box = useContainerDisplay(panel);
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Largura do painel"
        mandatory
        value={[width]}
        onValueChange={([next]) => next && setWidth(next)}
        items={widths}
      />
      <p className="m-0 flex flex-wrap items-center gap-2 text-meta text-muted-foreground">
        Tela <Chip density="compact">{screen.name}</Chip>
        Painel{" "}
        <Chip density="compact" color="primary">
          {box.measured ? box.name : "medindo"}
        </Chip>
      </p>
      <section
        ref={setPanel}
        aria-label="Painel do catálogo"
        style={{ width: `${width}px` }}
        className="@container flex max-w-full flex-col gap-3 rounded-lg border border-border bg-card p-4"
      >
        <ResponsiveScopeProvider scope="container" container={panel}>
          <Catalog />
        </ResponsiveScopeProvider>
      </section>
    </div>
  );
}
```

O elemento ganha `@container` e o `ResponsiveScopeProvider` diz às peças de dentro que os breakpoints são dele:

```tsx
<section
  ref={setPanel}
  aria-label="Painel do catálogo"
  style={{ width: `${width}px` }}
  className="@container flex max-w-full flex-col gap-3 rounded-lg border border-border bg-card p-4"
>
  <ResponsiveScopeProvider scope="container" container={panel}>
    <Catalog />
  </ResponsiveScopeProvider>
</section>
```

Lá dentro, `useResponsiveValue` dá o valor do breakpoint em vigor e `useResponsiveClasses` dá as classes, as duas já no escopo certo:

```tsx
// Por JS: muda a árvore (quantas colunas). Dentro do escopo, mede o painel.
const columns = useResponsiveValue({ base: 1, sm: 2, md: 3 }) ?? 1;
// Por CSS: só a direção do cabeçalho; sem salto na primeira pintura.
const header = useResponsiveClasses({ base: "column", sm: "row" }, headerTables, "column");
```

As tabelas trazem as classes escritas por inteiro, para o Tailwind vê-las, uma para a tela e outra para o contêiner; `responsiveClasses` é a versão pura, com `{ scope, mobileBreakpoint }` nas opções.

```tsx
// As classes escritas por inteiro, para o Tailwind vê-las: uma tabela para a
// tela e outra para o contêiner.
const headerTables = {
  screen: {
    base: { row: "flex-row", column: "flex-col" },
    sm: { row: "sm:flex-row", column: "sm:flex-col" },
    md: { row: "md:flex-row", column: "md:flex-col" },
    lg: { row: "lg:flex-row", column: "lg:flex-col" },
    xl: { row: "xl:flex-row", column: "xl:flex-col" },
  },
  container: {
    base: { row: "flex-row", column: "flex-col" },
    sm: { row: "@kit-sm:flex-row", column: "@kit-sm:flex-col" },
    md: { row: "@kit-md:flex-row", column: "@kit-md:flex-col" },
    lg: { row: "@kit-lg:flex-row", column: "@kit-lg:flex-col" },
    xl: { row: "@kit-xl:flex-row", column: "@kit-xl:flex-col" },
  },
} satisfies ResponsiveTables<"row" | "column">;
```

Os hooks de medida

- `useDisplay()`: a tela inteira, com `mobile`, `name` e `smAndUp`…`xlAndUp`. Renderiza só quando um breakpoint vira.
- `useBreakpoint("md")`: um breakpoint só; renderiza menos que o `useDisplay`.
- `useContainerDisplay(elemento)`: os mesmos nomes para a largura de um elemento (a área de dentro, como o `@kit-md:`), com `measured`.
- `useElementSize(elemento)`: largura e altura em px, a cada mudança; use só quando precisa do número.
- `resolveResponsive` e `normalizeResponsive`: o mesmo cálculo, puro.

Nenhum abre `matchMedia` de `min-width` nem `ResizeObserver` próprio: o kit tem uma consulta por breakpoint e um observer só, divididos entre as peças.

## No servidor

No servidor não há largura: as props por breakpoint e o `useResponsiveValue` valem a `base`, como o CSS mobile-first. As resolvidas por CSS não piscam; as que mudam a árvore por JS (`direction` das `Tabs`, `layout` do `Stepper`, da `List` e da `Pagination`, `mode` da `Drawer`, só ícone do `Button`) trocam na hidratação. A opção `server` do `useResponsiveValue` muda o valor do servidor.

Trocar os breakpoints

Redefina as duas escalas juntas no CSS do app, depois do `theme.css`, num bloco `@theme static`: `--breakpoint-md` para a tela e `--container-kit-md` para o contêiner, com o mesmo valor.

```css
@theme static {
  --breakpoint-md: 50rem;
  --container-kit-md: 50rem;
}
```

Sem o `static`, o Tailwind tira a variável do `:root` e o JS do kit fica no padrão. O JS lê os valores uma vez, na primeira medida: trocar com o app rodando só vale ao recarregar.
