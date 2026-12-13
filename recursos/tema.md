# Tema

Claro, escuro ou o do sistema, com troca ao vivo, primeira pintura sem piscar, tema numa subárvore e tema próprio com o contraste conferido.

O tema é uma classe no `<html>`: `.light` ou `.dark`. Os tokens de cor mudam com ela, e as peças do kit seguem sem prop nenhuma. A cor da marca está em [Customização](https://geminexus.github.io/Reactify/conceitos/customizacao.md); os papéis de cor e o contraste de cada par, em [Cor](https://geminexus.github.io/Reactify/estilos/cor.md).

## Trocar o tema

O `KitProvider` aplica a classe e guarda a escolha. `theme` é o tema de partida (`"light"`, `"dark"`, `"system"`; o padrão, `"system"`, segue o sistema e acompanha a troca dele). `useTheme()` lê e troca:

```tsx
const { theme, resolvedTheme, setTheme } = useTheme();
```

`theme` é a escolha; `resolvedTheme`, o tema em vigor (`light` ou `dark`); `toggleTheme()` alterna os dois. A escolha feita por `setTheme` fica gravada no `localStorage` (chave `themeStorageKey`, padrão `"kit-theme"`) e vence a prop `theme` ao recarregar.

### Claro, escuro e sistema

```tsx title="troca.tsx"
import { ButtonToggle, useTheme, type KitTheme } from "@geminexus/reactify";

import { OrderCard } from "./order-card";

const choices: { value: KitTheme; label: string }[] = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
  { value: "system", label: "Sistema" },
];

function ThemeSwitch() {
  const { theme, resolvedTheme, setTheme } = useTheme();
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
```

```tsx title="order-card.tsx"
import { Button, Card, Chip, useTheme } from "@geminexus/reactify";

/** Um cartão de pedido com botões tonal e de contorno, que mudam com o tema. */
export function OrderCard({ label }: { label: string }) {
  // Dentro de um `ThemeScope`, `resolvedTheme` é o tema do escopo.
  const { resolvedTheme } = useTheme();
  return (
    <Card
      headingLevel={3}
      title="Pedido #4820"
      subtitle={`Padaria Trigo Fino · ${label}`}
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
```

Tema fixo ou guardado pelo app

Com `themeStorageKey={null}`, o kit não grava nem lê: a prop `theme` vira a única fonte. Use para um tema fixo ou para uma escolha que o app guarda em outro lugar (o perfil da pessoa, por exemplo). Num tema fixo, escreva a mesma classe no `<html>` e passe o mesmo valor ao `theme`.

Só o provider da raiz cuida do tema: um `KitProvider` aninhado ignora `theme` e `themeStorageKey`.

## Primeira pintura sem piscar

O provider aplica a classe quando o React monta; até lá, a página pinta no claro. Para sair no tema gravado desde a primeira pintura, ponha o `<KitScript />` no `<head>`, com a mesma chave do provider. O kit não injeta script: ele fica com o app.

```tsx
const THEME_KEY = "pedidos-theme";

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    // O script muda a classe do `<html>` antes da hidratação: a diferença é esperada.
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
```

O `KitScript` aplica também o tamanho e a densidade da pessoa e a marca do app (veja [Configuração](https://geminexus.github.io/Reactify/recursos/configuracao.md#primeira-pintura-sem-piscar)), e aceita o `nonce` da CSP. Sem opções, usa a chave `"kit-theme"` e o tema `"system"`, os mesmos padrões do provider; `defaultTheme` muda o tema de quando não há escolha gravada. O `themeScript()` segue funcionando: é o mesmo script só com a chave e o tema. Com renderização no servidor, marque o `<html>` com `suppressHydrationWarning`: o script troca a classe antes de o React hidratar.

## Tema numa subárvore

`ThemeScope` aplica um tema a um trecho: um painel escuro numa tela clara, um quadro claro num app escuro. Ele pinta o próprio fundo e o texto; dentro dele, `useTheme().resolvedTheme` é o tema do escopo, e `setTheme` continua trocando o app.

### Painéis em outro tema

```tsx title="subarvore.tsx"
import { ThemeScope } from "@geminexus/reactify";

import { OrderCard } from "./order-card";

function ThemeSubtree() {
  return (
    <div className="flex w-full flex-col gap-4">
      <OrderCard label="tema da página" />
      <ThemeScope theme="dark" className="rounded-lg p-4">
        <OrderCard label="painel escuro" />
      </ThemeScope>
      <ThemeScope theme="light" className="rounded-lg border border-border p-4">
        <OrderCard label="painel claro" />
      </ThemeScope>
    </div>
  );
}
```

```tsx title="order-card.tsx"
import { Button, Card, Chip, useTheme } from "@geminexus/reactify";

/** Um cartão de pedido com botões tonal e de contorno, que mudam com o tema. */
export function OrderCard({ label }: { label: string }) {
  // Dentro de um `ThemeScope`, `resolvedTheme` é o tema do escopo.
  const { resolvedTheme } = useTheme();
  return (
    <Card
      headingLevel={3}
      title="Pedido #4820"
      subtitle={`Padaria Trigo Fino · ${label}`}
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
```

```tsx
<ThemeScope theme="dark" className="rounded-lg p-4">
  <OrderCard label="painel escuro" />
</ThemeScope>
<ThemeScope theme="light" className="rounded-lg border border-border p-4">
  <OrderCard label="painel claro" />
</ThemeScope>
```

Uma `--brand` no próprio `ThemeScope` (por `style`) muda a ação, o foco, a seleção e o destaque de texto só naquele trecho: os tokens derivam no bloco do tema, dentro do escopo. Os neutros seguem a marca do escopo só se o app declarar `--neutral` também nos blocos de tema (veja [Cor](https://geminexus.github.io/Reactify/estilos/cor.md#neutros)).

Os escopos aninham. Os tokens seguem o escopo mais interno em qualquer profundidade; as classes `dark:` do kit acompanham até três níveis (escuro, claro, escuro). O que abre por portal (menu, diálogo, popover, toast) vai para o `<body>` e segue o tema do app, não o do escopo.

## Tema próprio

Um tema próprio redefine tokens sob `[data-theme="nome"]`, no mesmo elemento da classe do tema: o `<html>` para o app todo, ou o `ThemeScope`, que repassa o atributo. Os tokens que ele não redefine chegam do tema de baixo.

```css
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
```

### Tema ocean

```tsx title="tema-proprio.tsx"
import { Button, ThemeScope, useTheme } from "@geminexus/reactify";

// No app, o CSS do tema entra junto com o do app: os seletores compostos
// vencem os do kit em qualquer ordem.
import "./ocean.css";

function CustomTheme() {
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
      {/* O atributo vai no mesmo elemento da classe do tema: aqui, o `ThemeScope`. */}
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
```

```css title="ocean.css"
/* O tema "ocean": só a ação muda (azul-petróleo); os outros tokens chegam do
   tema de baixo. Os seletores compostos com a classe do tema vencem `.light` e
   `.dark` do kit em qualquer ordem de CSS. */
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
```

Por que o seletor composto

Escreva `.light[data-theme="nome"]` e `.dark[data-theme="nome"]`, nunca o descendente (`.dark [data-theme="nome"]`): ele casa com qualquer ancestral `.dark` e vaza o escuro para um `ThemeScope theme="light"` dentro do app escuro. O composto também vence os seletores do kit (`:root`, `.light`, `.dark`) por especificidade, então o CSS vale em qualquer ordem.

Num app com tema próprio, todo `ThemeScope` repete o atributo (`<ThemeScope theme="dark" data-theme="ocean">`); sem ele, o trecho volta aos tokens do kit.

### Conferir o contraste

`checkThemeContrast` (de `@geminexus/reactify/foundations/theme-contrast`) confere um tema contra os mesmos pares que os temas do kit passam e devolve os que reprovam; lista vazia é tema aprovado. Ele pede o valor resolvido de todos os tokens: parta de `kitThemeValues` e troque só os que o tema redefine. O segundo argumento é o tema de baixo (`"light"`, o padrão, ou `"dark"`).

```ts
// Parta dos valores do kit e troque só o que o tema redefine.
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
].map(({ pair, ratio }) => `${pair.name}: ${ratio.toFixed(2)} (mínimo ${pair.min})`);
```

Ponha a conferência num teste do app (`expect(failures).toEqual([])`): o tema que reprova não chega à tela.

O tema próprio escrito do zero, sem partir de `kitThemeValues`, precisa trazer todos os tokens de `kitThemeTokens`, entre eles `link`, `text-highlight`, `text-highlight-foreground` e `brand-accent-foreground`. Os pares de contraste conferem também o link sobre o fundo e o cartão, o texto sobre o destaque de texto e o texto teal sobre o fundo e o cartão.

Para a marca do tema, `checkThemeHues` (o mesmo subcaminho) confere a distância de matiz até o erro e o andamento (veja [Cor](https://geminexus.github.io/Reactify/estilos/cor.md#marca-perto-do-erro)).
