import{a as e}from"./components--d_m6tBD.js";import{On as t}from"./base-ui-BfAuwm1M.js";import{n}from"./lib-BE_3nj9W.js";import{r}from"./define-CIHRzsRu.js";import{n as i,t as a}from"./details-DEyVBJfZ.js";import{t as o}from"./doc-example-C7tFWDyI.js";var s=t(),c=`import { Button, Card, Chip, useTheme } from "@geminexus/reactify";

/** Um cartão de pedido com botões tonal e de contorno, que mudam com o tema. */
export function OrderCard({ label }: { label: string }) {
  // Dentro de um \`ThemeScope\`, \`resolvedTheme\` é o tema do escopo.
  const { resolvedTheme } = useTheme();
  return (
    <Card
      headingLevel={3}
      title="Pedido #4820"
      subtitle={\`Padaria Trigo Fino · \${label}\`}
      actions={
        <Chip variant="tonal" color="progress" density="compact">
          Em separação
        </Chip>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="tonal" color="primary">
          Ver fatura
        </Button>
        <Button variant="outlined">Reenviar</Button>
        <span className="text-meta text-muted-foreground">
          tema: <code className="font-mono">{resolvedTheme}</code>
        </span>
      </div>
    </Card>
  );
}
`,l=`import { ThemeScope } from "@geminexus/reactify";

import { OrderCard } from "./order-card";

export default function ThemeSubtree() {
  return (
    <div className="flex w-full flex-col gap-4">
      <OrderCard label="tema da página" />
      {/* #region scope */}
      <ThemeScope theme="dark" className="rounded-lg p-4">
        <OrderCard label="painel escuro" />
      </ThemeScope>
      <ThemeScope theme="light" className="rounded-lg border border-border p-4">
        <OrderCard label="painel claro" />
      </ThemeScope>
      {/* #endregion */}
    </div>
  );
}
`,u=`/* O tema "ocean": só a ação muda (azul-petróleo); os outros tokens chegam do
   tema de baixo. Os seletores compostos com a classe do tema vencem \`.light\` e
   \`.dark\` do kit em qualquer ordem de CSS. */
/* #region css */
.light[data-theme="ocean"] {
  --primary: oklch(0.45 0.09 220);
  --primary-foreground: oklch(0.985 0 0);
  --primary-outline: oklch(0.45 0.09 220);
  --ring: oklch(0.55 0.09 220);
}
.dark[data-theme="ocean"] {
  --primary: oklch(0.45 0.09 220);
  --primary-foreground: oklch(0.985 0 0);
  --primary-outline: oklch(0.78 0.09 220);
  --ring: oklch(0.7 0.09 220);
}
/* #endregion */
`,d=`import { Button, ThemeScope, useTheme } from "@geminexus/reactify";

// No app, o CSS do tema entra junto com o do app: os seletores compostos
// vencem os do kit em qualquer ordem.
import "./ocean.css";

export default function CustomTheme() {
  const { resolvedTheme } = useTheme();
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 p-2">
        <Button variant="flat" color="primary">
          Emitir fatura
        </Button>
        <Button variant="tonal" color="primary">
          Ver cliente
        </Button>
        <span className="text-meta text-muted-foreground">tema do kit</span>
      </div>
      {/* O atributo vai no mesmo elemento da classe do tema: aqui, o \`ThemeScope\`. */}
      <ThemeScope
        theme={resolvedTheme}
        data-theme="ocean"
        className="flex flex-wrap items-center gap-2 rounded-lg p-2"
      >
        <Button variant="flat" color="primary">
          Emitir fatura
        </Button>
        <Button variant="tonal" color="primary">
          Ver cliente
        </Button>
        <span className="text-meta text-muted-foreground">
          <code className="font-mono">data-theme="ocean"</code>
        </span>
      </ThemeScope>
    </div>
  );
}
`,f=`import { ButtonToggle, useTheme, type KitTheme } from "@geminexus/reactify";

import { OrderCard } from "./order-card";

const choices: { value: KitTheme; label: string }[] = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
  { value: "system", label: "Sistema" },
];

export default function ThemeSwitch() {
  // #region use-theme
  const { theme, resolvedTheme, setTheme } = useTheme();
  // #endregion
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <ButtonToggle
          label="Tema"
          mandatory
          items={choices}
          value={[theme]}
          onValueChange={([next]) => next && setTheme(next as KitTheme)}
        />
        <span className="text-meta text-muted-foreground">
          escolha <code className="font-mono">{theme}</code> · em vigor{" "}
          <code className="font-mono">{resolvedTheme}</code>
        </span>
      </div>
      <OrderCard label="tema do app" />
    </div>
  );
}
`,p={toc:[{id:`trocar-o-tema`,title:`Trocar o tema`,level:2},{id:`claro-escuro-e-sistema`,title:`Claro, escuro e sistema`,level:3},{id:`primeira-pintura-sem-piscar`,title:`Primeira pintura sem piscar`,level:2},{id:`tema-numa-subárvore`,title:`Tema numa subárvore`,level:2},{id:`painéis-em-outro-tema`,title:`Painéis em outro tema`,level:3},{id:`tema-próprio`,title:`Tema próprio`,level:2},{id:`tema-ocean`,title:`Tema ocean`,level:3},{id:`conferir-o-contraste`,title:`Conferir o contraste`,level:3}]};function m(e){let t={a:`a`,code:`code`,h2:`h2`,h3:`h3`,p:`p`,pre:`pre`,...n(),...e.components};return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(t.p,{children:[`O tema é uma classe no `,(0,s.jsx)(t.code,{children:`<html>`}),`: `,(0,s.jsx)(t.code,{children:`.light`}),` ou `,(0,s.jsx)(t.code,{children:`.dark`}),`. Os tokens de cor mudam com ela, e as peças do kit seguem sem prop nenhuma. A cor da marca está em `,(0,s.jsx)(t.a,{href:`/conceitos/customizacao`,children:`Customização`}),`; os papéis de cor e o contraste de cada par, em `,(0,s.jsx)(t.a,{href:`/estilos/cor`,children:`Cor`}),`.`]}),`
`,(0,s.jsx)(t.h2,{id:`trocar-o-tema`,children:`Trocar o tema`}),`
`,(0,s.jsxs)(t.p,{children:[`O `,(0,s.jsx)(t.code,{children:`KitProvider`}),` aplica a classe e guarda a escolha. `,(0,s.jsx)(t.code,{children:`theme`}),` é o tema de partida (`,(0,s.jsx)(t.code,{children:`"light"`}),`, `,(0,s.jsx)(t.code,{children:`"dark"`}),`, `,(0,s.jsx)(t.code,{children:`"system"`}),`; o padrão, `,(0,s.jsx)(t.code,{children:`"system"`}),`, segue o sistema e acompanha a troca dele). `,(0,s.jsx)(t.code,{children:`useTheme()`}),` lê e troca:`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`const { theme, resolvedTheme, setTheme } = useTheme();
`})}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`theme`}),` é a escolha; `,(0,s.jsx)(t.code,{children:`resolvedTheme`}),`, o tema em vigor (`,(0,s.jsx)(t.code,{children:`light`}),` ou `,(0,s.jsx)(t.code,{children:`dark`}),`); `,(0,s.jsx)(t.code,{children:`toggleTheme()`}),` alterna os dois. A escolha feita por `,(0,s.jsx)(t.code,{children:`setTheme`}),` fica gravada no `,(0,s.jsx)(t.code,{children:`localStorage`}),` (chave `,(0,s.jsx)(t.code,{children:`themeStorageKey`}),`, padrão `,(0,s.jsx)(t.code,{children:`"kit-theme"`}),`) e vence a prop `,(0,s.jsx)(t.code,{children:`theme`}),` ao recarregar.`]}),`
`,(0,s.jsx)(o,{title:`Claro, escuro e sistema`,example:r(`tema-troca`,{"troca.tsx":f,"order-card.tsx":c},{layout:`app`,height:`content`}),id:`claro-escuro-e-sistema`}),`
`,(0,s.jsxs)(a,{children:[(0,s.jsx)(i,{children:`Tema fixo ou guardado pelo app`}),(0,s.jsxs)(t.p,{children:[`Com `,(0,s.jsx)(t.code,{children:`themeStorageKey={null}`}),`, o kit não grava nem lê: a prop `,(0,s.jsx)(t.code,{children:`theme`}),` vira a única fonte. Use para um tema fixo ou para uma escolha que o app guarda em outro lugar (o perfil da pessoa, por exemplo). Num tema fixo, escreva a mesma classe no `,(0,s.jsx)(t.code,{children:`<html>`}),` e passe o mesmo valor ao `,(0,s.jsx)(t.code,{children:`theme`}),`.`]}),(0,s.jsxs)(t.p,{children:[`Só o provider da raiz cuida do tema: um `,(0,s.jsx)(t.code,{children:`KitProvider`}),` aninhado ignora `,(0,s.jsx)(t.code,{children:`theme`}),` e `,(0,s.jsx)(t.code,{children:`themeStorageKey`}),`.`]})]}),`
`,(0,s.jsx)(t.h2,{id:`primeira-pintura-sem-piscar`,children:`Primeira pintura sem piscar`}),`
`,(0,s.jsxs)(t.p,{children:[`O provider aplica a classe quando o React monta; até lá, a página pinta no claro. Para sair no tema gravado desde a primeira pintura, ponha o `,(0,s.jsx)(t.code,{children:`<KitScript />`}),` no `,(0,s.jsx)(t.code,{children:`<head>`}),`, com a mesma chave do provider. O kit não injeta script: ele fica com o app.`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`const THEME_KEY = "pedidos-theme";

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    // O script muda a classe do \`<html>\` antes da hidratação: a diferença é esperada.
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <KitScript themeStorageKey={THEME_KEY} />
      </head>
      <body>
        <KitProvider theme="system" themeStorageKey={THEME_KEY}>
          {children}
        </KitProvider>
      </body>
    </html>
  );
}
`})}),`
`,(0,s.jsxs)(t.p,{children:[`O `,(0,s.jsx)(t.code,{children:`KitScript`}),` aplica também o tamanho e a densidade da pessoa e a marca do app (veja `,(0,s.jsx)(t.a,{href:`/recursos/configuracao#primeira-pintura-sem-piscar`,children:`Configuração`}),`), e aceita o `,(0,s.jsx)(t.code,{children:`nonce`}),` da CSP. Sem opções, usa a chave `,(0,s.jsx)(t.code,{children:`"kit-theme"`}),` e o tema `,(0,s.jsx)(t.code,{children:`"system"`}),`, os mesmos padrões do provider; `,(0,s.jsx)(t.code,{children:`defaultTheme`}),` muda o tema de quando não há escolha gravada. O `,(0,s.jsx)(t.code,{children:`themeScript()`}),` segue funcionando: é o mesmo script só com a chave e o tema. Com renderização no servidor, marque o `,(0,s.jsx)(t.code,{children:`<html>`}),` com `,(0,s.jsx)(t.code,{children:`suppressHydrationWarning`}),`: o script troca a classe antes de o React hidratar.`]}),`
`,(0,s.jsx)(t.h2,{id:`tema-numa-subárvore`,children:`Tema numa subárvore`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`ThemeScope`}),` aplica um tema a um trecho: um painel escuro numa tela clara, um quadro claro num app escuro. Ele pinta o próprio fundo e o texto; dentro dele, `,(0,s.jsx)(t.code,{children:`useTheme().resolvedTheme`}),` é o tema do escopo, e `,(0,s.jsx)(t.code,{children:`setTheme`}),` continua trocando o app.`]}),`
`,(0,s.jsx)(o,{title:`Painéis em outro tema`,example:r(`tema-subarvore`,{"subarvore.tsx":l,"order-card.tsx":c}),id:`painéis-em-outro-tema`}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-tsx`,children:`<ThemeScope theme="dark" className="rounded-lg p-4">
  <OrderCard label="painel escuro" />
</ThemeScope>
<ThemeScope theme="light" className="rounded-lg border border-border p-4">
  <OrderCard label="painel claro" />
</ThemeScope>
`})}),`
`,(0,s.jsxs)(t.p,{children:[`Uma `,(0,s.jsx)(t.code,{children:`--brand`}),` no próprio `,(0,s.jsx)(t.code,{children:`ThemeScope`}),` (por `,(0,s.jsx)(t.code,{children:`style`}),`) muda a ação, o foco, a seleção e o destaque de texto só naquele trecho: os tokens derivam no bloco do tema, dentro do escopo. Os neutros seguem a marca do escopo só se o app declarar `,(0,s.jsx)(t.code,{children:`--neutral`}),` também nos blocos de tema (veja `,(0,s.jsx)(t.a,{href:`/estilos/cor#neutros`,children:`Cor`}),`).`]}),`
`,(0,s.jsxs)(t.p,{children:[`Os escopos aninham. Os tokens seguem o escopo mais interno em qualquer profundidade; as classes `,(0,s.jsx)(t.code,{children:`dark:`}),` do kit acompanham até três níveis (escuro, claro, escuro). O que abre por portal (menu, diálogo, popover, toast) vai para o `,(0,s.jsx)(t.code,{children:`<body>`}),` e segue o tema do app, não o do escopo.`]}),`
`,(0,s.jsx)(t.h2,{id:`tema-próprio`,children:`Tema próprio`}),`
`,(0,s.jsxs)(t.p,{children:[`Um tema próprio redefine tokens sob `,(0,s.jsx)(t.code,{children:`[data-theme="nome"]`}),`, no mesmo elemento da classe do tema: o `,(0,s.jsx)(t.code,{children:`<html>`}),` para o app todo, ou o `,(0,s.jsx)(t.code,{children:`ThemeScope`}),`, que repassa o atributo. Os tokens que ele não redefine chegam do tema de baixo.`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-css`,children:`.light[data-theme="ocean"] {
  --primary: oklch(0.45 0.09 220);
  --primary-foreground: oklch(0.985 0 0);
  --primary-outline: oklch(0.45 0.09 220);
  --ring: oklch(0.55 0.09 220);
}
.dark[data-theme="ocean"] {
  --primary: oklch(0.45 0.09 220);
  --primary-foreground: oklch(0.985 0 0);
  --primary-outline: oklch(0.78 0.09 220);
  --ring: oklch(0.7 0.09 220);
}
`})}),`
`,(0,s.jsx)(o,{title:`Tema ocean`,example:r(`tema-tema-proprio`,{"tema-proprio.tsx":d,"ocean.css":u}),id:`tema-ocean`}),`
`,(0,s.jsxs)(a,{children:[(0,s.jsx)(i,{children:`Por que o seletor composto`}),(0,s.jsxs)(t.p,{children:[`Escreva `,(0,s.jsx)(t.code,{children:`.light[data-theme="nome"]`}),` e `,(0,s.jsx)(t.code,{children:`.dark[data-theme="nome"]`}),`, nunca o descendente (`,(0,s.jsx)(t.code,{children:`.dark [data-theme="nome"]`}),`): ele casa com qualquer ancestral `,(0,s.jsx)(t.code,{children:`.dark`}),` e vaza o escuro para um `,(0,s.jsx)(t.code,{children:`ThemeScope theme="light"`}),` dentro do app escuro. O composto também vence os seletores do kit (`,(0,s.jsx)(t.code,{children:`:root`}),`, `,(0,s.jsx)(t.code,{children:`.light`}),`, `,(0,s.jsx)(t.code,{children:`.dark`}),`) por especificidade, então o CSS vale em qualquer ordem.`]}),(0,s.jsxs)(t.p,{children:[`Num app com tema próprio, todo `,(0,s.jsx)(t.code,{children:`ThemeScope`}),` repete o atributo (`,(0,s.jsx)(t.code,{children:`<ThemeScope theme="dark" data-theme="ocean">`}),`); sem ele, o trecho volta aos tokens do kit.`]})]}),`
`,(0,s.jsx)(t.h3,{id:`conferir-o-contraste`,children:`Conferir o contraste`}),`
`,(0,s.jsxs)(t.p,{children:[(0,s.jsx)(t.code,{children:`checkThemeContrast`}),` (de `,(0,s.jsx)(t.code,{children:`@geminexus/reactify/foundations/theme-contrast`}),`) confere um tema contra os mesmos pares que os temas do kit passam e devolve os que reprovam; lista vazia é tema aprovado. Ele pede o valor resolvido de todos os tokens: parta de `,(0,s.jsx)(t.code,{children:`kitThemeValues`}),` e troque só os que o tema redefine. O segundo argumento é o tema de baixo (`,(0,s.jsx)(t.code,{children:`"light"`}),`, o padrão, ou `,(0,s.jsx)(t.code,{children:`"dark"`}),`).`]}),`
`,(0,s.jsx)(t.pre,{children:(0,s.jsx)(t.code,{className:`language-ts`,children:`// Parta dos valores do kit e troque só o que o tema redefine.
const oceanLight = {
  ...kitThemeValues.light,
  primary: "oklch(0.45 0.09 220)",
  "primary-foreground": "oklch(0.985 0 0)",
  "primary-outline": "oklch(0.45 0.09 220)",
  ring: "oklch(0.55 0.09 220)",
};
const oceanDark = {
  ...kitThemeValues.dark,
  primary: "oklch(0.45 0.09 220)",
  "primary-foreground": "oklch(0.985 0 0)",
  "primary-outline": "oklch(0.78 0.09 220)",
  ring: "oklch(0.7 0.09 220)",
};

// Cada tema com a sua base. Lista vazia: o tema passa; cada falha traz o par
// e a razão medida.
export const failures = [
  ...checkThemeContrast(oceanLight, "light"),
  ...checkThemeContrast(oceanDark, "dark"),
].map(({ pair, ratio }) => \`\${pair.name}: \${ratio.toFixed(2)} (mínimo \${pair.min})\`);
`})}),`
`,(0,s.jsxs)(t.p,{children:[`Ponha a conferência num teste do app (`,(0,s.jsx)(t.code,{children:`expect(failures).toEqual([])`}),`): o tema que reprova não chega à tela.`]}),`
`,(0,s.jsxs)(t.p,{children:[`O tema próprio escrito do zero, sem partir de `,(0,s.jsx)(t.code,{children:`kitThemeValues`}),`, precisa trazer todos os tokens de `,(0,s.jsx)(t.code,{children:`kitThemeTokens`}),`, entre eles `,(0,s.jsx)(t.code,{children:`link`}),`, `,(0,s.jsx)(t.code,{children:`text-highlight`}),`, `,(0,s.jsx)(t.code,{children:`text-highlight-foreground`}),` e `,(0,s.jsx)(t.code,{children:`brand-accent-foreground`}),`. Os pares de contraste conferem também o link sobre o fundo e o cartão, o texto sobre o destaque de texto e o texto teal sobre o fundo e o cartão.`]}),`
`,(0,s.jsxs)(t.p,{children:[`Para a marca do tema, `,(0,s.jsx)(t.code,{children:`checkThemeHues`}),` (o mesmo subcaminho) confere a distância de matiz até o erro e o andamento (veja `,(0,s.jsx)(t.a,{href:`/estilos/cor#marca-perto-do-erro`,children:`Cor`}),`).`]})]})}var h=e(function(e={}){let{wrapper:t}={...n(),...e.components};return t?(0,s.jsx)(t,{...e,children:(0,s.jsx)(m,{...e})}):m(e)});export{h as default,p as handle};