import{a as e}from"./components-CU5ehERa.js";import{bn as t}from"./base-ui-D1DvZW_E.js";import{n}from"./lib-D70WCAxn.js";import{r}from"./define-144l1Jj-.js";import{n as i,t as a}from"./details-CFsyAnrR.js";import{t as o}from"./doc-example-BVxsF47F.js";var s=t(),c=`import { Button, Card, Chip, Stack, hideClass, useFormat } from "@geminexus/reactify";
import { CopyIcon, FileTextIcon, PrinterIcon } from "lucide-react";

const order = { id: "4821", customer: "Mercado Bom Preço", total: 1249.9, items: 14 };

export default function OrderActions() {
  const { formatNumber } = useFormat();
  return (
    <div className="w-full p-4">
      <Card
        headingLevel={2}
        title={\`Pedido #\${order.id}\`}
        subtitle={\`\${order.customer} · \${order.items} itens\`}
        actions={
          <Chip variant="tonal" color="warning" density="compact">
            Aguardando pagamento
          </Chip>
        }
      >
        <p className="m-0 mb-4 text-title font-semibold tabular-nums">
          {formatNumber("currency", order.total)}
        </p>
        {/* #region actions */}
        <Stack direction="horizontal" gap="sm">
          <Button color="primary" prependIcon={<FileTextIcon aria-hidden />}>
            Emitir nota
          </Button>
          {/* Só ícone no celular: o \`aria-label\` contém o rótulo visível. */}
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
        <p className={\`m-0 mt-3 text-meta text-muted-foreground \${hideClass("mobile")}\`}>
          Atalho: Ctrl + P imprime o pedido.
        </p>
        {/* #endregion */}
      </Card>
    </div>
  );
}
`,l=`import {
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

// #region tables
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
// #endregion

/** O conteúdo do painel: lê o escopo de contêiner do provider em volta. */
function Catalog() {
  const { formatNumber } = useFormat();
  // #region value
  // Por JS: muda a árvore (quantas colunas). Dentro do escopo, mede o painel.
  const columns = useResponsiveValue({ base: 1, sm: 2, md: 3 }) ?? 1;
  // Por CSS: só a direção do cabeçalho; sem salto na primeira pintura.
  const header = useResponsiveClasses({ base: "column", sm: "row" }, headerTables, "column");
  // #endregion
  return (
    <>
      <div className={\`flex justify-between gap-1 \${header}\`}>
        <span className="text-ui font-semibold">Catálogo</span>
        <span className="text-meta text-muted-foreground">{products.length} produtos</span>
      </div>
      <ul
        aria-label="Produtos"
        className="m-0 grid list-none gap-3 p-0"
        style={{ gridTemplateColumns: \`repeat(\${columns}, minmax(0, 1fr))\` }}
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
                {product.stock === 0 ? "Sem estoque" : \`\${product.stock} em estoque\`}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function PanelBreakpoints() {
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
      {/* #region scope */}
      <section
        ref={setPanel}
        aria-label="Painel do catálogo"
        style={{ width: \`\${width}px\` }}
        className="@container flex max-w-full flex-col gap-3 rounded-lg border border-border bg-card p-4"
      >
        <ResponsiveScopeProvider scope="container" container={panel}>
          <Catalog />
        </ResponsiveScopeProvider>
      </section>
      {/* #endregion */}
    </div>
  );
}
`,u={toc:[{id:`a-escala-não-move-os-breakpoints`,title:`A escala não move os breakpoints`,level:2},{id:`três-portas`,title:`Três portas`,level:2},{id:`ações-do-pedido`,title:`Ações do pedido`,level:3},{id:`o-formato`,title:`O formato`,level:2},{id:`esconder`,title:`Esconder`,level:2},{id:`tela-ou-contêiner`,title:`Tela ou contêiner`,level:2},{id:`peça-própria`,title:`Peça própria`,level:2},{id:`grade-que-segue-o-painel`,title:`Grade que segue o painel`,level:3},{id:`no-servidor`,title:`No servidor`,level:2}]};function d(e){let t={a:`a`,code:`code`,h2:`h2`,li:`li`,ol:`ol`,p:`p`,pre:`pre`,strong:`strong`,table:`table`,tbody:`tbody`,td:`td`,th:`th`,thead:`thead`,tr:`tr`,ul:`ul`,...n(),...e.components};return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(t.p,{children:[`O kit tem quatro breakpoints, iguais para a tela e para o contêiner. Abaixo de `,(0,s.jsx)(t.code,{children:`sm`}),` vale a `,(0,s.jsx)(t.code,{children:`base`}),`, o celular.`]}),`
`,(0,s.jsxs)(t.table,{children:[(0,s.jsx)(t.thead,{children:(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.th,{children:`Nome`}),(0,s.jsx)(t.th,{children:`A partir de`}),(0,s.jsx)(t.th,{children:`Tela`}),(0,s.jsx)(t.th,{children:`Contêiner`})]})}),(0,s.jsxs)(t.tbody,{children:[(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`sm`})}),(0,s.jsx)(t.td,{children:`640px`}),(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`sm:`})}),(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`@kit-sm:`})})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`md`})}),(0,s.jsx)(t.td,{children:`768px`}),(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`md:`})}),(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`@kit-md:`})})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`lg`})}),(0,s.jsx)(t.td,{children:`1024px`}),(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`lg:`})}),(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`@kit-lg:`})})]}),(0,s.jsxs)(t.tr,{children:[(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`xl`})}),(0,s.jsx)(t.td,{children:`1280px`}),(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`xl:`})}),(0,s.jsx)(t.td,{children:(0,s.jsx)(t.code,{children:`@kit-xl:`})})]})]})]}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`mobile`}),` é o aparelho: abaixo do `,(0,s.jsx)(t.code,{children:`display.mobileBreakpoint`}),` do `,(0,s.jsx)(t.code,{children:`KitProvider`}),` (padrão `,(0,s.jsx)(t.code,{children:`md`}),`). É ali que a casca troca a navegação lateral pela de baixo e o `,(0,s.jsx)(t.code,{children:`Dialog`}),` vira sheet.`]}),`
`,(0,s.jsx)(t.h2,{id:`a-escala-não-move-os-breakpoints`,children:`A escala não move os breakpoints`}),`
`,(0,s.jsxs)(t.p,{children:[`Abaixo do breakpoint do celular a UI fica cerca de 6,7% maior (a `,(0,s.jsx)(t.code,{children:`scale`}),` padrão, `,(0,s.jsx)(t.code,{children:`{ mobile: 1.0667 }`}),`), e a pessoa escolhe um degrau por cima. Os breakpoints não escalam: são rem lidos em relação à fonte inicial do navegador, não ao `,(0,s.jsx)(t.code,{children:`font-size`}),` do `,(0,s.jsx)(t.code,{children:`html`}),`, e a escala não mexe nele. Veja `,(0,s.jsx)(t.a,{href:`/recursos/configuracao#escala`,children:`Configuração`}),`.`]}),`
`,(0,s.jsx)(t.h2,{id:`três-portas`,children:`Três portas`}),`
`,(0,s.jsx)(t.p,{children:`Toda condição de largura sai por três portas, para a mesma regra servir à peça do kit, ao elemento do app e ao CSS:`}),`
`,(0,s.jsxs)(t.ol,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`A prop`}),` (ou o padrão no `,(0,s.jsx)(t.code,{children:`KitDefaults`}),`): `,(0,s.jsx)(t.code,{children:`block={{ mobile: true }}`}),`, `,(0,s.jsx)(t.code,{children:`hide="mobile"`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.strong,{children:`O helper`}),`, para elemento próprio: `,(0,s.jsx)(t.code,{children:`hideClass("mobile")`}),`, `,(0,s.jsx)(t.code,{children:`useResponsiveClasses`}),`, `,(0,s.jsx)(t.code,{children:`useResponsiveValue`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsxs)(t.strong,{children:[`O `,(0,s.jsx)(t.code,{children:`data-*`})]}),` estável da peça, para estilizar só por CSS; cada peça lista os dela em `,(0,s.jsx)(t.code,{children:`<nome>States`}),`.`]}),`
`]}),`
`,(0,s.jsxs)(t.p,{children:[`Não escreva classe de breakpoint do Tailwind (`,(0,s.jsx)(t.code,{children:`w-full md:w-auto`}),`) no uso de uma peça: use a prop. O exemplo abre no celular; troque a largura na barra para ver as ações mudarem.`]}),`
`,(0,s.jsx)(o,{title:`Ações do pedido`,example:r(`breakpoints-acoes`,{"acoes.tsx":c},{layout:`app`,width:`mobile`,height:`content`}),id:`ações-do-pedido`}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`<Stack direction="horizontal" gap="sm">
  <Button color="primary" prependIcon={<FileTextIcon aria-hidden />}>
    Emitir nota
  </Button>
  {/* Só ícone no celular: o \`aria-label\` contém o rótulo visível. */}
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
<p className={\`m-0 mt-3 text-meta text-muted-foreground \${hideClass("mobile")}\`}>
  Atalho: Ctrl + P imprime o pedido.
</p>
`})}),`
`,(0,s.jsx)(t.h2,{id:`o-formato`,children:`O formato`}),`
`,(0,s.jsxs)(t.p,{children:[`Toda prop de forma aceita `,(0,s.jsx)(t.code,{children:`T | { base, sm, md, lg, xl, mobile }`}),`:`]}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsx)(t.li,{children:`Valor simples vale em todo breakpoint.`}),`
`,(0,s.jsxs)(t.li,{children:[`Breakpoint não citado herda do menor citado abaixo dele; sem `,(0,s.jsx)(t.code,{children:`base`}),`, vale o padrão da peça.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.code,{children:`{ mobile: v }`}),` vale `,(0,s.jsx)(t.code,{children:`v`}),` abaixo do breakpoint de celular e, acima, o padrão. Misturar `,(0,s.jsx)(t.code,{children:`mobile`}),` com `,(0,s.jsx)(t.code,{children:`sm`}),`…`,(0,s.jsx)(t.code,{children:`xl`}),` no mesmo objeto gera `,(0,s.jsx)(t.code,{children:`console.error`}),` em dev.`]}),`
`]}),`
`,(0,s.jsxs)(t.p,{children:[`Só as props de forma aceitam objeto (por exemplo `,(0,s.jsx)(t.code,{children:`size`}),` e `,(0,s.jsx)(t.code,{children:`block`}),` do `,(0,s.jsx)(t.code,{children:`Button`}),`, `,(0,s.jsx)(t.code,{children:`density`}),`, `,(0,s.jsx)(t.code,{children:`direction`}),`, `,(0,s.jsx)(t.code,{children:`layout`}),`, `,(0,s.jsx)(t.code,{children:`gap`}),`, `,(0,s.jsx)(t.code,{children:`cols`}),`); cada peça as lista em `,(0,s.jsx)(t.code,{children:`<peça>ResponsiveProps`}),`, e a página de API marca "aceita breakpoint". `,(0,s.jsx)(t.code,{children:`variant`}),`, `,(0,s.jsx)(t.code,{children:`color`}),`, `,(0,s.jsx)(t.code,{children:`disabled`}),` e `,(0,s.jsx)(t.code,{children:`loading`}),` não aceitam: o objeto avisa em dev e fica no padrão.`]}),`
`,(0,s.jsxs)(t.p,{children:[`Só ícone por breakpoint (`,(0,s.jsx)(t.code,{children:`size={{ mobile: "icon" }}`}),`) exige `,(0,s.jsx)(t.code,{children:`aria-label`}),`, e ele contém o texto do rótulo visível: rótulo "Imprimir", `,(0,s.jsx)(t.code,{children:`aria-label="Imprimir pedido"`}),`. Quem fala o que vê acha o botão.`]}),`
`,(0,s.jsx)(t.h2,{id:`esconder`,children:`Esconder`}),`
`,(0,s.jsxs)(t.p,{children:[`Toda peça visível do kit aceita `,(0,s.jsx)(t.code,{children:`hide`}),`, resolvido por CSS: `,(0,s.jsx)(t.code,{children:`hide`}),` (sempre), `,(0,s.jsx)(t.code,{children:`hide={semPermissao}`}),`, `,(0,s.jsx)(t.code,{children:`hide="md"`}),` (do `,(0,s.jsx)(t.code,{children:`md`}),` para cima), `,(0,s.jsx)(t.code,{children:`hide="mobile"`}),` (só no celular) ou um objeto (`,(0,s.jsx)(t.code,{children:`{ base: true, lg: false }`}),`). As peças em portal (`,(0,s.jsx)(t.code,{children:`Dialog`}),`, `,(0,s.jsx)(t.code,{children:`Popover`}),`, `,(0,s.jsx)(t.code,{children:`Tooltip`}),`, toast…) ficam de fora. Num elemento nativo, use `,(0,s.jsx)(t.code,{children:`hideClass`}),` com o mesmo valor.`]}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`hide`}),` é visual: a peça continua montada. Um campo escondido segue no formulário, valida no envio, e o foco de erro iria a um elemento invisível. Para tirar algo da tela de verdade, não o renderize: `,(0,s.jsx)(t.code,{children:`{podeEditar && <Campo />}`}),`.`]}),`
`,(0,s.jsx)(t.h2,{id:`tela-ou-contêiner`,children:`Tela ou contêiner`}),`
`,(0,s.jsxs)(t.p,{children:[`Fora de qualquer escopo, os breakpoints são os da tela. Dentro de um painel do `,(0,s.jsx)(t.code,{children:`SplitLayout`}),` e de uma `,(0,s.jsx)(t.code,{children:`Drawer`}),`, são os do contêiner: um `,(0,s.jsx)(t.code,{children:`Stack`}),` com `,(0,s.jsx)(t.code,{children:`direction={{ md: "horizontal" }}`}),` numa drawer de 320px fica em pilha. `,(0,s.jsx)(t.code,{children:`Card`}),` e `,(0,s.jsx)(t.code,{children:`Dialog`}),` viram contêiner só com `,(0,s.jsx)(t.code,{children:`breakpointsOf="container"`}),`; `,(0,s.jsx)(t.code,{children:`breakpointsOf="screen"`}),` volta à tela em qualquer um. Veja o painel do `,(0,s.jsx)(t.code,{children:`SplitLayout`}),` em `,(0,s.jsx)(t.a,{href:`/componentes/split-layout`,children:`Escopo do painel`}),`.`]}),`
`,(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.code,{children:`mobile`}),` segue sempre a tela, mesmo dentro de um painel: `,(0,s.jsx)(t.code,{children:`hide="mobile"`}),` numa drawer estreita numa tela de 1440px não esconde.`]}),`
`,(0,s.jsx)(t.li,{children:`O que abre em portal (menu, popover, tooltip, a lista do select) segue a tela.`}),`
`,(0,s.jsxs)(t.li,{children:[`O contêiner é CSS de verdade (`,(0,s.jsx)(t.code,{children:`@container`}),`): ali dentro, um `,(0,s.jsx)(t.code,{children:`position: fixed`}),` ancora no painel. Se atrapalhar, `,(0,s.jsx)(t.code,{children:`breakpointsOf="screen"`}),` tira o contêiner.`]}),`
`]}),`
`,(0,s.jsx)(t.h2,{id:`peça-própria`,children:`Peça própria`}),`
`,(0,s.jsx)(t.p,{children:`Prefira o CSS: ele não salta na primeira pintura. Use o JS quando o que muda é a árvore ou um valor (quantas colunas, qual modo). Neste exemplo, o painel é um contêiner: escolha a largura e veja a grade e o cabeçalho seguirem o painel, não a tela.`}),`
`,(0,s.jsx)(o,{title:`Grade que segue o painel`,example:r(`breakpoints-painel`,{"painel.tsx":l}),id:`grade-que-segue-o-painel`}),`
`,(0,s.jsxs)(t.p,{children:[`O elemento ganha `,(0,s.jsx)(t.code,{children:`@container`}),` e o `,(0,s.jsx)(t.code,{children:`ResponsiveScopeProvider`}),` diz às peças de dentro que os breakpoints são dele:`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`<section
  ref={setPanel}
  aria-label="Painel do catálogo"
  style={{ width: \`\${width}px\` }}
  className="@container flex max-w-full flex-col gap-3 rounded-lg border border-border bg-card p-4"
>
  <ResponsiveScopeProvider scope="container" container={panel}>
    <Catalog />
  </ResponsiveScopeProvider>
</section>
`})}),`
`,(0,s.jsxs)(t.p,{children:[`Lá dentro, `,(0,s.jsx)(t.code,{children:`useResponsiveValue`}),` dá o valor do breakpoint em vigor e `,(0,s.jsx)(t.code,{children:`useResponsiveClasses`}),` dá as classes, as duas já no escopo certo:`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`// Por JS: muda a árvore (quantas colunas). Dentro do escopo, mede o painel.
const columns = useResponsiveValue({ base: 1, sm: 2, md: 3 }) ?? 1;
// Por CSS: só a direção do cabeçalho; sem salto na primeira pintura.
const header = useResponsiveClasses({ base: "column", sm: "row" }, headerTables, "column");
`})}),`
`,(0,s.jsxs)(t.p,{children:[`As tabelas trazem as classes escritas por inteiro, para o Tailwind vê-las, uma para a tela e outra para o contêiner; `,(0,s.jsx)(t.code,{children:`responsiveClasses`}),` é a versão pura, com `,(0,s.jsx)(t.code,{children:`{ scope, mobileBreakpoint }`}),` nas opções.`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`// As classes escritas por inteiro, para o Tailwind vê-las: uma tabela para a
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
`})}),`
`,(0,s.jsxs)(a,{children:[(0,s.jsx)(i,{children:`Os hooks de medida`}),(0,s.jsxs)(t.ul,{children:[`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.code,{children:`useDisplay()`}),`: a tela inteira, com `,(0,s.jsx)(t.code,{children:`mobile`}),`, `,(0,s.jsx)(t.code,{children:`name`}),` e `,(0,s.jsx)(t.code,{children:`smAndUp`}),`…`,(0,s.jsx)(t.code,{children:`xlAndUp`}),`. Renderiza só quando um breakpoint vira.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.code,{children:`useBreakpoint("md")`}),`: um breakpoint só; renderiza menos que o `,(0,s.jsx)(t.code,{children:`useDisplay`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.code,{children:`useContainerDisplay(elemento)`}),`: os mesmos nomes para a largura de um elemento (a área de dentro, como o `,(0,s.jsx)(t.code,{children:`@kit-md:`}),`), com `,(0,s.jsx)(t.code,{children:`measured`}),`.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.code,{children:`useElementSize(elemento)`}),`: largura e altura em px, a cada mudança; use só quando precisa do número.`]}),`
`,(0,s.jsxs)(t.li,{children:[(0,s.jsx)(t.code,{children:`resolveResponsive`}),` e `,(0,s.jsx)(t.code,{children:`normalizeResponsive`}),`: o mesmo cálculo, puro.`]}),`
`]}),(0,s.jsxs)(t.p,{children:[`Nenhum abre `,(0,s.jsx)(t.code,{children:`matchMedia`}),` de `,(0,s.jsx)(t.code,{children:`min-width`}),` nem `,(0,s.jsx)(t.code,{children:`ResizeObserver`}),` próprio: o kit tem uma consulta por breakpoint e um observer só, divididos entre as peças.`]})]}),`
`,(0,s.jsx)(t.h2,{id:`no-servidor`,children:`No servidor`}),`
`,(0,s.jsxs)(t.p,{children:[`No servidor não há largura: as props por breakpoint e o `,(0,s.jsx)(t.code,{children:`useResponsiveValue`}),` valem a `,(0,s.jsx)(t.code,{children:`base`}),`, como o CSS mobile-first. As resolvidas por CSS não piscam; as que mudam a árvore por JS (`,(0,s.jsx)(t.code,{children:`direction`}),` das `,(0,s.jsx)(t.code,{children:`Tabs`}),`, `,(0,s.jsx)(t.code,{children:`layout`}),` do `,(0,s.jsx)(t.code,{children:`Stepper`}),`, da `,(0,s.jsx)(t.code,{children:`List`}),` e da `,(0,s.jsx)(t.code,{children:`Pagination`}),`, `,(0,s.jsx)(t.code,{children:`mode`}),` da `,(0,s.jsx)(t.code,{children:`Drawer`}),`, só ícone do `,(0,s.jsx)(t.code,{children:`Button`}),`) trocam na hidratação. A opção `,(0,s.jsx)(t.code,{children:`server`}),` do `,(0,s.jsx)(t.code,{children:`useResponsiveValue`}),` muda o valor do servidor.`]}),`
`,(0,s.jsxs)(a,{children:[(0,s.jsx)(i,{children:`Trocar os breakpoints`}),(0,s.jsxs)(t.p,{children:[`Redefina as duas escalas juntas no CSS do app, depois do `,(0,s.jsx)(t.code,{children:`theme.css`}),`, num bloco `,(0,s.jsx)(t.code,{children:`@theme static`}),`: `,(0,s.jsx)(t.code,{children:`--breakpoint-md`}),` para a tela e `,(0,s.jsx)(t.code,{children:`--container-kit-md`}),` para o contêiner, com o mesmo valor.`]}),(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-css`,children:`@theme static {
  --breakpoint-md: 50rem;
  --container-kit-md: 50rem;
}
`})}),(0,s.jsxs)(t.p,{children:[`Sem o `,(0,s.jsx)(t.code,{children:`static`}),`, o Tailwind tira a variável do `,(0,s.jsx)(t.code,{children:`:root`}),` e o JS do kit fica no padrão. O JS lê os valores uma vez, na primeira medida: trocar com o app rodando só vale ao recarregar.`]})]})]})}var f=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,s.jsx)(t,{...e,children:(0,s.jsx)(d,{...e})}):d(e)});export{f as default,u as handle};