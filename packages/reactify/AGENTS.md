# @geminexus/reactify — guia para agentes

Para quem **usa** o pacote num app. Kit de UI genérico para React 19:
componentes, tema e utilitários.

## Instalação e peers

```sh
pnpm add @geminexus/reactify react react-dom tailwindcss zod react-hook-form
pnpm add @fontsource-variable/inter @fontsource-variable/jetbrains-mono
```

Peers: `react` e `react-dom` ^19.2.7, `tailwindcss` ^4, `zod` ^4 (o schema do
app entra no `FormBuilder`; duas cópias do Zod quebram a validação) e
`react-hook-form` ^7.92, a versão testada (o `component` de um campo lê e escreve os vizinhos
pelo `useFormContext`; duas cópias não se enxergam). Os peers
`storybook`, `@storybook/react-vite` e `@storybook/addon-docs` (^11) são
opcionais: só para `@geminexus/reactify/storybook/*`. O pacote é ESM, e os
tipos servem `moduleResolution` `bundler` e `nodenext`.

O `FormSections` usa o `useForm` do app; para validar esse formulário com o
schema zod, o app instala o resolver dele (`pnpm add @hookform/resolvers`) e
passa ao `useForm` o `zodResolver` com o mapa de erros do kit, para que as
mensagens do zod saiam no idioma do `KitProvider` (sem ele, saem em inglês):

```tsx
import { useMemo } from "react";
import { useKit } from "@geminexus/reactify";
import { createKitErrorMap } from "@geminexus/reactify/helpers";
import { zodResolver } from "@hookform/resolvers/zod";

const { messages, locale } = useKit();
const errorMap = useMemo(() => createKitErrorMap(messages, locale), [messages, locale]);
const form = useForm({
  resolver: zodResolver(schema, { error: errorMap }),
});
```

Dentro do `FormBuilder` o mapa já vem ligado.

## Setup do app

Seis passos, todos na raiz do app: CSS, marca, tema escuro, `KitProvider`,
ícones e, no Next.js, o import pela raiz. Nada além disso é global: o
`KitProvider` monta o que o kit precisa (`Toaster`, host do `confirm()`).

### CSS

O pacote não traz CSS de utilitários pronto: o Tailwind do app o gera lendo o
`dist`. No CSS de entrada do app, duas linhas do kit:

```css
@import "tailwindcss";
@import "@geminexus/reactify/styles/theme.css";
@import "@fontsource-variable/inter";
@import "@fontsource-variable/jetbrains-mono";
```

O `theme.css` já traz o `@source` do `dist`: não escreva caminho de
`node_modules`. As fontes (Inter e JetBrains Mono) ficam fora do tema:
sem os dois `@import` delas, o texto usa a fonte do sistema.

- **Camada base (opcional):** `@import "@geminexus/reactify/styles/base.css";`
  logo depois do `theme.css` (a ordem `tailwindcss`, `theme.css`, `base.css`
  é contrato) põe `h1`–`h3`, `p`, `small`, `code`, `mark` e o `a` sem classe
  nos papéis do tema; a classe do app e as peças do kit vencem.
- **Papéis de texto:** `text-display`, `text-heading`, `text-title`,
  `text-body`, `text-ui`, `text-meta`, mais `text-label` (rótulo em caixa
  alta), `text-count` (selo de contagem, tabular) e `text-code` (mono); o
  utilitário `link` é o link do kit. Família e caixa por papel:
  `--text-<papel>--font-family` e `--text-<papel>--text-transform`.

### Configuração do kit (`createKit`)

O caminho principal: um objeto tipado, criado uma vez e passado ao provider.
Ele junta o visual (`brand`, `brandAccent`, `neutral`, `radius`, `font`,
`scale`, `density`) e o que o provider já aceita (`locale`, `currency`, `messages`,
`icons`, `defaults`, `display`, `toaster`) mais `preferences`.

```tsx
import { KitProvider, createKit } from "@geminexus/reactify";

const kit = createKit({
  brand: "#16a34a", // qualquer cor CSS; primária, contorno e foco derivam dela
  brandAccent: "#0ea5e9",
  neutral: "#16a34a", // de onde saem fundo, cartão e borda: o matiz, com pouca croma
  radius: "md", // "none" | "sm" | "md" | "lg" | "full"
  font: { sans: "'Geist Variable', sans-serif" },
  scale: { mobile: 1.0667 }, // número ou valor por breakpoint (padrão: este)
  density: "default", // ou valor por breakpoint
  preferences: { storageKey: "kit", defaults: { theme: "system", size: "default" } },
  locale: "pt-BR",
  currency: "BRL",
});

<KitProvider kit={kit} linkRenderer={linkRenderer} currentPath={pathname}>
  {app}
</KitProvider>;
```

A prop solta do `KitProvider` vence a mesma chave do `kit`. Valor inválido
(cor recusada, escala fora de 0,5 a 2, raio ou breakpoint desconhecido) gera
`console.error` em dev e cai no padrão. As chaves visuais só valem no provider
da raiz (o aninhado avisa e ignora).

- **Temas prontos**: `themePreset(nome)` devolve `brand`, `brandAccent`,
  `neutral`, `radius` e `font` de um dos sete temas do kit (`default`, `graphite`,
  `forest`, `lagoon`, `iris`, `honey`, `rose`); espalhe no `createKit` e
  sobrescreva por chave (`createKit({ ...themePreset("forest"), brand:
"#166534" })`) ou passe ao `updateConfig`. `themePresets` (`{ name, config
}[]`) alimenta o seletor do app; os rótulos são do app. Todos passam o
  contraste no claro e no escuro e só usam fontes do sistema (no título).
- **Trocar com o app rodando**: `const { config, updateConfig, resetConfig } =
useKitConfig()`; `updateConfig({ brand: tenant.color, radius: "lg" })`
  mescla por chave, vale até o valor-base efetivo da chave mudar (a prop solta ou, sem prop, o
  `kit`), `undefined` no patch remove a troca da chave, e vai direto ao `<html>`, sem
  recarregar e sem `nonce`. `onConfigChange(config, changed)` no provider
  avisa cada troca.
- **O kit não grava a config do app; o app intercepta.** Receita: no
  bootstrap, leia do armazenamento do app e passe ao `createKit`; grave no
  `onConfigChange`. Ele recebe a config inteira (com os elementos React de
  `icons`, `messages` e funções): grave só as chaves visuais.

  ```tsx
  const saved = readJson(localStorage.getItem("app-kit")); // do app, não do kit
  const kit = createKit({ ...base, ...saved });

  function saveVisual({ brand, brandAccent, radius, font, scale, density }: KitConfig) {
    localStorage.setItem(
      "app-kit",
      JSON.stringify({ brand, brandAccent, radius, font, scale, density }),
    );
  }

  <KitProvider kit={kit} onConfigChange={saveVisual}>
  ```

  Numa SPA não pisca: o provider escreve as variáveis antes da primeira
  pintura do React. Com HTML do servidor, passe os mesmos valores ao script
  de inicialização (`config`, abaixo).

- **Preferências da pessoa** (gravadas no navegador, aplicadas antes da
  primeira pintura): `const { preferences, setPreference, resetPreferences } =
useKitPreferences()`; `setPreference("size", "large")` (`"small"`,
  `"default"`, `"large"`, `"x-large"`: 0,9, 1, 1,125 e 1,25 por cima da escala
  do app), `setPreference("density", "compact")`, `setPreference("theme",
"dark")`. Ficam no `localStorage` em `kit-theme`, `kit-size` e
  `kit-density` (o prefixo é `preferences.storageKey`, padrão `kit`;
  `themeStorageKey` vence o prefixo só no tema; `storageKey: null` não grava).
  Guardar em outro lugar: `storageKey: null` com `preferences.value` e
  `preferences.onChange`. `size` e `density` sem valor seguem o app. Os
  `data-*` do `<html>` são estáveis: `data-size`, `data-density`.
- **Escala**: é um multiplicador, sem mexer no `font-size` do `html`
  (breakpoints não se movem). Escala `--spacing` (todo `p-*`, `gap-*`,
  `size-*`, **também no código do app**), o texto (papéis e `text-xs`…
  `text-4xl` do Tailwind), as alturas de densidade e os raios; não escala
  breakpoints, larguras máximas (`--container-*`), bordas de 1px nem o
  contorno de foco. O padrão é `{ mobile: 1.0667 }`: abaixo do breakpoint do
  celular (`display.mobileBreakpoint`) a UI fica cerca de 6,7% maior (o texto
  de 15px vira 16px). `scale: 1` mantém o tamanho anterior.
- **Densidade, da mais forte à mais fraca**: a prop `density` escrita no uso;
  os `KitDefaults` da árvore; a preferência da pessoa; a `density` do
  `createKit` e o `defaults.global.density` do provider (só por CSS, no
  `data-kit-density` do `<html>`). Sem prop nem `KitDefaults`, seguem a
  densidade da subárvore os campos com moldura, `Card`, `List` e `ListItem`,
  `DataTable`, `Chip` e `ChipGroup`, `Alert`, `Pagination`, `ButtonToggle` e o
  `Skeleton` (`table`, `list` e `card`); a `List` em linhas, sem densidade
  nenhuma, fica no `comfortable`.
- **Riscos**: redefinir `--spacing` muda o layout do app medido em px fixo
  (o `p-4` do app cresce junto); o estilo inline que o `createKit` escreve no
  `<html>` (`--brand` etc.) vence o `:root` do app, então misture os dois
  caminhos com cuidado; `x-large` no celular (1,25 × 1,0667) pode apertar
  peças densas, confira em 390px.

### CSS cru, marca e tema escuro (porta avançada)

Sem `createKit`, o CSS continua valendo. O tema padrão é azul (`--brand:
#087cf0`) com acento teal, sobre neutros frios, em Inter. A marca é uma
variável: `:root { --brand: <cor>; }`. O kit deriva dela primária, contorno e
foco nos dois temas; um `ThemeScope` dentro do app segue a mesma marca. Para
trocá-la numa subárvore, ponha `--brand` no mesmo elemento da classe do tema
(`.light`, `.dark` ou o `ThemeScope`). A derivação usa cor relativa do CSS:
Chrome 119, Firefox 128 ou Safari 16.4 no mínimo.

O acento teal da marca é `--brand-accent` (classe `brand-accent`), só para
marca pequena decorativa, nunca texto, botão ou fundo; texto teal usa
`--brand-accent-foreground` (`text-brand-accent-foreground`), que deriva do
acento e passa AA sobre fundo e cartão. Troca-se no `:root`, como `--brand`.

Os neutros (fundo, tinta, cartão, borda, sombra) saem de `--neutral`, cujo
padrão não segue a marca; `:root { --neutral: var(--brand) }` os tinge por
ela (para seguir a marca de um `ThemeScope`, declare em `:root, .light,
.dark`). Marca perto do vermelho do erro gera aviso em dev no `createKit`;
para a marca só em CSS, `checkThemeHues` (de
`@geminexus/reactify/foundations/theme-contrast`) confere num teste.

O tema vai como classe no `<html>` (`.dark` ou `.light`; sem classe, claro).
`useTheme()` (de `@geminexus/reactify/lib/theme`) devolve `theme`,
`resolvedTheme`, `setTheme` e `toggleTheme()`, que alterna claro e escuro.

### Primeira pintura e CSP

Para a página sair já no tema, no tamanho, na densidade e na marca certos, ponha
o script de inicialização no `<head>`, antes do CSS. Três formas, todas do
pacote (`themeScript()` segue funcionando, só com tema):

1. `kitScript(options)`: a string para um `<script>` inline.
2. `<KitScript nonce={nonce} {...options} />`: o componente, com o `nonce` da
   CSP (`script-src 'nonce-…'`).
3. O arquivo `@geminexus/reactify/kit-init.js` (script clássico, IIFE), para a
   CSP `script-src 'self'` sem `nonce`. No Vite:
   `import kitInitUrl from "@geminexus/reactify/kit-init.js?url"`; no Next,
   copie `node_modules/@geminexus/reactify/dist/kit-init.js` para `public/`.
   Ele lê as opções dos `data-*` da própria tag: `data-storage-key`,
   `data-no-storage`, `data-theme-storage-key`, `data-default-theme`,
   `data-default-size`, `data-default-density`, `data-mobile-breakpoint` e
   `data-config` (JSON da config visual). Valor inválido é descartado em
   silêncio.

```tsx
<head>
  <KitScript nonce={nonce} config={kit} />
</head>
```

`options`: `storageKey`, `themeStorageKey`, `defaultTheme`, `defaultSize`,
`defaultDensity`, `mobileBreakpoint` e `config`. Do `config` (a config
inteira do `createKit`) só a parte visual vai ao script; a chave, os padrões e
o breakpoint saem de `preferences` e `display`, e a opção explícita vence;
com `preferences.value` controlado o script não lê o armazenamento. Use a
mesma chave do provider e marque o `<html>` com `suppressHydrationWarning`.

**CSP estrita.** O kit roda com `script-src 'self'` e `style-src 'self'`.

- O CSS de terceiros (sonner e Base UI) já vem no `theme.css`. O sonner
  ainda tenta injetar um `<style>` ao carregar. A CSP o barra com um erro no
  console (e um relatório, se houver `report-to`), sem efeito na tela.
- Passe o `nonce` da requisição ao provider (`<KitProvider nonce={nonce}>`):
  ele chega aos scripts do Base UI e ao `KitScript` de dentro do provider. Não
  monte um `CSPProvider` do Base UI por fora: o do kit o substitui. O `nonce`
  dos scripts do próprio React vai no `renderToReadableStream` do app.
- SPA (render só no cliente): nada mais.
- SSR ou pré-render: o HTML traz `style="…"` (inputs escondidos do Base UI,
  variáveis do kit, cores do realce), que a hidratação não reaplica. Libere só
  os atributos: `style-src-attr 'unsafe-inline'`. `<style>` e scripts seguem
  barrados.
- Zod sem `unsafe-eval`: `z.config({ jitless: true })` no bootstrap evita o
  teste de `new Function` que gera o relatório.

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…';
  style-src 'self'; style-src-attr 'unsafe-inline'
```

### `KitProvider`

Monte uma vez, na raiz, dentro do router (para ler a rota). Ele já monta o
`Toaster` e o host do `confirm()`: não ponha um `<Toaster />` seu dentro dele.

```tsx
import { KitProvider } from "@geminexus/reactify/lib/kit-provider";

// React Router. Fora do componente: a função é estável.
const linkRenderer = createLinkRenderer(Link);
// Next.js: createLinkRenderer(Link, { router: "next" }), com usePathname().
// TanStack Router: createLinkRenderer(Link, { router: "tanstack" }), com
// useRouterState({ select: (s) => s.location.pathname }).

const { pathname } = useLocation();

<KitProvider
  locale="pt-BR"
  currency="BRL"
  linkRenderer={linkRenderer}
  currentPath={pathname}
  display={{ mobileBreakpoint: "md" }}
  toaster={{ position: "top-right" }}
>
  {app}
</KitProvider>;
```

Sem o provider o kit funciona (textos pt-BR, `<a href>`), mas `confirm()`
rejeita. `Page` (e as demais peças) também não exigem o `AppShell`: numa tela sem
shell, ponha o `Page` direto no corpo da rota. Props:

- `locale`: formatação (números, moeda, datas, ordenação, validação, campo de
  data) e, quando há catálogo (pt-BR e en-US), os textos do kit. Outro
  locale cai em pt-BR com um aviso, até você dar `messages` para ele;
- `messages`: textos a trocar. Um objeto parcial vale sobre o catálogo do
  `locale`; um mapa por locale (`{ "es-ES": { retry: "Reintentar" } }`) usa a
  entrada do `locale` ativo (a exata ou a da mesma língua), e o que falta
  vem do catálogo embutido do `locale` (o en-US para `en-*`) ou, se não há
  catálogo, do pt-BR. `enUSMessages` está em `lib/messages/en-US`. Provider
  aninhado: sem `locale` novo, herda as mensagens de fora; com `locale` novo,
  vale o catálogo dele (as trocas parciais de fora não passam, o mapa por
  locale continua);
- `dateLocale`: locale do calendário (`react-day-picker/locale`) para uma
  língua que o kit não traz (ele conhece pt-BR, pt-PT, en-US, en e es);
- `currency`: moeda ISO 4217 (padrão `BRL`);
- `linkRenderer`: o link do router. Crie com `createLinkRenderer(Link, opções)`
  (de `helpers`), uma vez, fora do componente: destino interno vai pelo `Link`
  e o externo fica num `<a>`. `router` diz como o destino vira props:
  `"react-router"` (padrão, `to`), `"next"` (`href`) ou `"tanstack"` (`to`,
  `search` em objeto e `hash`; `parseSearch` quando o router tem leitura de
  busca própria); `linkProps(href)` monta as props para outro router ou rota
  tipada. À mão, é `(href, children, props) => ReactElement`: espalhe `props`
  no elemento. **Tem de ser função estável**: uma nova a cada render recria o
  contexto e redesenha tudo que o lê;
- `currentPath`: o caminho da página aberta (a query e o hash são ignorados).
  `Drawer`, `BottomNav`, `NavList` e `Tabs` por `href` marcam o item ativo
  sozinhos: vale o `href` mais longo que é o caminho ou um prefixo dele
  (`exact` no item exige o caminho inteiro). O `activeId` escrito no uso
  vence. Para ler a rota numa peça própria, use `useCurrentPath()` (de
  `helpers`); o `useKit()` não a traz, para a troca de página não redesenhar
  tudo que lê o kit;
- `display.mobileBreakpoint`: o breakpoint do celular do app (`sm`, `md`, `lg` ou
  `xl`; padrão `md`), lido pelo `Dialog` (sheet), pelo `Sidebar` e pelo
  `AppShell`. `useDisplay()` (de `helpers`) devolve `mobile`, `name`,
  `smAndUp`…`xlAndUp` e `smAndDown`…`lgAndDown` (ver "Breakpoints", em
  "Helpers");
- `kit`, `onConfigChange` e `preferences`: a config do app e as preferências
  da pessoa (seção anterior);
- `toaster`: config do `Toaster` que o provider monta; `false` não monta, e
  aí o app monta o dele;
- `nonce`: o `nonce` da CSP da requisição, para os scripts do Base UI e o
  `KitScript` de dentro (só o da raiz vale; ver "CSP estrita");
- `defaults`: `KitDefaults` (abaixo); `icons`: ícones por papel (abaixo);
  `theme` e `themeStorageKey`: o tema inicial e a chave gravada.

Objetos inline e iguais não recriam o contexto; função inline sim (passe o
`linkRenderer` e as mensagens-função estáveis). Customização, da mais ampla
à mais local: tema, `defaults`, props de vocabulário (`variant`, `color`,
`density`, `rounded`), `className`, `classNames` (por parte), `slots`
(conteúdo por parte) e `icons`.

Nas peças com estado (Button, Chip, ListItem, NavList, Tabs, e as partes da
lista na Drawer), cada parte de
`classNames` aceita também uma função do estado:
`classNames={{ label: ({ selected }) => (selected ? "font-semibold" : undefined) }}`.
O estado usa os nomes dos atributos `data-*` estáveis da peça, listados em
`<nome>States` (`chipStates`, `tabsStates`…): para estilizar só por CSS, use
`data-selected:` no Tailwind ou `[data-selected]`. Booleano é presente só
quando verdadeiro; o enumerado (`data-orientation` das `Tabs`, `data-status`
do `Stepper`, `data-mode` da `Drawer`) traz o valor. Esses atributos são
contrato: não mudam de nome entre versões menores. Numa peça própria que
repassa `classNames` com função, `resolvePartClass(valor, estado)` (de
`lib/customization`) dá a classe da parte; o tipo é
`ClassNames<Parte, Estado>`.

O `data-slot` que o kit põe nos elementos é detalhe interno, sempre com o
prefixo da raiz (`data-table-cell`, `command-palette-item`): pode mudar de nome
numa versão menor. Não o use como seletor no CSS nem no teste do app; para
ajustar uma parte, use `classNames`; para achar um elemento, `data-testid` ou
o papel acessível. Os `data-*` de estado (`<nome>States`) seguem contrato.

### Subpeças: `slotProps`

Peça que desenha outra peça do kit dentro dela (o `Button` da confirmação, a
`Pagination` da tabela, o `Chip` do grupo) deixa ajustá-la por `slotProps`,
par do `slots`: a chave é o nome da subpeça em lowerCamel, ou o papel quando
são duas iguais (`confirmButton`, `cancelButton`), e o valor são as props que
a peça deixa trocar (um `Pick` das props da subpeça, em `<Nome>SlotProps`).
Subpeça ou prop fora do mapa não compila; o que a peça controla (`page`,
`onPageChange`, `children`) fica de fora.

```tsx
<Confirmation
  title="Cancelar o pedido?"
  confirmLabel="Cancelar pedido"
  destructive
  onConfirm={cancelOrder}
  slotProps={{ confirmButton: { variant: "tonal" }, dialog: { size: "md" } }}
/>
<DataTable items={orders} columns={columns} slotProps={{ pagination: { layout: "compact" } }} />
```

Precedência, do que vence para o que perde: o `slotProps` da instância, o
`slotProps` da peça nos `KitDefaults` (`DataTable: { slotProps: { pagination:
… } }`), o que a peça passa por dentro, a chave da própria subpeça nos
`KitDefaults` (`Pagination: …`) e o padrão da subpeça. Valor: vence a camada
mais forte que o define (`undefined` não conta, `null` conta). `className` e
`classNames` somam em todas as camadas (no conflito, vence a mais forte);
`slots` vence parte a parte; eventos (`on…`) encadeiam, o mais forte primeiro;
`style` mescla por propriedade; `ref` vai a todas. Numa peça própria que
compõe subpeças do kit, `mergeSlotProps(padrão, slotProps?.chave)` (de
`lib/customization`) aplica as mesmas regras. Os caminhos achatados que já
existiam (`classNames.confirm`/`cancel` da `Confirmation`) continuam e somam.

O `itemProps` (no item de uma lista de ações, abas, chips) segue a ordem
inversa: o kit primeiro, porque o estado do item (papel, foco, seleção, o
`preventDefault` do desabilitado) precisa valer antes de o seu evento rodar.

### Ícones

`icons` troca os ícones que o kit desenha, por papel (`close`, `check`,
`loading`, `prev`…; o padrão é lucide). Passe o ícone sem tamanho (o kit
dimensiona o `<svg>` por CSS e tira do `className` as classes `size-*`,
`w-*`, `h-*`). O objeto pode ser inline: o kit o compara por valor, e um
igual ao anterior não redesenha nada; só função dentro dele precisa ser
estável.

### Next.js

Para o import pela raiz não puxar o pacote inteiro no dev, em
`next.config`: `experimental: { optimizePackageImports: ["@geminexus/reactify"] }`.

## Imports

Importe pela raiz; os subcaminhos importam o mesmo módulo e valem como
alternativa.

- `@geminexus/reactify`: a raiz traz os componentes da tabela abaixo, os
  helpers, os módulos de `lib` listados abaixo e os tipos do vocabulário
  (`KitColor`, `KitTone`, `KitVariant`, `KitDensity`, `KitRounded`):
  `import { Button, DataTable, KitProvider } from "@geminexus/reactify"`. O
  bundler descarta o que não é usado (um `Button` pela raiz custa o mesmo que
  pelo subcaminho), e o renderizador de Markdown e o realce de código carregam
  sob demanda. Ficam fora da raiz os primitivos, `storybook/*` e o CSS. Nos
  dois conflitos de nome, a raiz traz o `disabledReason` das ações e o
  `ColSpan` da grade (`Row`/`Col`); os outros seguem nos subcaminhos
  (`shell/nav/nav`, `form/field-types`).
- Tipos de config que a raiz exporta, para tipar colunas, ações e campos:
  `ColumnConfig`, `ActionConfig`, `ChipAppearance`, `ConfirmOptions`,
  `FormSection`, `FormEntry` (campo, `repeat` ou `content`), `FieldConfig`
  (e `TextFieldConfig`, `SelectFieldConfig`…, um por campo), `FieldType`,
  `FieldOption`, `ContentEntry`, `RepeatConfig`, `CustomFieldProps`,
  `FormBuilderProps`, `FormBuilderHandle`, `FileFieldItem`, `ExistingFile`,
  `DateRangeValue`, `Rule`, `RuleOptions`, `MaskPreset` e `MaskPattern`;
  da configuração do kit, `KitConfig`, `KitConfigValue`, `KitPreferences`,
  `KitPreferencesConfig`, `KitPreferencesValue`, `KitSize`, `KitRadius`,
  `KitVisualConfig` e `KitFontConfig`.
- `@geminexus/reactify/components/<seção>/<nome>/<arquivo>`: o mesmo módulo,
  pelo caminho dele dentro de `dist/components/` do pacote
  (`actions/button/button`, `content/chip/chip-group`, `shell/row/row` para
  `Row`, `Col` e `Container`).
- `@geminexus/reactify/primitives`: todas as peças básicas (`Button`,
  `Dialog`, `Table`, `Tabs`…) para estrutura própria; prefira o componente
  pronto. Cada uma também em `@geminexus/reactify/primitives/<nome>`.
- `@geminexus/reactify/helpers`: utilitários públicos (abaixo).
- `@geminexus/reactify/lib/<x>`: `kit-provider`, `kit-defaults`, `theme`,
  `messages`, `messages/en-US`, `icons`, `customization`, `data-state`,
  `highlighter`.
- `@geminexus/reactify/kit-init.js`: o script de inicialização pronto (a
  forma 3 de "Primeira pintura e CSP"), não um módulo para importar.
- `@geminexus/reactify/foundations/<x>`, `styles/theme.css`, `storybook/<x>`.

<!-- Gerado do site do kit; não edite à mão (no repositório do kit: `make docs:agent-guide`). -->
<!-- prettier-ignore-start -->
<!-- guia-do-agente:inicio -->

## Qual componente usar para quê

Cada linha é uma peça do kit: o que ela resolve e de onde importar. Abaixo da tabela, o exemplo mínimo de cada uma. Nos exemplos, o que não vem do import (`acoesDoPedido`, `<Marca />`, os ícones) é do app: o formato dos dados está nas seções abaixo, e ícone é qualquer `ReactNode`.

| Peça | Para quê | Import |
| --- | --- | --- |
| `Accordion` | Seções que abrem e fecham no lugar, uma embaixo da outra: perguntas frequentes, grupos de configuração, detalhes de uma etapa. | `@geminexus/reactify` |
| `AccordionItem` | O item escrito como filho, no lugar de `items`: `id`, `title` e o conteúdo em `children`, com as mesmas `description`, `prependIcon`, `append` e `disabled`. | `@geminexus/reactify` |
| `ActionBar` | As ações de uma página, de um painel ou de uma seleção: a principal sempre à vista e o resto recolhido em “Mais ações” quando falta largura. | `@geminexus/reactify` |
| `ActionMenu` | As ações de uma linha ou de um cartão atrás das reticências (ou de um botão seu). Diz por que a ação está bloqueada e confirma antes de destruir. | `@geminexus/reactify` |
| `Alert` | Aviso fixo na página, com ícone e texto em cada tom: o que aconteceu, o próximo passo e, se preciso, as ações. | `@geminexus/reactify` |
| `AppBar` | A barra do topo da casca: botão de menu, marca, navegação em linha, título, uma busca no meio e as ações à direita. | `@geminexus/reactify` |
| `AppShell` | A casca da tela: barra do topo, painéis laterais, conteúdo e a navegação do celular, numa grade só. | `@geminexus/reactify` |
| `AuthLayout` | A tela centrada fora do app: entrar, criar conta, recuperar senha, convite. Marca, título, formulário e a linha de troca numa coluna estreita, com painel lateral opcional. | `@geminexus/reactify` |
| `AutocompleteField` | Busca entre muitas opções enquanto digita, sem caixa nem acento. | `@geminexus/reactify` |
| `Avatar` | Foto de uma pessoa ou marca, com as iniciais do nome de reserva sem imagem, enquanto carrega e se falhar. Tem anel, marca no canto e o grupo com +N. | `@geminexus/reactify` |
| `AvatarGroup` | Avatares lado a lado, cada um entrando um quarto do lado sobre o anterior. | `@geminexus/reactify` |
| `Badge` | Selo sobre o canto de um ícone, botão ou avatar: a contagem do que espera a pessoa, ou um ponto de novidade. | `@geminexus/reactify` |
| `Banner` | Faixa de anúncio de borda a borda: a novidade no topo da página de apresentação ou o aviso de sistema no topo do app. | `@geminexus/reactify` |
| `BarChart` | Gráfico de barras para o painel: em pé ou deitadas, lado a lado ou empilhadas, com eixo formatado, legenda, dica e a tabela de dados para o leitor de tela. | `@geminexus/reactify` |
| `BottomNav` | A navegação do celular: uma pílula fixa no pé da tela com os links, ações e grupos `mobile` da mesma config da Drawer. | `@geminexus/reactify` |
| `Breadcrumbs` | A trilha até a página atual, a partir de links prontos. Recolhe o meio num menu quando é longa e mostra o nome inteiro do nível cortado. | `@geminexus/reactify` |
| `Button` | Dispara uma ação ou leva a outra página. Diz por que está desabilitado, mostra o carregando e confirma antes de destruir. | `@geminexus/reactify` |
| `ButtonGroup` | Botões encostados numa peça só, para ações vizinhas: o estilo dado no grupo vale em todos. | `@geminexus/reactify` |
| `ButtonToggle` | Botões que ficam marcados: a forma de ver uma lista, o período de um relatório, o estilo do texto. Um ou vários, com o motivo do item bloqueado. | `@geminexus/reactify` |
| `Calendar` | Calendário solto na página: escolher um dia, vários ou um intervalo, e a agenda do mês com a marca dos dias que têm algo. | `@geminexus/reactify` |
| `CallToAction` | A faixa de chamada no fim da página: o convite, uma frase e as ações, num painel destacado ou de ponta a ponta, centrada ou dividida com uma imagem. | `@geminexus/reactify` |
| `Card` | Superfície de quadro com mídia, título, conteúdo e ações, empilhados ou lado a lado (`layout`), com cada região trocável por `slots`. Vira link ou botão inteiro (`href`, `onClick`), seção da página com `headingLevel` e contêiner de breakpoint com `breakpointsOf`. | `@geminexus/reactify` |
| `Carousel` | Carrossel de slides com gesto, setas, pontos, contador ou miniaturas, laço, vários por vez, na horizontal ou na vertical, deslizando ou por opacidade, e troca automática com pausa. | `@geminexus/reactify` |
| `CascadeField` | Um caminho numa hierarquia, com uma coluna por nível: seção, categoria e tipo de produto. | `@geminexus/reactify` |
| `Chat` | A conversa: a lista de mensagens que acompanha a mais nova e o campo de escrever preso embaixo. Para o atendimento entre duas pessoas e para o assistente, com a resposta chegando aos poucos. | `@geminexus/reactify` |
| `CheckboxField` | Um sim ou não que vale no envio, com a explicação ao lado. | `@geminexus/reactify` |
| `Chip` | Rótulo curto num tom: atributo, etiqueta removível, filtro ligado ou o carimbo de estado de um pedido. O rótulo longo quebra, nunca corta. | `@geminexus/reactify` |
| `ChipGroup` | Chips que marcam: filtros de status, categorias, tamanhos. Um ou vários, com o ✓ no filtro, e quebram de linha quando não cabem. | `@geminexus/reactify` |
| `CodeBlock` | Código com destaque de sintaxe e botão de copiar. O realce carrega sob demanda e, em stream, colore só as linhas novas. | `@geminexus/reactify` |
| `Col` | A largura em doze avos vale do breakpoint dela para cima: `cols` (desde o celular), `sm`, `md`, `lg` e `xl`. | `@geminexus/reactify` |
| `Collapsible` | Um trecho que abre e fecha no lugar, com a altura animada: filtros avançados, detalhes, opções que pouca gente mexe. | `@geminexus/reactify` |
| `ColorField` | Uma cor: digitada em hex, `rgb()` ou `hsl()`, ou escolhida no painel que a amostra abre, com a área de saturação e brilho, o trilho de matiz e a paleta. | `@geminexus/reactify` |
| `CommandPalette` | Busca e executa ações de qualquer ponto do app, com Ctrl+K (⌘K). Filtra por rótulo e sinônimos, mostra os recentes e busca no servidor. | `@geminexus/reactify` |
| `confirm` | Pergunta de sim ou não sem estado no app: `await confirm({ … })` abre a confirmação do kit e resolve `true` ou `false`. | `@geminexus/reactify` |
| `Confirmation` | A confirmação declarativa, com gatilho próprio: o mesmo `alertdialog` do `confirm()`, centrado também no celular. | `@geminexus/reactify` |
| `Container` | Limita e centra o conteúdo: `full` ocupa tudo, `contained` (padrão) vai até 1152px e `narrow` até 768px, com as calhas laterais do kit (16px abaixo de `md`, 32px dele para cima). | `@geminexus/reactify` |
| `ContextMenu` | As ações de uma área pelo clique direito ou pelo toque longo, com as mesmas `ActionConfig` do `ActionMenu`. É atalho: as ações seguem à vista. | `@geminexus/reactify` |
| `CopyButton` | Botão que copia um texto e confirma ali mesmo: o ícone vira ✓ por um instante e o leitor de tela ouve a confirmação. Só ícone, ou com rótulo. | `@geminexus/reactify` |
| `Countdown` | Contagem regressiva até uma data: o fim da promoção, a abertura das inscrições, a validade de um código. Em caixas ou numa linha de texto. | `@geminexus/reactify` |
| `CountUp` | O número que conta até o valor quando entra na tela: pedidos entregues, lojas atendidas, a prova social de uma página de apresentação. | `@geminexus/reactify` |
| `CurrencyField` | Dinheiro no formato do `locale`, com a moeda do `KitProvider`; o valor vai como número puro, e vazio vai como `undefined`. | `@geminexus/reactify` |
| `DataTable` | Tabela por configuração de colunas: ordena, filtra, busca e pagina sozinha ou pelo servidor, marca linhas para ações em lote e vira cartões no celular. | `@geminexus/reactify` |
| `DateField` | Data fora do `FormBuilder`, com a mesma máscara do `locale` do `KitProvider` e o mesmo calendário do campo `date` do formulário. | `@geminexus/reactify` |
| `DateTimeField` | Data e hora num valor só, um `Date`: digitadas na máscara do `locale` (“dd/mm/aaaa hh:mm”) ou escolhidas no painel, com o calendário e a lista de horários do dia lado a lado (um abaixo do outro abaixo de `sm`, 640px de tela). | `@geminexus/reactify` |
| `DescriptionList` | Pares de rótulo e valor em texto, como os dados de um pedido ou de um cliente, em linha ou empilhados pela largura da própria lista. | `@geminexus/reactify` |
| `Dialog` | Diálogo modal com título, corpo que rola e rodapé de ações. Abre pelo gatilho sem estado no app, vira bottom sheet no celular e pergunta antes de perder o que foi digitado. | `@geminexus/reactify` |
| `Divider` | Fio que separa blocos de conteúdo, deitado ou em pé, com um rótulo opcional no meio: o “ou” entre dois caminhos, a data de um grupo. | `@geminexus/reactify` |
| `DonutChart` | Gráfico de rosca (ou de pizza) para o painel: a participação de cada parte num total, com o total no miolo, legenda com a porcentagem, dica e a tabela de dados para o leitor de tela. | `@geminexus/reactify` |
| `Drawer` | O painel lateral da casca: permanente, rail ou temporário, com a navegação por config ou um conteúdo livre. | `@geminexus/reactify` |
| `ErrorPage` | A tela inteira de um estado do app: página que não existe, sem acesso, falha do servidor, sem conexão e manutenção, com texto e ações prontos. | `@geminexus/reactify` |
| `Fab` | O botão de ação flutuante: a ação principal da tela presa a um canto, sozinha ou abrindo uma pilha de ações. | `@geminexus/reactify` |
| `Faq` | A seção de perguntas frequentes: o título de um lado, as perguntas do outro, com link direto por pergunta, busca e dados estruturados. | `@geminexus/reactify` |
| `faqStructuredData` | Os dados estruturados `FAQPage` (schema.org) sem a peça: `faqStructuredData([{ question, answer }])` devolve o objeto, só com texto puro (entrada sem pergunta ou sem resposta fica de fora). `jsonLdScriptText(objeto)` devolve o texto de um `<script type="application/ld+json">`, com `<`, `>` e `&` escapados para um texto do app não fechar a tag. | `@geminexus/reactify` |
| `Feature` | Um recurso, benefício ou passo: ícone num quadro tonal, título e uma frase. Vários numa grade formam a seção de recursos. | `@geminexus/reactify` |
| `FileField` | Arquivos por arrastar e soltar ou pelo seletor, com tipo, tamanho e quantidade conferidos, o envio de cada um com progresso e os anexos que já estão no servidor. Serve solto ou no `FormBuilder`, pelo `type: "file"`. | `@geminexus/reactify` |
| `Footer` | O rodapé do site: a marca com a frase dela, as colunas de links, as redes sociais e a faixa de baixo com os direitos e os links legais. | `@geminexus/reactify` |
| `formatRelative` | O texto do tempo relativo fora da peça ("há 5 minutos", "em 3 dias"). Em componente, use o do `useFormat()`, já no `locale` do provider: `formatRelative(valor, { now, style })`. A função pura de `helpers` recebe o `locale`: `formatRelative(valor, locale, opções)`. Valor que não é data vira `undefined`. | `@geminexus/reactify` |
| `FormBuilder` | O formulário inteiro por configuração: seções, colunas, validação pelo schema zod, envio e erro do servidor. | `@geminexus/reactify` |
| `FormDialog` | O FormBuilder num diálogo: abre pelo gatilho, envia e fecha, faz etapas e pergunta antes de perder o que foi digitado. | `@geminexus/reactify` |
| `FormSections` | As seções e a grade do FormBuilder dentro do formulário do app: o `useForm`, o envio e o botão continuam dele. | `@geminexus/reactify` |
| `FormSubmitError` | O erro do envio: lançado no `onSubmit`, mostra a falha do servidor no campo de mesmo `name` ou no topo do formulário. | `@geminexus/reactify` |
| `Grid` | Grade que põe quantas colunas couberem com a largura mínima pedida, sem breakpoint, seguindo o espaço que tem. | `@geminexus/reactify` |
| `Heading` | Um título no papel tipográfico do kit, com o nível (a estrutura da página) separado do tamanho (o desenho). | `@geminexus/reactify` |
| `Hero` | A abertura de uma página de apresentação: rótulo, título grande, descrição, ações e a mídia, centrados ou lado a lado, com um desenho de fundo opcional. | `@geminexus/reactify` |
| `Highlight` | O termo em destaque fora do campo, sem caixa nem acento: “cafe” marca “Café”. | `@geminexus/reactify` |
| `Image` | Imagem com a caixa reservada antes de carregar, entrada suave e uma reserva no mesmo tamanho quando não há foto ou ela falha. | `@geminexus/reactify` |
| `ImageCompare` | A comparação antes e depois: duas imagens sobrepostas e uma divisa que a pessoa arrasta, toca ou move pelo teclado para revelar uma ou outra. | `@geminexus/reactify` |
| `Kanban` | Quadro de colunas com cartões que mudam de coluna e de ordem: funil de vendas, pedidos por etapa, tarefas por status. Arrasto com mouse e toque, e o mesmo pelo teclado. | `@geminexus/reactify` |
| `Kbd` | Tecla ou atalho de teclado como a pessoa o vê no teclado dela: ⌘K no Mac, Ctrl K no resto. O mesmo texto liga o atalho à ação, com o `useShortcut`. | `@geminexus/reactify` |
| `KitDefaults` | Padrões de props para uma área da tela: uma barra de ações compacta, um formulário com campos `outlined`. | `@geminexus/reactify` |
| `KitProvider` | A fronteira do kit com o app: idioma, moeda, link do router, rota ativa, tela do celular e padrões de props, num provider só na raiz. | `@geminexus/reactify` |
| `Lightbox` | A imagem em tela cheia sobre o fundo escuro: uma foto ampliada, ou a galeria com setas, gesto, zoom, miniaturas, contador e legenda. | `@geminexus/reactify` |
| `LineChart` | Gráfico de linha para o painel: a evolução de um ou mais números no tempo, em linha ou área, com eixo formatado, legenda, dica e a tabela de dados para o leitor de tela. | `@geminexus/reactify` |
| `Link` | O link de texto: navega pelo router do app, e o destino que sai do app abre em nova aba, com a seta e o aviso ao leitor de tela. | `@geminexus/reactify` |
| `List` | Registros em linhas ou em grade de cartões, com mídia, carimbo, ações e destino, os estados de carregando, vazio e erro e a rolagem infinita (`hasMore` e `onEndReached`). | `@geminexus/reactify` |
| `ListItem` | Um item de lista: ícone ou mídia, título, descrição, `meta` e ações. | `@geminexus/reactify` |
| `LoadingOverlay` | O véu de carregamento sobre um trecho da tela: cobre o conteúdo com o indicador enquanto a operação corre, sem tirar nada do lugar. | `@geminexus/reactify` |
| `Markdown` | O renderizador de Markdown do kit, com tabelas, listas de tarefa e código. Aguenta texto em stream sem piscar e não executa HTML cru. | `@geminexus/reactify` |
| `Marquee` | Faixa que anda sozinha, em laço: logos de clientes, selos, depoimentos curtos. Para no hover e no foco, e não anda no movimento reduzido. | `@geminexus/reactify` |
| `MentionsField` | Texto longo com menções: digitar `@` no começo de uma palavra abre a lista de sugestões junto ao texto, que filtra sem caixa nem acento; Enter ou Tab escolhe, e a menção fica realçada. | `@geminexus/reactify` |
| `Menubar` | A barra de menus de um app (Arquivo, Editar, Exibir), descrita por dados: ações com atalho à vista, submenus e itens de ligar e desligar. | `@geminexus/reactify` |
| `Meter` | O medidor de uma escala conhecida: quanto do disco, do plano ou da meta está ocupado agora, em barra ou em arco, com faixas de cor. | `@geminexus/reactify` |
| `Metric` | Um número com nome, em algarismos tabulares, com a variação contra o período anterior dita em texto e não só na cor. | `@geminexus/reactify` |
| `MonthField` | Um mês do calendário, sem dia: a competência de uma fatura, o mês de um fechamento. | `@geminexus/reactify` |
| `NavIconBadge` | O ícone com o selo da contagem no canto, como no rail e na `BottomNav`. | `@geminexus/reactify` |
| `NavItemLabel` | O rótulo de um item próprio com a contagem: o número aparece, e o leitor de tela ouve o nome inteiro. | `@geminexus/reactify` |
| `NavList` | A lista que a `Drawer` desenha, para pôr a mesma navegação noutro painel: seções com rótulo, grupos em acordeão ou flyout, contagem, item desabilitado com o motivo (focável, dito na dica e na descrição acessível), ação em qualquer nível (`onSelect`, `badge`, `disabled`), `itemProps` com eventos e `data-*` por item (preload) e o ativo pela rota. | `@geminexus/reactify` |
| `NumberField` | Um número exato, com − e + nas pontas e as setas do teclado, parando em `min` e `max`. | `@geminexus/reactify` |
| `OtpField` | Um código curto, uma casa por dígito; colar preenche todas. | `@geminexus/reactify` |
| `Page` | A estrutura de uma página do app: trilha, cabeçalho com título e ações, avisos, abas, conteúdo e a barra de salvar. | `@geminexus/reactify` |
| `PageHeader` | O cabeçalho da `Page` sozinho, com as mesmas props: para uma tela que monta o próprio corpo e quer o título, o carimbo e as ações no padrão do app. | `@geminexus/reactify` |
| `Pagination` | Troca a página de uma lista longa. Mostra a janela de números na tela larga e “Página X de Y” no celular, com alvo de toque de 44px. | `@geminexus/reactify` |
| `Person` | Uma pessoa, conta ou empresa em linha: avatar, nome e uma linha de apoio. Para a célula de tabela, a lista de responsáveis e o cartão de perfil. | `@geminexus/reactify` |
| `Popover` | Painel flutuante ancorado a um botão, para filtros, ajustes rápidos e um resumo de contexto. Guarda o próprio estado, e o conteúdo fecha o painel por `{ close }`. | `@geminexus/reactify` |
| `PricingCard` | Um plano numa tabela de preços: nome, para quem serve, preço na moeda do app, o botão e a lista do que inclui, com destaque para o recomendado. | `@geminexus/reactify` |
| `PricingComparison` | A comparação dos planos linha a linha: planos nas colunas, recursos nas linhas, com sim e não, valor em texto e explicação por recurso. | `@geminexus/reactify` |
| `Progress` | O andamento de uma tarefa longa, em barra ou em anel, com a porcentagem ou sem saber quanto falta. | `@geminexus/reactify` |
| `QrCode` | O código QR de um texto ou endereço, em SVG nítido em qualquer tamanho: preto sobre branco nos dois temas, com a zona de silêncio que o leitor pede. | `@geminexus/reactify` |
| `QueryState` | Decide o que a tela de uma busca mostra: o esqueleto, o vazio com a ação que resolve, o erro com Tentar de novo, o sem acesso ou o conteúdo. | `@geminexus/reactify` |
| `RadioField` | Poucas opções, todas à vista, cada uma com uma linha de apoio. | `@geminexus/reactify` |
| `Rating` | Nota em estrelas: a pessoa escolhe, com mouse, toque ou teclado, ou a peça só mostra a nota, com fração. | `@geminexus/reactify` |
| `RelativeTime` | Quanto tempo faz, ou falta, desde uma data: "há 5 minutos", "ontem", "em 3 dias". O texto se atualiza sozinho e a data completa fica na dica. | `@geminexus/reactify` |
| `Reveal` | Conteúdo que entra com movimento quando a rolagem chega nele, inteiro ou em cascata, sem esconder nada no HTML do servidor. | `@geminexus/reactify` |
| `Row` | Grade de 12 colunas: a `Row` é a linha, cada `Col` diz a largura por breakpoint, e o `Container` limita e centra a página. | `@geminexus/reactify` |
| `SaveBar` | A barra arredondada de alterações não salvas, com Descartar e Salvar (desce para uma segunda linha quando o texto não cabe), presa ao pé (ou ao topo) da área que rola. | `@geminexus/reactify` |
| `ScrollArea` | Uma região que rola por dentro, com a barra fina do kit, o esmaecimento na ponta que tem mais conteúdo e nome para o leitor de tela. | `@geminexus/reactify` |
| `ScrollRow` | Fileira que rola na horizontal: chips, avatares, cards e capas, com setas nas pontas, gesto, esmaecimento e seleção opcional. | `@geminexus/reactify` |
| `ScrollRowItem` | Dá valor e estado a um item. | `@geminexus/reactify` |
| `SearchField` | Busca de texto livre com sugestões: Enter busca o que foi digitado, e as sugestões são atalhos (link, ação ou preencher e buscar). | `@geminexus/reactify` |
| `SecretField` | Senha e chave de acesso: o texto fica oculto e `revealable` põe o botão de mostrar. | `@geminexus/reactify` |
| `Section` | Faixa de página com rótulo, título, descrição, ações e conteúdo, no respiro e na largura certos: o bloco de uma página de apresentação ou de uma página longa de app. | `@geminexus/reactify` |
| `SelectField` | Uma opção (ou várias, com `multiple`) de uma lista curta fora do `FormBuilder`. | `@geminexus/reactify` |
| `shortcutKeys` | As teclas de um atalho como a pessoa as vê, para desenhar fora do `Kbd`: uma lista de `{ label, spoken? }` (`spoken` é o nome por extenso do símbolo). O segundo argumento diz se o aparelho é da Apple; sem ele, vale o `isApplePlatform()`, que no servidor é `false`. | `@geminexus/reactify` |
| `Skeleton` | O lugar do conteúdo enquanto ele carrega, com a forma dele: texto, lista, cartão, tabela, avatar, métrica ou formulário. | `@geminexus/reactify` |
| `SliderField` | Um número numa faixa, arrastando ou pelas setas, com marcas e o valor no balão. | `@geminexus/reactify` |
| `Sparkline` | Gráfico pequeno, sem eixos, que mostra a tendência de um número: em linha, área ou barras, na largura do contêiner. | `@geminexus/reactify` |
| `Spinner` | O indicador de andamento solto: gira na cor e na altura do texto em volta, com nome para o leitor de tela. | `@geminexus/reactify` |
| `SplitButton` | A ação principal e, colada nela, a seta que abre o menu das variações: salvar, salvar e criar outro, salvar como rascunho. | `@geminexus/reactify` |
| `SplitLayout` | Conteúdo e uma lateral, lado a lado a partir de um breakpoint e empilhados abaixo dele, com um lado preso ao rolar e, se quiser, a divisa que redimensiona e recolhe a lateral. | `@geminexus/reactify` |
| `Stack` | Pilha ou fileira com o espaço da escala do kit; a direção, o espaço e o alinhamento podem mudar por breakpoint. | `@geminexus/reactify` |
| `Stats` | A faixa de números de uma página de apresentação: pedidos entregues, entregas no prazo, avaliação. Cada número conta até o valor ao entrar na tela. | `@geminexus/reactify` |
| `StatusDot` | Um ponto colorido com o estado de algo e o texto que o diz: online, ao vivo, sincronizando. | `@geminexus/reactify` |
| `Stepper` | As etapas de um processo e onde a pessoa está nele. Com painéis, vira assistente: Voltar, Continuar, validação antes de avançar e Concluir. | `@geminexus/reactify` |
| `SwitchField` | Liga e desliga uma preferência que vale na hora: aqui, cada troca já salva. | `@geminexus/reactify` |
| `Table` | A tabela comum, por dados: colunas, número formatado e alinhado, linha de totais, cabeçalho que prende e rolagem de lado com sinal. | `@geminexus/reactify` |
| `TableFilters` | Os filtros de uma lista com os campos do formulário e uma pílula por filtro aplicado; num contêiner estreito, os campos vão para um painel. | `@geminexus/reactify` |
| `Tabs` | Seções irmãs da mesma tela, uma de cada vez. Rola quando não cabe, guarda o que foi digitado no painel e segue a rota com `href`. | `@geminexus/reactify` |
| `TagsField` | Uma lista de textos livres: etiquetas, palavras-chave, e-mails. | `@geminexus/reactify` |
| `Testimonial` | Depoimento de um cliente: a citação, quem disse (foto, nome, cargo) e, se quiser, a nota em estrelas e a marca da empresa. | `@geminexus/reactify` |
| `Text` | Um texto no papel tipográfico do kit: tamanho, entrelinha e peso saem dos tokens, e a cor passa AA nos dois temas. | `@geminexus/reactify` |
| `TextareaField` | Texto longo, que cresce com o conteúdo entre `rows` e `maxRows`; o contador mostra quanto falta. | `@geminexus/reactify` |
| `TextField` | Texto de uma linha fora do `FormBuilder`, com o mesmo desenho e a mesma máscara do campo `text` do formulário. | `@geminexus/reactify` |
| `ThemeToggle` | Botão que troca o tema do app entre claro e escuro (ou segue o aparelho) e grava a escolha. A página troca com um fade ou abrindo em círculo a partir do botão. | `@geminexus/reactify` |
| `TimeField` | Hora do dia, digitada com máscara ou escolhida na lista de horários. | `@geminexus/reactify` |
| `Timeline` | Sequência de acontecimentos no tempo, ligados por uma linha: o histórico de um pedido, a atividade de um cliente, as etapas de uma entrega. | `@geminexus/reactify` |
| `toast` | Aviso passageiro de qualquer ponto do app: `toast()`, `toast.success`, `toast.error` e `toast.promise`, sem montar nada (o `KitProvider` já monta o host). `toast.custom(({ id, close }) => <MeuCartao />, opções)` desenha o cartão inteiro do app e mantém o motor do kit (posição, tempo, pilha, arrasto, anúncio, `onClose`; o mesmo `id` substitui); `title` em texto é o que o leitor de tela anuncia. | `@geminexus/reactify` |
| `Toaster` | O host dos avisos passageiros: o `KitProvider` já o monta, e o app chama `toast()` de qualquer lugar. | `@geminexus/reactify` |
| `Tooltip` | Dica curta ao passar o mouse ou focar com o teclado: nomeia um botão só de ícone ou mostra o atalho de uma ação. | `@geminexus/reactify` |
| `Tour` | O passeio guiado de boas-vindas: cada passo destaca uma parte da tela e explica o que ela faz, com Voltar, Próximo e Pular. | `@geminexus/reactify` |
| `TransferList` | A lista de transferência: o que dá para escolher de um lado, o que foi escolhido do outro, e a pessoa move itens entre as duas. | `@geminexus/reactify` |
| `TreeSelectField` | Escolha numa hierarquia: o gatilho abre a `TreeView` num painel, com os ancestrais do escolhido já abertos. | `@geminexus/reactify` |
| `TreeView` | Árvore de itens aninhados: categorias, pastas, plano de contas, permissões. Abre e fecha, seleciona, busca os filhos sob demanda e filtra pela busca. | `@geminexus/reactify` |
| `TruncatedText` | Texto que corta com reticências quando não cabe, em uma linha ou em várias. Cortado, abre o texto inteiro num tooltip no mouse e no foco. | `@geminexus/reactify` |
| `TruncatedTextGroup` | Envolve vários textos cortados na mesma área (as células de uma tabela): os tooltips dividem o atraso, e passar de um nome ao outro abre na hora. | `@geminexus/reactify` |
| `useCountdown` | Os números da contagem regressiva sem a peça: `useCountdown(data, { units?, now?, onComplete? })` devolve `days`, `hours`, `minutes`, `seconds`, `remaining` (ms), `done` e `pending`. Um temporizador só, que troca na virada da menor unidade, para com a aba escondida e ao chegar a zero. No servidor e antes de hidratar, `pending` é `true` e os números valem 0. | `@geminexus/reactify` |
| `useCountUp` | O número que conta até o valor, sem a peça: `useCountUp(valor, { duration?, from?, enabled?, paused? })` devolve o número de cada passo, desacelerando no fim. Sem `from`, o primeiro valor já aparece pronto e só as mudanças contam; `paused` segura no `from` (para começar quando entra na tela, com `useInView`). No movimento reduzido e no servidor, devolve o valor direto. Mostre o valor final ao leitor de tela e o número animado com `aria-hidden`. | `@geminexus/reactify` |
| `useNow` | O instante atual em milissegundos, atualizado a cada `interval` (padrão 30000): para contagem regressiva ou “aberto agora”. Componentes com o mesmo intervalo dividem um temporizador. No servidor e antes de hidratar devolve `undefined`: desenhe o valor absoluto nesse caso. | `@geminexus/reactify` |
| `UserMenu` | O menu da conta: o avatar (ou a pessoa inteira) abre a pessoa, as ações da conta e o sair. Para o canto da AppBar e o pé da barra lateral. | `@geminexus/reactify` |
| `useShellGeometry` | Devolve `scroller` (o `main` que rola, ou `null` quando é o documento), `scrollMode`, `insets` (o que a app bar, a `BottomNav` e a área segura cobrem, em px), `inShell` e `scrollToTop()` (suave; instantâneo com movimento reduzido). Serve a quem rola ou posiciona algo por conta própria: rolar ao topo, medir o que a casca cobre. | `@geminexus/reactify` |
| `useShortcut` | Liga um atalho de teclado da página a uma ação, enquanto o componente está montado: `useShortcut(atalho, ação, opções)`. O atalho é texto (`"mod+k"`, `"/"`, `"shift+?"`, `"escape"`) ou uma lista deles; `mod` é ⌘ no Mac e Ctrl no resto. Tecla solta não dispara com o foco num campo de texto. Opções: `enabled`, `allowInInput` e `preventDefault`. Mostre o atalho com `<Kbd keys="…" />`, com o mesmo texto. | `@geminexus/reactify` |
| `WeekField` | Uma semana do ano: a do relatório, a da escala. | `@geminexus/reactify` |
| `YearField` | Um ano: o ano fiscal, o ano de fundação. | `@geminexus/reactify` |

### Exemplo mínimo por peça

#### Accordion

```tsx
import { Accordion } from "@geminexus/reactify";

<Accordion
  items={[
    { id: "prazo", title: "Qual o prazo de entrega?", content: "Até 5 dias úteis." },
    { id: "troca", title: "Como peço uma troca?", content: "Pelo pedido, em até 30 dias." },
  ]}
/>
```

#### ActionBar

```tsx
import { ActionBar } from "@geminexus/reactify";

<ActionBar primaryAction={enviarFatura} actions={acoesDaFatura}>
  Fatura 2026-0412
</ActionBar>
```

#### ActionMenu

```tsx
import { ActionMenu } from "@geminexus/reactify";

<ActionMenu label="Ações do pedido PED-1042" actions={acoesDoPedido} />
```

#### Alert

```tsx
import { Alert } from "@geminexus/reactify";

<Alert title="Pedido em separação">
  O pedido #4821 sai do estoque amanhã às 9h.
</Alert>
```

#### AppBar

```tsx
import { AppBar } from "@geminexus/reactify";

<AppBar brand={<Marca />} title="Pedidos" actions={<AcoesDaBarra />} />
```

#### AppShell

```tsx
import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

<AppShell
  nav={navegacao}
  appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
  start={<Drawer footer={<Conta />} />}
  variant="inset"
>
  <Tela caminho="/pedidos" />
</AppShell>
```

#### AuthLayout

```tsx
import { AuthLayout, Button } from "@geminexus/reactify";

<AuthLayout
  brand={<Marca />}
  title="Entrar"
  description="Acesse o painel de pedidos da sua loja."
  footer={<>Não tem conta? <a href="/criar-conta">Criar uma</a></>}
>
  <Button block variant="flat" color="primary">Continuar com e-mail</Button>
</AuthLayout>
```

#### Avatar

```tsx
import { Avatar } from "@geminexus/reactify";

<Avatar name="Maria da Silva" src={cliente.foto} size="lg" />
```

#### Badge

```tsx
import { Badge, Button } from "@geminexus/reactify";

<Badge content={3}>
  <Button size="icon" variant="outlined" color="neutral" aria-label="Notificações"><BellIcon aria-hidden /></Button>
</Badge>
```

#### Banner

```tsx
import { Banner } from "@geminexus/reactify";

<Banner>
  Frete grátis em pedidos acima de R$ 200 até domingo.
</Banner>
```

#### BarChart

```tsx
import { BarChart } from "@geminexus/reactify";

<BarChart
  label="Receita e despesa por mês"
  items={semester}
  series={series}
  format="currency"
  tickFormat="compact"
  legend="bottom"
/>
```

#### BottomNav

```tsx
import { BottomNav } from "@geminexus/reactify";

<BottomNav nav={navegacao} />
```

#### Breadcrumbs

```tsx
import { Breadcrumbs } from "@geminexus/reactify";

<Breadcrumbs items={productTrail} />
```

#### Button

```tsx
import { Button } from "@geminexus/reactify";

<Button variant="flat" color="primary" prependIcon={<CheckIcon aria-hidden />}>
  Aprovar pedido
</Button>
```

#### ButtonGroup

```tsx
import { Button, ButtonGroup } from "@geminexus/reactify";

<ButtonGroup label="Histórico" size="sm">
  <Button>Desfazer</Button>
<Button>Refazer</Button>
</ButtonGroup>
```

#### ButtonToggle

```tsx
import { ButtonToggle } from "@geminexus/reactify";

<ButtonToggle
  label="Período do relatório"
  items={periodos}
  defaultValue={["30"]}
  mandatory
/>
```

#### Calendar

```tsx
import { Calendar } from "@geminexus/reactify";

<Calendar label="Data da entrega" />
```

#### CallToAction

```tsx
import { CallToAction } from "@geminexus/reactify";

<CallToAction
  title="Pronto para fechar o mês mais cedo?"
  description="Crie a conta em dois minutos e importe o catálogo hoje."
  actions={[{ label: "Começar grátis", href: "/cadastro" }, { label: "Falar com vendas", href: "/contato" }]}
/>
```

#### Card

```tsx
import { Button, Card } from "@geminexus/reactify";

<Card
  title="Estoque de canecas"
  subtitle="Atualizado há 2 horas"
  actions={<><Button variant="text">Ver movimentações</Button><Button variant="flat" color="primary">Repor estoque</Button></>}
>
  <p className="text-ui tabular-nums">1.248 unidades no Depósito Sul</p>
</Card>
```

#### Carousel

```tsx
import { Carousel, Image } from "@geminexus/reactify";

<Carousel arrows="overlay">
  {photos.map((photo) => (
  <Image key={photo.id} {...photo} />
))}
</Carousel>
```

#### Chat

```tsx
import { Chat } from "@geminexus/reactify";

<Chat messages={mensagens} onSend={enviar} className="h-96" />
```

#### Chip

```tsx
import { Chip } from "@geminexus/reactify";

<Chip prependIcon={<TruckIcon aria-hidden />}>
  Frete expresso
</Chip>
```

#### ChipGroup

```tsx
import { ChipGroup } from "@geminexus/reactify";

<ChipGroup
  label="Status do pedido"
  items={statusDoPedido}
  defaultValue={["separacao"]}
  filter
  multiple
  size="md"
/>
```

#### CodeBlock

```tsx
import { CodeBlock } from "@geminexus/reactify";

<CodeBlock code={pedido} language="json" title="pedido-2026-0457.json" />
```

#### Collapsible

```tsx
import { Collapsible } from "@geminexus/reactify";

<Collapsible trigger="Filtros avançados">
  <FiltrosDoPedido />
</Collapsible>
```

#### CommandPalette

```tsx
import { Button, CommandPalette } from "@geminexus/reactify";

<CommandPalette
  groups={commands}
  trigger={<Button variant="outlined" color="neutral">Buscar ação</Button>}
/>
```

#### confirm

```tsx
import { confirm } from "@geminexus/reactify";

const ok = await confirm({
  title: "Excluir a fatura #1093?",
  confirmLabel: "Excluir fatura",
  destructive: true,
});
```

#### ContextMenu

```tsx
import { ContextMenu } from "@geminexus/reactify";

<ContextMenu actions={acoesDoPedido}>
  <div tabIndex={0}>PED-1042 · Padaria Estrela</div>
</ContextMenu>
```

#### CopyButton

```tsx
import { CopyButton } from "@geminexus/reactify";

<CopyButton value={order.trackingCode} aria-label="Copiar código de rastreio" />
```

#### Countdown

```tsx
import { Countdown } from "@geminexus/reactify";

<Countdown to={promotion.endsAt} length="short" />
```

#### CountUp

```tsx
import { CountUp } from "@geminexus/reactify";

<CountUp value={12480} />
```

#### DataTable

```tsx
import { DataTable } from "@geminexus/reactify";

<DataTable items={orders} columns={orderColumns} columnVisibility />
```

#### DateField

```tsx
import { DateField } from "@geminexus/reactify";

<DateField label="Data de entrega" defaultValue={new Date(2026, 11, 15)} />
```

#### DescriptionList

```tsx
import { DescriptionList } from "@geminexus/reactify";

<DescriptionList
  items={[{ label: "Cliente", value: "Ana Souza" }, { label: "Total", value: "R$ 182,40" }]}
/>
```

#### Dialog

```tsx
import { Button, Dialog, TextField } from "@geminexus/reactify";

<Dialog
  trigger={<Button variant="flat" color="primary">Renomear projeto</Button>}
  title="Renomear projeto"
  description="O nome aparece nas tarefas e nos relatórios."
  actions={({ close }) => <><Button onClick={close}>Cancelar</Button><Button variant="flat" color="primary" onClick={close}>Salvar nome</Button></>}
>
  <TextField label="Nome do projeto" defaultValue="Reforma da loja do centro" />
</Dialog>
```

#### Divider

```tsx
import { Divider } from "@geminexus/reactify";

<Divider label="ou" />
```

#### DonutChart

```tsx
import { DonutChart } from "@geminexus/reactify";

<DonutChart
  label="Vendas do mês por categoria"
  items={salesByCategory}
  format="currency"
/>
```

#### Drawer

```tsx
import { Drawer } from "@geminexus/reactify";

<Drawer
  nav={navegacao}
  header={({ collapsed }) => <Marca compacta={collapsed} />}
  footer={({ collapsed }) => <Conta compacta={collapsed} />}
  mode="rail"
/>
```

#### ErrorPage

```tsx
import { ErrorPage } from "@geminexus/reactify";

<ErrorPage onRetry={reload} status="notFound" />
```

#### Fab

```tsx
import { Fab } from "@geminexus/reactify";

<Fab icon={{<PlusIcon aria-hidden />}} label="Novo pedido" onClick={{create}} />
```

#### Faq

```tsx
import { Faq } from "@geminexus/reactify";

<Faq title="Perguntas frequentes" items={{perguntas}} />
```

#### faqStructuredData

```tsx
import { faqStructuredData } from "@geminexus/reactify";

const data = faqStructuredData(questions);
<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScriptText(data) }} />
```

#### Feature

```tsx
import { Feature } from "@geminexus/reactify";

<Feature
  icon={<TruckIcon aria-hidden />}
  title="Entregas rastreadas"
  description="Cada pedido com o status em tempo real."
/>
```

#### FileField

```tsx
import { FileField } from "@geminexus/reactify";

<FileField
  label="Comprovante de pagamento"
  accept=".pdf,image/*"
  maxSize={5_000_000}
  hint="PDF ou imagem, até 5 MB."
/>
```

#### Footer

```tsx
import { Footer } from "@geminexus/reactify";

<Footer
  brand={<Brand />}
  description="Pedidos, estoque e faturas da sua loja num só lugar."
  columns={columns}
  social={social}
  copyright="© 2026 Balcão Sistemas"
  legal={legal}
/>
```

#### formatRelative

```tsx
import { formatRelative } from "@geminexus/reactify";

formatRelative(invoice.dueAt, "pt-BR", { style: "short" }); // "em 3 dias"
```

#### FormBuilder

```tsx
import { FormBuilder } from "@geminexus/reactify";

<FormBuilder
  schema={taskSchema}
  fields={taskFields}
  defaultValues={task}
  submitLabel="Criar tarefa"
  onSubmit={createTask}
/>
```

#### FormDialog

```tsx
import { Button, FormDialog } from "@geminexus/reactify";

<FormDialog
  trigger={<Button variant="flat" color="primary">Nova tarefa</Button>}
  title="Nova tarefa"
  schema={taskSchema}
  fields={taskFields}
  submitLabel="Criar tarefa"
  onSubmit={createTask}
/>
```

#### FormSections

```tsx
import { FormSections } from "@geminexus/reactify";

<FormSections form={form} sections={deliverySections} />
```

#### FormSubmitError

```tsx
import { FormSubmitError } from "@geminexus/reactify";

throw new FormSubmitError({ fieldErrors: { sku: "SKU já cadastrado" }, formError: "Revise o produto." });
```

#### Grid

```tsx
import { Grid } from "@geminexus/reactify";

<Grid minItemWidth={9}>
  <Categoria />
  <Categoria />
  <Categoria />
</Grid>
```

#### Heading

```tsx
import { Heading } from "@geminexus/reactify";

<Heading size="title" align="start">
  Pedidos da semana
</Heading>
```

#### Hero

```tsx
import { Button, Hero } from "@geminexus/reactify";

<Hero
  eyebrow="Gestão para lojas"
  title="Venda mais, com menos planilha"
  description="Pedidos, estoque e faturas num só lugar."
  actions={<Button variant="flat" color="primary" href="/cadastro">Começar grátis</Button>}
  backdrop="grid"
/>
```

#### Image

```tsx
import { Image } from "@geminexus/reactify";

<Image
  src={produto.foto}
  alt="Caneca de cerâmica 350 ml"
  className="w-48"
  aspect="square"
  rounded="xl"
/>
```

#### ImageCompare

```tsx
import { ImageCompare } from "@geminexus/reactify";

<ImageCompare
  before={{foto.antes}}
  after={{foto.depois}}
  aspect="video"
  rounded="xl"
/>
```

#### Kanban

```tsx
import { Kanban } from "@geminexus/reactify";

<Kanban label="Pedidos por etapa" columns={etapas} items={pedidos} />
```

#### Kbd

```tsx
import { Kbd } from "@geminexus/reactify";

<Kbd keys="mod+k" />
```

#### KitProvider

```tsx
import { KitProvider } from "@geminexus/reactify";

<KitProvider>
  <App />
</KitProvider>
```

#### Lightbox

```tsx
import { Button, Lightbox } from "@geminexus/reactify";

<Lightbox
  label="Fotos da mochila de lona"
  items={photos}
  trigger={<Button>Ver as fotos</Button>}
/>
```

#### LineChart

```tsx
import { LineChart } from "@geminexus/reactify";

<LineChart
  label="Pedidos e entregas por semana"
  items={weeks}
  series={series}
  legend="bottom"
/>
```

#### Link

```tsx
import { Link } from "@geminexus/reactify";

<Link href="/pedidos/1042">
  Pedido 1042
</Link>
```

#### List

```tsx
import { List } from "@geminexus/reactify";

<List
  label="Tarefas da equipe"
  items={tasks}
  render={taskItem}
  layout="media"
  divider="line"
/>
```

#### LoadingOverlay

```tsx
import { LoadingOverlay } from "@geminexus/reactify";

<LoadingOverlay loading={{saving}} label="Salvando o pedido">
  <OrderSummary />
</LoadingOverlay>
```

#### Markdown

```tsx
import { Markdown } from "@geminexus/reactify";

<Markdown>
  O pedido **2026-0457** saiu para entrega. Acompanhe no [site da transportadora](https://rastreio.example.com/BR8812345).
</Markdown>
```

#### Marquee

```tsx
import { Marquee } from "@geminexus/reactify";

<Marquee>
  {brands.map((brand) => (
  <Brand key={brand.name} {...brand} />
))}
</Marquee>
```

#### Menubar

```tsx
import { Menubar } from "@geminexus/reactify";

<Menubar menus={{menus}} />
```

#### Meter

```tsx
import { Meter } from "@geminexus/reactify";

<Meter label="Armazenamento usado" value={{72}} />
```

#### Metric

```tsx
import { Metric } from "@geminexus/reactify";

<Metric
  label="Receita no mês"
  value={48200}
  format="currency"
  prependIcon={<WalletIcon aria-hidden />}
  delta={{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }}
/>
```

#### Page

```tsx
import { Page } from "@geminexus/reactify";

<Page title="Pedidos">
  <ListaDePedidos />
</Page>
```

#### Pagination

```tsx
import { Pagination } from "@geminexus/reactify";

<Pagination pageCount={24} defaultPage={7} />
```

#### Person

```tsx
import { Person } from "@geminexus/reactify";

<Person name="Renata Souza" description="renata@lojaaurora.com.br" />
```

#### Popover

```tsx
import { Button, CheckboxField, Popover } from "@geminexus/reactify";

<Popover
  title="Filtrar pedidos"
  description="Mostra só os pedidos nos estados marcados."
  trigger={<Button variant="outlined" color="neutral">Filtrar</Button>}
>
  {({ close }) => <><CheckboxField label="Estado do pedido" options={statuses} /><Button onClick={close}>Aplicar</Button></>}
</Popover>
```

#### PricingCard

```tsx
import { Button, PricingCard } from "@geminexus/reactify";

<PricingCard
  name="Profissional"
  description="Para a loja que cresce."
  price={129}
  period="/mês"
  features={features}
  action={<Button variant="flat" color="primary" href="/cadastro?plano=profissional" block>Assinar</Button>}
  featured
/>
```

#### PricingComparison

```tsx
import { PricingComparison } from "@geminexus/reactify";

<PricingComparison
  label="Comparação dos planos"
  plans={plans}
  groups={groups}
/>
```

#### Progress

```tsx
import { Progress } from "@geminexus/reactify";

<Progress label="Importando pedidos" value={40} showValue />
```

#### QrCode

```tsx
import { QrCode } from "@geminexus/reactify";

<QrCode value="https://loja.example.com/pedidos/1042" />
```

#### QueryState

```tsx
import { QueryState } from "@geminexus/reactify";

<QueryState query={invoicesQuery} empty={emptyInvoices}>
  {(invoices) => <InvoiceList invoices={invoices} />}
</QueryState>
```

#### Rating

```tsx
import { Rating } from "@geminexus/reactify";

<Rating label="Nota da entrega" defaultValue={4} />
```

#### RelativeTime

```tsx
import { RelativeTime } from "@geminexus/reactify";

<RelativeTime value={order.createdAt} />
```

#### Reveal

```tsx
import { Card, Reveal } from "@geminexus/reactify";

<Reveal stagger>
  <Card title="Pedidos" />
<Card title="Clientes" />
<Card title="Estoque" />
</Reveal>
```

#### Row

```tsx
import { Col, Row } from "@geminexus/reactify";

<Row>
  <Col cols={4}>…</Col>
  <Col cols={3}>…</Col>
  <Col cols={3}>…</Col>
</Row>
```

#### SaveBar

```tsx
import { SaveBar } from "@geminexus/reactify";

<SaveBar dirty={dirty} onSave={save} onDiscard={reset} />
```

#### ScrollArea

```tsx
import { ScrollArea } from "@geminexus/reactify";

<ScrollArea className="h-64" label="Histórico do pedido">
  <HistoricoDoPedido />
</ScrollArea>
```

#### ScrollRow

```tsx
import { Chip, ScrollRow, ScrollRowItem } from "@geminexus/reactify";

<ScrollRow label="Categorias" defaultValue="Todas" arrows="auto">
  {categorias.map((nome) => (
    <ScrollRowItem key={nome} value={nome}>
      {({ selected, select }) => (
        <Chip selected={selected} onClick={select}>{nome}</Chip>
      )}
    </ScrollRowItem>
  ))}
</ScrollRow>
```

#### SearchField

```tsx
import { SearchField } from "@geminexus/reactify";

<SearchField
  label="Buscar produtos"
  items={suggestions}
  filter={true}
  onSubmit={(text) => navigate(`/busca?q=${encodeURIComponent(text)}`)}
/>
```

#### Section

```tsx
import { Button, Section } from "@geminexus/reactify";

<Section
  eyebrow="Recursos"
  title="Tudo o que a loja precisa"
  description="Pedidos, estoque e entregas na mesma tela."
  actions={<Button>Criar conta</Button>}
  spacing="md"
/>
```

#### SelectField

```tsx
import { SelectField } from "@geminexus/reactify";

<SelectField
  label="Status do pedido"
  options={orderStatuses}
  defaultValue="picking"
  hint="O cliente recebe um aviso a cada troca."
/>
```

#### shortcutKeys

```tsx
import { shortcutKeys } from "@geminexus/reactify";

shortcutKeys("mod+shift+p", true).map((key) => key.label); // ["⌘", "⇧", "P"]
shortcutKeys("mod+shift+p", false).map((key) => key.label); // ["Ctrl", "Shift", "P"]
```

#### Skeleton

```tsx
import { Skeleton } from "@geminexus/reactify";

<Skeleton preset="list" />
```

#### Sparkline

```tsx
import { Sparkline } from "@geminexus/reactify";

<Sparkline data={ordersPerDay} label="Pedidos nos últimos 14 dias" />
```

#### Spinner

```tsx
import { Spinner } from "@geminexus/reactify";

<Spinner size="lg" />
```

#### SplitButton

```tsx
import { SplitButton } from "@geminexus/reactify";

<SplitButton actions={{acoes}} onClick={{salvar}}>
  Salvar pedido
</SplitButton>
```

#### SplitLayout

```tsx
import { SplitLayout } from "@geminexus/reactify";

<SplitLayout
  aside={<ResumoDoPedido />}
  asideLabel="Resumo do pedido"
  asideWidth="64"
  stackBelow="sm"
>
  <ItensDoPedido />
</SplitLayout>
```

#### Stack

```tsx
import { Stack } from "@geminexus/reactify";

<Stack>
  <Etapa />
  <Etapa />
  <Etapa />
</Stack>
```

#### Stats

```tsx
import { Stats } from "@geminexus/reactify";

<Stats items={{numeros}} />
```

#### StatusDot

```tsx
import { StatusDot } from "@geminexus/reactify";

<StatusDot label="Online" />
```

#### Stepper

```tsx
import { Stepper } from "@geminexus/reactify";

<Stepper label="Etapas do pedido" steps={orderSteps} defaultValue="pagamento" />
```

#### Table

```tsx
import { Table } from "@geminexus/reactify";

<Table
  label="Itens do pedido"
  items={itens}
  columns={[
    { id: "produto", header: "Produto" },
    { id: "total", header: "Total", format: "currency" },
  ]}
/>
```

#### TableFilters

```tsx
import { TableFilters } from "@geminexus/reactify";

<TableFilters fields={deliveryFields} defaultValues={applied} />
```

#### Tabs

```tsx
import { Tabs } from "@geminexus/reactify";

<Tabs label="Seções do pedido" tabs={orderTabs} />
```

#### Testimonial

```tsx
import { Testimonial } from "@geminexus/reactify";

<Testimonial
  quote="Fechamos o mês dois dias antes."
  name="Marina Duarte"
  role="Financeiro, Papelaria Modelo"
/>
```

#### Text

```tsx
import { Text } from "@geminexus/reactify";

<Text weight="regular" align="start">
  O pedido 1042 saiu para entrega e chega amanhã até as 18h.
</Text>
```

#### TextField

```tsx
import { TextField } from "@geminexus/reactify";

<TextField label="Razão social" defaultValue="Mercado Bom Preço Ltda." />
```

#### ThemeToggle

```tsx
import { ThemeToggle } from "@geminexus/reactify";

<ThemeToggle />
```

#### Timeline

```tsx
import { Timeline } from "@geminexus/reactify";

<Timeline
  items={[
    { id: "pago", title: "Pagamento aprovado", time: "09:12" },
    { id: "enviado", title: "Pedido enviado", time: "14:40", current: true },
    { id: "entregue", title: "Entrega", pending: true },
  ]}
/>
```

#### toast

```tsx
import { toast } from "@geminexus/reactify";

toast.success("Pedido #4821 salvo", { description: "O cliente recebe o e-mail em instantes." })
```

#### Tooltip

```tsx
import { Button, Tooltip } from "@geminexus/reactify";

<Tooltip content="Baixar a nota fiscal do pedido">
  <Button variant="outlined" color="neutral" size="icon" aria-label="Baixar nota fiscal"><DownloadIcon aria-hidden /></Button>
</Tooltip>
```

#### Tour

```tsx
import { Tour } from "@geminexus/reactify";

<Tour steps={steps} defaultOpen={true} />
```

#### TransferList

```tsx
import { TransferList } from "@geminexus/reactify";

<TransferList items={{columns}} defaultValue={{["numero", "cliente"]}} />
```

#### TreeView

```tsx
import { TreeView } from "@geminexus/reactify";

<TreeView
  label="Categorias"
  items={[
    { id: "bebidas", label: "Bebidas", children: [{ id: "cafes", label: "Cafés" }] },
    { id: "limpeza", label: "Limpeza" },
  ]}
/>
```

#### TruncatedText

```tsx
import { TruncatedText } from "@geminexus/reactify";

<TruncatedText text={cliente.nome} className="max-w-64 text-ui" />
```

#### useCountdown

```tsx
import { useCountdown } from "@geminexus/reactify";

const { days, hours, minutes, seconds, done } = useCountdown(promotion.endsAt);
const hoursOnly = useCountdown(code.expiresAt, { units: ["hours", "minutes"] });
```

#### useCountUp

```tsx
import { useCountUp } from "@geminexus/reactify";

const shown = useCountUp(total);
<span aria-hidden>{formatNumber("integer", shown)}</span>
```

#### useNow

```tsx
import { useNow } from "@geminexus/reactify";

const now = useNow(1000);
const left = now === undefined ? undefined : deadline - now;
```

#### UserMenu

```tsx
import { UserMenu } from "@geminexus/reactify";

<UserMenu
  name="Renata Souza"
  email="renata@lojaaurora.com.br"
  actions={actions}
/>
```

#### useShellGeometry

```tsx
import { useShellGeometry } from "@geminexus/reactify";

const { scrollToTop } = useShellGeometry();
```

#### useShortcut

```tsx
import { useShortcut } from "@geminexus/reactify";

useShortcut("mod+k", () => setPaletteOpen(true));
useShortcut("/", () => searchRef.current?.focus());
```

<!-- guia-do-agente:fim -->
<!-- prettier-ignore-end -->

## FormBuilder visto de fora

O `formRef` (no `FormBuilder` e no `FormDialog`) dá o `FormBuilderHandle`:
`reset(valores?)` (nova base), `validate()`, `resetValidation()`,
`setValues(parcial, { dirty })`, `getValues()`, `setErrors({ campo: texto ou
lista })`, `isDirty()` e `submit()`. O `submit()` é o envio do botão (valida
sem os campos escondidos por `show`, passa pelo schema, chama o `onSubmit` e
faz do enviado a base) e devolve `true` só se deu certo; com o formulário
desabilitado, só leitura, carregando os valores (`loadDefaults`), já enviando
ou, no `FormDialog`, fechado ou antes da última etapa, devolve `false` sem
enviar (no `FormDialog`, o envio que dá
certo fecha a caixa, como o botão). `onDirtyChange` avisa só na troca de
estado. Dentro de um `component`, o `useFormContext` do react-hook-form lê e
escreve os vizinhos.
Erro do `onSubmit` que não é `FormSubmitError` vai ao console em dev; o
`onSubmitError` devolve o texto do topo; sem ele, o topo mostra o detalhe do
servidor quando o erro o traz (`error.detail` ou `error.problem.detail`).
`FormSubmitError` (da raiz) leva o
erro do servidor ao campo: `fieldErrors` aceita texto ou lista, e o que não
tem campo (ou o `formError`) vai ao topo; sem nenhum dos dois, o topo usa
`messages.formSubmitError` do `locale`. O erro some quando a pessoa edita o
campo.

```tsx
const formRef = useRef<FormBuilderHandle<Product>>(null);
<FormBuilder schema={schema} sections={sections} formRef={formRef} onSubmit={saveProduct} />;
formRef.current?.setErrors({ sku: ["SKU já cadastrado", "Use só letras e números"] });

// No onSubmit: throw new FormSubmitError({ fieldErrors: { sku: "SKU já cadastrado" } });
```

`onDirtyChange(dirty)` liga o formulário à `saveBar` da `Page`: guarde o
estado e use o `formRef` em `onSave` (`submit()`) e em `onDiscard`
(`reset()`). O `submit()` devolve uma `Promise`: a barra fica em "salvando"
até o envio terminar e, se deu certo, o enviado vira a base e a barra some.
Não valide e envie à mão com `getValues()` e `schema.parse`: os valores crus
trazem os campos escondidos por `show`, que o envio do kit tira antes de
validar. O `FormBuilder` também tem a `saveBar` própria, sem a `Page`.

```tsx
const [dirty, setDirty] = useState(false);
<Page
  title="Produto"
  saveBar={{
    dirty,
    onSave: () => formRef.current?.submit(),
    onDiscard: () => formRef.current?.reset(),
  }}
>
  <FormBuilder
    schema={schema}
    sections={sections}
    formRef={formRef}
    onDirtyChange={setDirty}
    onSubmit={saveProduct}
  />
</Page>;
```

Formato da config (`FormSection<Valores>[]`, de `sections`): cada seção é
`{ id?, title?, description?, collapsible?, show?, fields, sections? }`, e
cada entrada de `fields` é um `FieldConfig`, `{ type: "repeat", name, fields }`
ou `{ type: "content", id, render }`. Todo campo leva `type`, `name` (chave
do schema), `label` e, se quiser, `hint`, `placeholder`, `colSpan`, `show`,
`disabled` e `readonly`. Os `type` de campo são `text`, `textarea`,
`number`, `currency`, `secret`, `otp`, `tags`, `mentions`, `select`, `autocomplete`, `search`,
`cascade`, `tree-select`,
`checkbox`, `switch`, `radio`, `slider`, `color`, `date`, `time`, `datetime`, `month`, `year`, `week` e `file`; os extras de cada um:

- `text`: `mask`, `preserveMask`, `inputType`, `prefix`/`suffix`, `counter`,
  `clearable`. `textarea`: `rows`, `maxRows`, `counter`.
- `number`: `min`, `max`, `step`, `precision`. `currency`: `currency` (padrão
  a do provider); o valor é um número.
- `select`, `autocomplete`, `radio` e `checkbox` em grupo: `options`, que
  aceita `{ value, label, description?, disabled?, group? }`, textos puros ou
  objetos da API (`optionLabel` e `optionValue`); `multiple` (`select` e
  `autocomplete`), `inline` (`radio` e `checkbox`).
- `search` (texto livre com sugestões; Enter sem sugestão destacada envia o
  formulário): `items` (`SearchItem` ou texto, já filtrados pelo app),
  `onQueryChange` (depois de `debounce` ms), `onSelect`, `filter` (o kit
  filtra pelo texto), `renderItem`, `itemProps`, `popupHeader`/`popupFooter`
  e `loading`; `clearable` vem ligado. Fora do formulário, o `SearchField`
  soma `onSubmit`, `open`/`onOpenChange` e `openOnFocus`.
- `autocomplete` e `search`: `popupHeader` e `popupFooter` (nó ou função de
  `{ value, close, clear, focusInput }`) ficam fixos em volta da lista e
  entram no Tab depois do campo.
- `variant` de todo campo com moldura: `outlined` (padrão), `filled` ou
  `underlined` (só o fio de baixo; sem `rounded`).
- `date`: `min`, `max`, `range`, `valueFormat` (`"date"` ou `"iso"`) e, com
  `range`, `presets` (atalhos de período ao lado do calendário: `true` para
  os do kit ou uma lista `{ id, label, range(hoje) }`);
  `time` (o valor é o texto `"HH:mm"` em 24 horas): `min`, `max`, `step`
  (minutos da lista de horários; `false` a tira), `seconds`, `hourCycle`;
  `datetime` (o valor é um `Date` com dia e hora, ou o texto local
  `"yyyy-MM-ddTHH:mm"` com `valueFormat: "iso"`): `min` e `max` (instantes),
  `isDateDisabled`, `step`, `hourCycle`;
  `month` (o valor é o texto `"yyyy-MM"`, como `"2026-12"`), `year` (o valor
  é o número, `2026`) e `week` (o valor é o texto `"yyyy-Www"`, como
  `"2026-W53"`, a semana do ISO, de segunda a domingo): `min` e `max` no
  mesmo formato do valor; no `week`, `showWeekNumber` e `formatValue`. Os
  dias do período saem de `monthRange`, `yearRange` e `weekRange` (de
  `helpers`), e `toMonthValue`/`toWeekValue` escrevem o mês e a semana de
  uma data;
  `tags` (o valor é `string[]`): `suggestions`, `allowCustom`, `max`,
  `unique`, `separators`, `transform`, `validate`;
  `mentions` (texto longo com menções; o valor é um texto só, com cada
  menção como `@[Ana Lima](ana)`, lido por `parseMentions`): `options` (as
  sugestões do `@`: opções, textos ou a função que as busca), `triggers`
  (`{ "#": pedidos }`), `renderItem`, `rows`, `maxRows`, `counter`,
  `submitOnEnter`;
  `color` (o valor é o texto da cor, `"#1D4ED8"`): `format` (`hex`, `rgb`
  ou `hsl`), `alpha`, `swatches` (texto da cor, tom do kit ou
  `{ value, label }`), `swatchesOnly`, `eyeDropper`;
  `file`: `accept`, `maxSize`, `maxFiles`, `multiple`, `upload`; `otp`: `length`
  (obrigatório); `slider`: `min`, `max`, `step`, `range`, `marks`, `snap`,
  `orientation` (`"vertical"` põe a régua em pé) e `scale` (`"log"` ou as
  duas funções de uma curva; o valor segue o número real);
  `cascade` (o valor é o caminho, a lista dos `value` da raiz à opção):
  `options` (com `children`), `changeOnSelect`, `separator`, `loadChildren`;
  `tree-select` (o valor é o `id` do nó, ou a lista com `multiple`): `items`
  (os nós da `TreeView`), `multiple`, `maxLabels`, `leafOnly`, `searchable`,
  `defaultExpanded`.

`mask` é um preset (`cpf`, `cnpj`, `phone`, `cep`; a lista é `maskPresets`),
um padrão (`#` dígito, `A` letra, `X` qualquer) ou uma função. **O valor que
vai ao schema e ao `onSubmit` é só o que foi digitado, sem a máscara**
(`"11987654321"`, não `"(11) 98765-4321"`), a menos que `preserveMask: true`.
Valide com `rules.phone()` (aceita o valor cru e o mascarado), nunca com uma
regex do formato mascarado, que reprova todo envio. As regras de `rules`
estão em "Helpers".

Mensagens: o `FormBuilder` aplica o mapa de erros do kit (no idioma do
`locale`) a todo schema, então não escreva mensagem para tradução: um
`z.email()` ou `rules.cpf()` já sai em pt-BR. A mensagem escrita na regra do Zod vence o mapa
(`z.string().min(3, "Mínimo de 3 letras")`, ou `{ error: "…" }` no Zod 4). O
texto vazio chega como `undefined`: a mensagem de campo obrigatório é a do
tipo (`z.string({ error: "Informe o nome" })`) ou a do mapa.

```tsx
import { FormBuilder, rules, type FieldConfig } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  name: z.string({ error: "Informe o nome" }).min(3, "Mínimo de 3 letras"),
  phone: rules.phone({ required: false }),
  kind: z.enum(["person", "company"], { error: "Escolha o tipo" }),
});
const fields: FieldConfig<z.infer<typeof schema>>[] = [
  { type: "text", name: "name", label: "Nome", colSpan: 6 },
  { type: "text", name: "phone", label: "Telefone", mask: "phone", colSpan: 6 },
  { type: "radio", name: "kind", label: "Tipo", options: ["person", "company"] },
];
<FormBuilder schema={schema} fields={fields} onSubmit={save} submitLabel="Salvar" />;
```

Para uma seção só, sem título, `fields` dispensa `sections`. `disabled` e
`readonly` valem para o formulário todo (cada campo também aceita o seu;
`disabled` do campo pode ser função dos valores). `colSpan` aceita um número
de 1 a 12 ou um valor por breakpoint (`{ base: 12, md: 6 }`). Uma entrada `type: "content"` desenha
conteúdo com os valores atuais (o total do pedido); uma seção sem campo
visível não mostra título. `actions` (ao lado do enviar) aceita um `ReactNode`
ou uma função `({ submitting }) => ReactNode`, como no `FormDialog`.

Valores: no `FormBuilder` e no `FormDialog`, o vazio de texto (`text`,
`textarea`, `secret`, `otp`) é `undefined`, também no `onSubmit`; use
`.optional()` no schema (o `rules.*({ required: false })` já vem opcional).
`defaultValues` que muda depois preenche os campos não editados;
`loadDefaults` busca os valores ao montar, com esqueleto e "Tentar de novo".
`validateOn` (`"submit"`, `"blur"`, `"change"`) diz quando o campo valida.
Campo com `show` deve ser `.optional()` no schema; refinement no objeto
continua valendo.

Formulário do app (o `useForm`, o `<form>` e o botão são dele): use
`<FormSections form={form} sections={sections} />` dentro do `<form>`. A
validação, os valores iniciais e o modo são os do `useForm` do app; o kit não
normaliza o vazio de texto nem marca `required`, e `show` só esconde.
`FormSections` aceita `sections` ou o atalho `fields`, `disabled`, `readonly`,
`headingLevel` (`2` ou `3`), `className` e `classNames`.

`FormDialog` leva o `FormBuilder` para um diálogo: `title` e `description`
aceitam `ReactNode`; `open`/`onOpenChange` são opcionais (sem `open`, use
`defaultOpen` ou o `trigger`); `size`, `steps` e `confirmOnClose` ajustam o
resto. `actions` (antes do Cancelar) aceita um `ReactNode` ou uma função
`({ submitting }) => ReactNode`, para desabilitar a ação durante o envio. A
barra de salvar é do `FormBuilder`, não do diálogo.

```tsx
<FormDialog
  trigger={<Button>Novo produto</Button>}
  title="Novo produto"
  schema={schema}
  fields={fields}
  submitLabel="Cadastrar produto"
  actions={({ submitting }) => <Button disabled={submitting}>Excluir</Button>}
  onSubmit={saveProduct}
/>
```

## Campos sem o FormBuilder

Os campos da tabela (`TextField`, `NumberField`, `SelectField`…) também servem
soltos, com o mesmo desenho do campo do formulário. **Controlado é ter a prop
`value`**; sem ela, o campo guarda o valor e parte do `defaultValue`. O
`onChange` recebe o valor, não o evento.

Props `aria-*`, `data-*`, `style` e eventos dados a um campo convencional vão
à raiz `Field` (a moldura com rótulo, ajuda e erro), não ao controle; a `ref`
fica no controle (é o foco do primeiro erro). O `slotProps` do campo alcança as
subpeças da moldura (`popover` dos demais erros) e, no `SelectField` e no
`AutocompleteField`, o `ListItem` da opção (e o `Chip` das escolhas); vale
também nas chaves `Field`, `SelectField` e `AutocompleteField` dos
`KitDefaults`.

```tsx
// Não controlado
<TextField label="Nome" defaultValue="Ana" onChange={(name) => save(name)} />

// Controlado
const [status, setStatus] = useState<string | null>(null);
<SelectField label="Situação" options={options} value={status} onChange={setStatus} />

// Com react-hook-form
<Controller
  name="name"
  control={control}
  render={({ field, fieldState }) => (
    <TextField label="Nome" {...field} error={fieldState.error?.message} />
  )}
/>
```

O vazio de cada valor: texto `""` (no `FormBuilder` e no `FormDialog`,
`undefined`); checkbox e switch `false`; listas `[]`: select e autocomplete
com `multiple`, grupo de checkbox (`options`) e `FileField`, também no Limpar
e no formulário. Nos demais (número, moeda, select, radio, autocomplete e
slider; com `range`, o par `[de, até]`), limpo é `undefined`, que combina com
`.optional()` do schema; `null` também é aceito como valor vazio na entrada
(`value`, `defaultValue`). Data e intervalo (`DateField`, com `range`) limpam
como `undefined`.

`options` aceita `{ value, label }` (o `value` é texto ou número), uma lista de
textos ou os objetos da sua API; neste caso, `optionLabel` e `optionValue`
(uma chave ou uma função do item) dizem onde estão o rótulo e o valor, e o
campo guarda o valor original (o número `42` e o texto `"42"` são opções
diferentes). Valor guardado fora das opções avisa no console em dev (no
autocomplete, só com `options` fixas e sem `allowCreate`); o grupo de checkbox
o mantém ao marcar outra opção. O genérico `V` do valor sai das opções. O
`SelectField` aceita `multiple` (o valor é a lista, na ordem da escolha) e
`clearable` (botão Limpar, que devolve `undefined`; com `multiple`, `[]`).

```tsx
<SelectField
  label="Cliente"
  options={customers}
  optionLabel="name"
  optionValue="id"
  multiple
  clearable
/>
```

`DateField` com `valueFormat: "iso"` guarda o texto `"yyyy-MM-dd"` (ou
`{ from, to }` com `range`), o que a API e o `z.iso.date()` esperam, em vez de
um `Date`. `FileField` tem `layout`: `"dropzone"` (padrão) ou `"input"`, uma
moldura de campo com o botão "Escolher arquivo". O valor é `FileFieldItem[]`:
um `File` novo ou um `ExistingFile` (`{ name, url, size? }`, o arquivo que já
está no servidor, com link e botão de remover, sem envio).

Solto, o `FileField` com `upload` não tem formulário que bloqueie o envio:
use `onUploadStateChange` (`{ uploading, failed }`, chamado só quando o estado
muda) para desabilitar o botão de enviar enquanto algum arquivo sobe ou falhou.

```tsx
<FileField label="Nota fiscal" upload={sendInvoice} onUploadStateChange={setUploadState} />
<Button disabled={uploadState.uploading || uploadState.failed}>Enviar</Button>
```

## Dados

A família de dados fala a mesma língua: `items` (os registros), `getItemId`
(o id estável, padrão `String(item.id)`) e `onItemClick` (abrir na mesma
tela); `itemHref` leva a outra página. Busca, ordem e página no cliente saem
do motor de dados (`useCollection`, em "Helpers"), o mesmo da `DataTable`.

### `DataTable`

O caso comum cabe numa linha: `<DataTable items={orders} columns={orderColumns} />`.
Sem `mode`, ela é `client`: ordena, filtra, busca e pagina em memória e guarda
o estado (página, tamanho, ordem, filtros e busca); `defaultState` dá o
começo. Para ligar o estado à URL, use `state` + `onStateChange`. O
`getItemId` só é obrigatório quando o item não tem `id`.

```tsx
<DataTable
  items={orders}
  columns={orderColumns}
  defaultState={{ pageSize: 25, sort: { id: "createdAt", desc: true } }}
  itemHref={(order) => `/pedidos/${order.id}`}
/>
```

- Colunas (`ColumnConfig`): sem `type`, texto. Os outros tipos são `number`
  (`format`, `fractionDigits`), `date`, `status` (`statuses`), `actions` e
  `custom`. Cada um:
  - `number`: o `accessor` devolve um `number`. `format` vale `integer`
    (padrão), `decimal`, `percent` (recebe a fração, `0.125` é "12,5%"),
    `currency` (a `currency` do `KitProvider`, `BRL` por padrão),
    `duration` (milissegundos) ou `compact`; `fractionDigits` só em
    `decimal` e `percent`.
  - `date`: o `accessor` devolve `Date`, timestamp ou texto ISO 8601
    (`"2026-03-09"` ou com hora). `format` vale `datetime` (padrão), `date`,
    `time` ou `month` (“março de 2026”).
  - `status`: `statuses` é `Record<valor, { label, color, icon?, loading? }>`,
    com a chave igual ao valor (como texto) que o `accessor` devolve. `color`
    é um tom do kit (`primary`, `neutral`, `info`, `progress`, `success`,
    `warning`, `danger`, `destructive`) ou uma cor CSS. Valor fora do mapa
    derruba a tabela com erro: cubra todos.
  - `actions`: `actions: (item) => ActionConfig[]`. A tabela desenha o
    `ActionMenu` da linha sozinha. `ActionConfig` é
    `{ id, label, onSelect, icon?, show?, disabled?, destructive?, confirm? }`;
    `disabled` aceita `true` ou o motivo em texto; `confirm` roda antes do
    `onSelect` e traz `title`, `description?` e `confirmLabel?`; `href` no
    lugar do `onSelect` faz da ação um link.
  - `custom`: `cell: (item) => ReactNode` obrigatório.

  O `accessor` é o valor que ordena, filtra e busca; o `cell` só
  troca o desenho. No cliente, as colunas de dado ordenam por padrão
  (`sortable: false` desliga), e `sort: (a, b) => número` dá o comparador
  próprio. `align` (`start`, `center` ou `end`; padrão `end` em `number`)
  alinha a célula e o cabeçalho, e na coluna de texto `href: (item) => url`
  faz do texto um link. Filtro ou ordem no estado com chave que não é o `id` de uma coluna,
  e ordem por coluna que não ordena, são ignorados com aviso em dev: na
  tabela, a coluna é o contrato.

- Servidor: `mode="server"` pede `state`, `onStateChange` e `total`, e
  `items` é só a página. Só a coluna com `sortable: true` ordena: a troca
  chega em `state.sort` e volta à página 1. A tabela não corrige a página
  fora do intervalo: quem liga o estado à URL traz a página para
  `Math.ceil(total / pageSize)` quando o servidor responde vazio além do fim.
- Busca: `search` (`true`, ou `{ placeholder, keys, match }`) põe o campo
  com a lupa na faixa dos filtros. O texto vai a `state.search`; no cliente,
  a tabela busca nas colunas de texto ou nas `keys` (o `id` de uma coluna ou
  uma propriedade do item). No servidor, a busca e os filtros só vão ao
  estado.
- Filtros: `filterFields`, com o `name` de cada campo como chave em
  `state.filters`. Sem `filter`, a chave é o `id` de uma coluna e vale a
  regra do tipo dela; com `filter: (item, valor) => boolean`, a chave não
  precisa de coluna. `filterOptions` repassa `collapse` (padrão `480`, em px
  do contêiner), `fieldColumns` e `slots` ao `TableFilters`.
- Seleção: `selection={{ bulkActions: (ids, { clear }) => [...] }}` liga as
  caixas e a faixa de lote. `defaultSelected` dá o começo; `selected` +
  `onSelectedChange` controla. `isSelectable(item)` trava linhas, e
  `strategy: "filtered"` (só no cliente) oferece "Selecionar os N" depois de
  marcar a página. `mode: "single"` marca uma por vez, sem faixa. Pelo
  teclado, as linhas são uma parada de Tab (setas, Home e End andam entre
  elas): Espaço marca e Enter abre. A caixa fica fora do Tab.
- Abrir o item: `itemHref(item)` para outra página (o nome da linha vira link
  pelo `linkRenderer`) ou `onItemClick(item)` na mesma tela. Os dois juntos
  avisam em dev, e vale o `itemHref`.
- Totais: `footer: (itens) => valor` na coluna dá a linha de total. No
  cliente, ela recebe os itens filtrados de todas as páginas; no servidor, só
  a página. No celular, a linha vira o cartão "Totais".
- Colunas escondidas: `columnVisibility` liga o menu "Colunas", e
  `defaultHiddenColumns` dá o começo. `hiddenColumns` +
  `onHiddenColumnsChange` guardam a escolha no app. Com `itemHref` ou
  `onItemClick`, a coluna do nome não se esconde.
- Partes: a faixa de lote e o rodapé ficam presos juntos na parte `bottom`
  (`classNames={{ bottom: "static" }}` desprende); `totals` é a linha de
  total, e `footer`, o rodapé da paginação. Abaixo do `cardBelow` (padrão
  `"md"`, 768 px de contêiner; `false` nunca vira cartão; também em
  `KitDefaults.DataTable`), cada linha vira cartão. A classe só do cartão usa
  a variante `table-card:` (`cellClassName="table-card:col-span-2"`). No
  cartão, o cabeçalho vira a barra `cardSort`, numa linha que rola na
  horizontal, com um botão por coluna que ordena (crescente, decrescente, sem
  ordem) e o "marcar a página" (`cardSelectAll`); o rótulo de cada célula é
  um pseudo-elemento, estilizado por `table-card:before:` no `classNames.cell`
  ou no `cellClassName`. `divider="none"` tira o fio entre as linhas da
  tabela, e `skeletonRows` fixa as linhas do esqueleto da primeira carga.

```tsx
<DataTable
  mode="server"
  items={page.items}
  total={page.total}
  state={state}
  onStateChange={setState}
  columns={[{ id: "number", header: "Pedido", sortable: true }, ...orderColumns]}
  search
  filterFields={[{ type: "select", name: "status", label: "Situação", options: statusOptions }]}
/>
```

### `List`

```tsx
<List
  label="Clientes"
  items={customers}
  render={(c) => ({ id: c.id, title: c.name, href: `/clientes/${c.id}` })}
/>
```

O `render` converte o registro no item: `title`, `description`, `media`,
`details` (a linha de dados sob a descrição), `status` (o carimbo),
`actions`, `href` ou `onClick`, `selected` e `disabled`. O `title` e a `description`
aceitam `ReactNode` (passe `textValue` com o texto puro, que nomeia o menu de
ações). O item desabilitado não abre e tem as ações inertes; `disabled` aceita
o motivo em texto, mostrado sob a descrição.

- A raiz é uma `div` (props nativas, `ref` e `className` vão nela); o `ul` (ou
  `ol`) fica em `classNames.list`, e cada item é o próprio `li`.
- `itemProps(item, state)` põe eventos e `data-*` no `li` (preload no
  `onPointerEnter`). `ordered` numera (`start` muda o primeiro número).
  `mediaSize` e `mediaFrame` ajustam a mídia (código no lugar do ícone:
  `mediaSize="auto" mediaFrame="none"`).
- Item próprio: `renderItem` com `getItemId`, devolvendo um `ListItem`
  composto com `ListItemTitle`, `ListItemDescription`, `ListItemDetails`,
  `ListItemMedia`, `ListItemMeta`, `ListItemStatus` e `ListItemActions`.
- `slotProps.queryState` e `slotProps.actionMenu` configuram o esqueleto, o
  vazio e o menu de ações.

- `onItemClick(item)` abre na mesma tela o item sem `href` nem `onClick`
  próprios.
- `layout`: `simple`, `media` ou `grid`. `columns` vale só na grade e segue a
  largura da lista, não a tela (padrão `{ base: 1, sm: 2, md: 3 }`).
- `density`: nas linhas, a escala da célula da `DataTable` (8, 12 e 16px);
  sem densidade, segue a subárvore (12px, igual a `default`), e
  `{ mobile: "compact" }` vale só no celular.
- `ListItem.metaLayout="column"` (também em `KitDefaults.ListItem`) leva o
  `meta` às linhas do título e da descrição, um filho de bloco por linha (o
  código e o pacote embaixo); o padrão `inline` fica na linha do título. Por
  props, numa `List ordered`, o item desenha a posição.
- `loading`, `query` e `empty` dão o carregando, o erro e o vazio, com
  padrão do idioma.
- Busca, ordem e página ficam fora: componha com o `useCollection` e a
  `Pagination`.

### `Metric`

`<Metric label="Receita no mês" value={48200} format="currency" href="/faturas" />`.
`format` (padrão `integer`) e `fractionDigits` (em `decimal` e `percent`)
seguem o `locale` e a `currency` do provider. `delta` dá a variação, com
`format` e `fractionDigits` próprios (receita em moeda, variação em
porcentagem). `href` torna a métrica inteira um link, e `loading` põe o
esqueleto no número. `prependIcon` vai antes do rótulo.

Para um painel, a grade segue o contêiner: uma coluna, duas a partir de
640 px e quatro a partir de 1024 px. O invólucro `@container` precisa de
largura definida (`w-full`, ou um pai em bloco ou grade que o estique). Num
pai que centraliza (`items-center`, `justify-center`), ele encolhe, e os
cartões ficam estreitos.

```tsx
<div className="@container w-full">
  <div className="grid gap-4 @kit-sm:grid-cols-2 @kit-lg:grid-cols-4">
    <Metric label="Pedidos em aberto" value={128} />
    <Metric label="Receita no mês" value={48200} format="currency" />
  </div>
</div>
```

### `DescriptionList`

Pares rótulo/valor em texto (os dados de um pedido, de um cliente):
`<DescriptionList items={[{ label: "Cliente", value: order.customer }]} />`.
`layout` (`inline` ou `stacked`) e `columns` aceitam breakpoint e seguem a
largura da própria lista; `fullWidth` no item ocupa a linha toda. Valor vazio
sai "—" com nome para o leitor de tela; `loading` troca os valores por
esqueleto; `slots.label`/`slots.value` com `renderDefault`. Para número com
variação e link, use a `Metric`.

## Ações

- `ActionConfig` é o formato de ação da barra, do menu e da paleta:
  `{ id, label, onSelect }` ou `{ id, label, href }`, e mais `icon`, `show`,
  `disabled` (texto vira o motivo), `destructive`, `loading` (desabilita e
  mostra o indicador) e `confirm` (`{ title, description?, confirmLabel? }`:
  pergunta pelo `confirm()` do kit antes do `onSelect`; sem `confirmLabel`,
  o botão de confirmar se chama como a ação; o tom destrutivo vem do
  `destructive`). Ação com `href` não aceita `confirm`: o tipo barra, e em
  JS ele é ignorado com aviso em dev. `overflow` e `priority` só a
  `ActionBar` lê (veja abaixo).
- `ActionBar`: `children` no início (`"3 selecionados"`; texto solto corta com
  tooltip, texto dentro de um elemento vai num `TruncatedText`),
  `primaryAction` no fim e `actions` no meio. Com `aria-label`, é um `group`.
  Sem largura para tudo, as ações vão para "Mais ações" uma a uma: sem
  `priority` primeiro (de trás para frente), depois `priority` 3, 2 e 1
  (`1` fica por mais tempo); `overflow: "never"` deixa a ação sempre à vista
  e `"always"` sempre no menu (a destrutiva é sempre `always`). Abaixo de
  `overflowBelow` (padrão 360, em px, a barra menos o início) só a primária e
  as `never` ficam; `false` nunca recolhe. O `data-overflow` da raiz diz
  `none`, `partial` ou `collapsed`. A barra mede a própria largura: num
  contêiner do tamanho do conteúdo (ações num cabeçalho em linha), passe
  `false`. No `headerActions` do `Card`, o `false` já vem.
- `Button`: `disabled="motivo"` deixa o botão desabilitado e focável e mostra
  o motivo numa dica, que abre no foco e no toque e serve de descrição
  acessível. Ícone vai sempre em `prependIcon`: com `loading`, só ele cede
  lugar ao indicador, e o rótulo fica. Também há `block` (largura toda) e
  `success`, que mostra o sucesso por um tempo e chama `onSuccessEnd`. Para
  um novo sucesso, passe `success` de `false` a `true` de novo.
- `ActionMenu`: o `trigger` troca as reticências por qualquer botão
  (`<Button>Exportar</Button>`). O `label` nomeia um `trigger` só de ícone.
  `variant`, `color` e `disabled` do `ActionMenu` valem só nas reticências:
  com `trigger`, passe-os ao próprio elemento.
  `ContextMenu` abre as mesmas ações no clique direito ou no toque longo
  sobre o `children`. Como o leitor de tela e o macOS não têm esse caminho,
  deixe as ações também à vista (um `ActionMenu` na linha).
- `ButtonToggle` e `ChipGroup`: `items` (`{ value, label, icon?, disabled? }`;
  `disabled` em texto é o motivo), `label` (nome do grupo),
  `value`/`defaultValue`/`onValueChange` (sempre lista), `multiple` e
  `mandatory` (o último marcado não desmarca). O `ButtonToggle` tem
  `iconOnly`; o `ChipGroup`, `filter` (check no marcado). Uma parada de Tab
  por grupo, com setas dentro. O `Chip` clicável solto aceita `selected` e
  `disabled`, e o `onClick` recebe o evento.

```tsx
<ActionBar
  aria-label="Ações dos pedidos selecionados"
  primaryAction={{ id: "invoice", label: "Faturar pedidos", loading: saving, onSelect: invoice }}
  actions={[
    {
      id: "cancel",
      label: "Cancelar pedidos",
      destructive: true,
      confirm: { title: "Cancelar 3 pedidos?" },
      onSelect: cancel,
    },
  ]}
>
  3 selecionados
</ActionBar>
```

## Conteúdo

- `Card`:
  - `media` desenha a imagem de ponta a ponta acima do cabeçalho; o kit cuida
    da margem e do raio, também em `density="compact"`;
  - `href` torna o cartão inteiro clicável por um link no título, que precisa
    de `title`. As `actions` e o `headerActions` ficam acima do link e não
    navegam;
  - `loading` põe uma barra no topo e `aria-busy`;
  - `prependIcon` põe um ícone no cabeçalho;
  - os `children` ficam numa caixa própria (`body`, coluna com `gap-4`), não
    direto na raiz: classe de item da raiz no filho (`flex-1`, `mt-auto`) e
    `gap-…` no `className` não agem mais no conteúdo. Para levar as ações ao
    pé num cartão de altura esticada, `classNames={{ actions: "mt-auto" }}`; o
    espaço do conteúdo vai em `classNames.body`;
  - `layout="horizontal"` pede ao menos 14rem para o centro e, sem largura,
    desce as ações para baixo do conteúdo. Num cartão em colunas, use o
    `layout` por breakpoint com `breakpointsOf="container"`, para a troca
    seguir a largura do cartão.
- `Markdown`: link relativo ou da mesma origem vai pelo `linkRenderer`, na mesma
  aba. O externo abre em nova aba (`externalLinks="same-tab"` muda isso). `h5`,
  `h6`, `em` e `del` têm parte em `classNames`.
- `TruncatedText`: `lines={2}` corta em duas linhas e abre o texto inteiro na
  dica. `children` desenha um nó no lugar do texto (um termo em destaque) e
  precisa dizer o mesmo que `text`, porque é ele que o leitor de tela lê.
- `CodeBlock`: `title` aceita nó, e `actions` entra antes do copiar. O bloco
  tem nome acessível (o título, ou "Código" com a linguagem).

```tsx
<Card
  href={`/produtos/${product.id}`}
  title={product.name}
  media={<img src={product.photo} alt="" className="aspect-4/3 w-full object-cover" />}
  actions={<Button onClick={() => addToCart(product)}>Adicionar</Button>}
>
  <TruncatedText lines={2} text={product.description} />
</Card>
```

## Feedback

- `QueryState`: recebe o resultado do TanStack Query direto (`DataStateInput`:
  só `status` é obrigatório; ver o README). Sem `empty`, o vazio padrão do
  `locale`; sem `refetch`, o erro não oferece "Tentar de novo". `skeleton`
  aceita um nó ou um preset por objeto (`skeleton={{ preset: "list", rows: 5 }}`),
  e o esqueleto fica numa região `role="status"` "Carregando" (não ponha o
  `role` no seu nó). `slots` troca `loading`, `empty`, `error` e `forbidden`.
  A ação do vazio é a do `ActionConfig` (link por `href`, motivo do
  desabilitado, ícone no destrutivo). O erro sai pelo tipo da falha
  (`errorKind`, em `helpers`: offline, rede, sessão expirada, sem acesso, não
  encontrado, servidor), com título, dica e ícone próprios; "Tentar de novo"
  só onde resolve (não em 401, 403 e 404). `error` troca as partes
  (`{ title, hint, icon, action }`, ou uma função do `ErrorInfo` com o `kind`;
  `null` tira a parte); o `errorMessage` está depreciado. `frame`
  (`none`, `solid`, `dashed`) e `headingLevel` valem no vazio e no erro. Na
  `List` e na `DataTable`, o `error` vai por `slotProps.queryState`.
- `EmptyState`: o mesmo quadro do vazio sem busca (página 404, seleção vazia):
  `icon`, `title`, `description`, `action`, `frame` e `headingLevel`; dentro de
  `Card`, fica sem fio.
- `Skeleton` também é envoltório: `<Skeleton preset="list" loading={q.isPending}>`
  com `children` mostra o conteúdo quando `loading` é `false`. `density` vale em
  `table`, `list` e `card` (o `card` tem o respiro do `Card`, 24 px no padrão).
- `Progress`: `size` (`sm`, `md`, `lg` ou px), `max` (padrão 100) e
  `formatValue(value, max)` para o texto (`"12 de 18 arquivos"`). `value` acima
  do `max` é limitado, com aviso em dev.
- `toast("título", opções)` é o aviso neutro (sem ícone); `toast.success`,
  `info`, `warning`, `error`, `loading` (sem fechar sozinho) e `promise` seguem
  o tom. Opções: `onClose(motivo)` (`"action"`, `"dismiss"`, `"timeout"`, uma
  vez por toast), `icon` (`ReactNode` ou `false`), `dismissible: false` (sem X
  nem arrasto) e `action` no formato do `ActionConfig` sem `id`
  (`{ label, onSelect }` ou `{ label, href }`). Toast com ação dura 8 s, ou o
  `duration` do `Toaster` se for maior; o `duration` da chamada sempre vence. Sem `Toaster` montado (o `KitProvider` monta;
  `toaster={false}` desliga), `toast()` avisa no console.
- `confirm({ title, confirmLabel, onConfirm })`: `confirmLabel` é obrigatório
  (um verbo, como "Excluir pedido"). Com `onConfirm` assíncrono a caixa mostra
  "carregando" e só resolve `true` quando ele resolve; se rejeitar, fica aberta
  com o erro (`errorDetail`) e deixa tentar de novo. Um `confirm()` feito
  durante o envio espera na fila. Funciona também na montagem de um filho do
  provider (efeito ou `useLayoutEffect`). A `Confirmation` direta aceita
  `loading` e `error` (`true` mostra só o título).
- `Alert`: `closable` (X e arrasto), `open`/`onOpenChange` (controlado),
  `onExited` (ao fim da saída: tire da lista aqui), `actions` como nó ou
  `({ close }) => …`, `density`, `rounded` e `border="start"` (faixa no tom).
  Lê a `density` do `KitDefaults`.
- `SaveBar`: `onDiscard` (obrigatório) descarta; `onSave` pode devolver uma
  `Promise`, e a barra fica em "salvando" até ela terminar. Com o
  `FormBuilder`, `onSave: () => formRef.current?.submit()`; fora dele, `useDraft`
  (seção "Helpers"). O mesmo vale para a `saveBar` da `Page`.

```tsx
toast("Rascunho salvo", { action: { label: "Desfazer", onSelect: undo } });
const ok = await confirm({
  title: "Excluir pedido?",
  confirmLabel: "Excluir pedido",
  destructive: true,
  onConfirm: () => deleteOrder(id),
});
<Alert closable onExited={() => remove(id)} title="Fatura vencida" />;
```

## Sobreposição

Nenhuma peça de sobreposição exige estado no app. Todas aceitam `open` com
`onOpenChange` (controlado) ou `defaultOpen` (estado interno), e a maioria
abre por um `trigger` (o elemento que abre ao clicar).

- `Dialog`: `trigger` abre sem `useState`. `children` e `actions` aceitam um nó
  ou `({ close }) => …`. O `close()` é um fechar explícito, como o Cancelar,
  e não pergunta o "Descartar alterações?" do `confirmOnClose`. Com
  `onSubmit(event, { close })`, corpo e rodapé ficam num `<form>`: o Enter
  num campo envia, o `type="submit"` nas `actions` funciona sem `form=`, e o
  kit já chama `preventDefault`. `closable={false}` tira o X (para uma
  escolha que não pode ser pulada, junto com `persistent`). `loading` deixa o
  diálogo ocupado: nenhuma via da pessoa fecha (X, Esc, clique fora), e o
  envio repetido é ignorado; o `close()` e o fechar do app fecham.
  `onOpenChangeComplete` avisa no fim da
  animação, que é o lugar de limpar o formulário. Props nativas vão ao popup.
- `Confirmation`: `trigger`, `defaultOpen` e `onConfirm` assíncrono. Enquanto a
  `Promise` roda, a caixa fica carregando. Se ela resolve, a caixa fecha; se
  rejeita, mostra o erro e deixa tentar de novo.
- `Popover`: `children` aceita `({ close }) => …` ("Aplicar" fecha o painel).
  O `title` é opcional; sem ele, passe `label` (o nome acessível). Também
  aceita `openOnHover` e `offset` (px). A largura vai no `className`
  (`w-96`). Quem monta o painel à mão pelo primitivo tem o `PopoverClose`.
- `Tooltip`: `align`, `open`/`defaultOpen`/`onOpenChange` e `openOnClick`
  (abre no toque). Dentro do `KitProvider`, as dicas formam um grupo: a
  vizinha abre sem atraso, uma por vez.

```tsx
<Dialog
  trigger={<Button>Novo cliente</Button>}
  title="Novo cliente"
  confirmOnClose
  onSubmit={(event, { close }) => save(new FormData(event.currentTarget)).then(close)}
  actions={({ close }) => (
    <>
      <Button variant="text" onClick={close}>
        Cancelar
      </Button>
      <Button type="submit">Salvar cliente</Button>
    </>
  )}
>
  <TextField name="name" label="Nome" required />
</Dialog>
```

## Navegação

- `CommandPalette`: sem `open`, o `shortcut` (Ctrl+K / ⌘K) abre e fecha
  sozinho, e o `trigger` também abre. Cada comando aceita `keywords`
  (sinônimos que a busca lê, nunca mostrados) e `description` (a segunda
  linha). O filtro padrão casa a busca inteira como trecho do rótulo, das
  `keywords` ou da `description`; numa busca de várias palavras, casa cada
  palavra pelo começo de uma palavra ("excl ped" acha "Excluir pedido"). Para
  buscar no servidor, use `search`/`onSearchChange`, `loading` e
  `filter={false}`: os grupos aparecem como vieram. `closeOnSelect={false}`
  mantém a paleta aberta depois de escolher.
- `Tabs`: o painel já visitado fica montado (`keepMounted="visited"`, o
  padrão), então o que foi digitado numa aba sobrevive à troca. `true` monta
  todos de início, e `false` monta só o ativo. Aba com `href` segue a rota.
  `direction="vertical"` põe a lista ao lado do painel e volta à horizontal
  quando o contêiner fica abaixo de `md`. Há também `align` e `slots.tab`
  (um selo "Novo" no rótulo).
- `Breadcrumbs`: só o último nível é a página atual. Um nível do meio sem
  `href` vira texto.
- `Pagination`: `page` ou `defaultPage`, `disabled` (enquanto a página
  carrega), `density` e `rounded`. O resumo ("Página X de Y") fica sempre
  montado e é `sr-only` quando a janela de números aparece: para mostrá-lo
  junto, `classNames={{ summary: "sm:not-sr-only" }}`.
- `BottomNav`: `shortLabel` no link, na ação ou no grupo dá o rótulo curto da
  barra (e do rail), que vira o nome acessível; `more={false}` (também em
  `KitDefaults.BottomNav`) tira o "Mais". O rótulo quebra só entre palavras e
  corta com "…"; cada palavra é um elemento, então nos testes ache o item por
  `getByRole("link", { name: "Notas fiscais" })`, não por `getByText`.
- `Drawer` `location="end"`: a largura sai do token `--drawer-end-width` (cai
  na `--drawer-width`), para o painel de detalhe não alargar a navegação.
- `Stepper`: `value`/`defaultValue`/`onValueChange`. `clickable` aceita
  `true`, `"visited"` (as etapas concluídas, pela posição ou por `done`, e a atual) ou `false`, e `StepConfig.done`
  vence a posição. Com `panel` nas etapas, vira assistente: desenha o painel
  da etapa atual e Voltar, Continuar e Concluir. `canAdvance(id)` (pode ser
  assíncrono) segura o avanço, e `onFinish` em `Promise` deixa o Concluir
  carregando. O painel em função recebe
  `{ next, back, goTo, finish, isFirst, isLast }`. Os painéis visitados
  ficam montados, como nas `Tabs` (`keepMounted`).

```tsx
<Stepper
  steps={[
    { id: "cart", title: "Carrinho", panel: <CartReview /> },
    { id: "address", title: "Entrega", panel: <AddressForm /> },
    { id: "payment", title: "Pagamento", panel: <PaymentForm /> },
  ]}
  canAdvance={(id) => (id === "address" ? validateAddress() : true)}
  onFinish={() => placeOrder()}
/>
```

A `NavConfig` (`NavList`, `Drawer`, `BottomNav`, `AppShell`): o `label` é um
`ReactNode` (fora de texto, passe `textValue`, que dá o nome acessível e a dica
do rail); o link aceita `onSelect`; a ação (`onSelect`, sem `href`) vale em
qualquer nível, inclusive dentro de grupo; `mobile` marca ação e grupo para a
`BottomNav`; todo item aceita `disabled`, e `disabled="motivo"` o mantém
focável, com a dica e a descrição acessível. `itemProps(item, state)` (na
`NavList`, na `Drawer` e na `BottomNav`) e `navItemProps` (no `AppShell`, para
todas) devolvem eventos e `data-*` de cada item.

## Valor por breakpoint

Toda condição de largura sai por três portas: a prop (ou o `KitDefaults`), um
helper para elemento próprio e o atributo `data-*` para CSS. Não escreva
classe de breakpoint do Tailwind (`w-full md:w-auto`) no uso de uma peça: use
a prop.

O formato é um só, `T | { base, sm, md, lg, xl, mobile }`. Valor simples vale
em todo breakpoint; `base` é o celular; breakpoint não citado herda do menor
citado; sem `base`, vale o padrão da peça. `mobile` é atalho do
`display.mobileBreakpoint` do provider: vale abaixo dele e, acima, volta ao
padrão. Misturar `mobile` com `sm`…`xl` no mesmo objeto gera `console.error`
em dev. `mobile` é o aparelho: segue sempre a tela, mesmo dentro de um painel,
de uma drawer ou de um cartão contêiner (`hide="mobile"` numa drawer estreita
numa tela de 1440 px não esconde); só `base` e `sm`…`xl` seguem o contêiner.

```tsx
<Button block={{ mobile: true }}>Salvar endereço</Button>
<Button size={{ mobile: "icon" }} aria-label="Imprimir pedido" prependIcon={<PrinterIcon aria-hidden />}>
  Imprimir
</Button>
<Tabs direction={{ base: "horizontal", lg: "vertical" }} tabs={sections} />
<Stack direction={{ base: "vertical", md: "horizontal" }} gap={{ base: "sm", md: "lg" }}>…</Stack>
<DataTable density={{ mobile: "compact" }} items={orders} columns={columns} />
```

Só as props de forma aceitam objeto; cada peça as lista em
`<peça>ResponsiveProps` (`buttonResponsiveProps`, `tabsResponsiveProps`…) e a
página de API marca "aceita breakpoint". Hoje (lista gerada da API pelo
`make docs:refs`), além do `colSpan` dos campos:

<!-- gerado:responsive-props -->

- `align`: Row, Stack
- `alignSelf`: Col
- `arrows`: Carousel, ScrollRow
- `asideHide`: AuthLayout
- `aspect`: Image, ImageCompare
- `bleed`: ScrollRow
- `block`: Button, ButtonToggle
- `closable`: Dialog, Drawer
- `collapsed`: Menubar
- `cols`: Col
- `columns`: DescriptionList, List
- `density`: Accordion, Alert, ButtonToggle, Card, Chip, ChipGroup, DataTable, DescriptionList, List, ListItem, Pagination, Skeleton, TableFilters
- `direction`: Stack, Tabs
- `extended`: Fab
- `fieldColumns`: TableFilters
- `gap`: Carousel, Row, ScrollRow, Stack
- `iconOnly`: ButtonToggle
- `itemWidth`: ScrollRow
- `justify`: Row, Stack
- `layout`: Card, DescriptionList, List, Pagination, ScrollIndex, Stepper
- `mode`: Drawer
- `offset`: Col
- `order`: Col
- `size`: Avatar, AvatarGroup, Button, Chip, ChipGroup, Dialog, FormDialog
- `slidesPerView`: Carousel
- `swipe`: ScrollRow
- `thumbnailsPosition`: Carousel
- `titleHidden`: Dialog
- `wrap`: ChipGroup

<!-- /gerado -->

`variant`, `color`, `disabled` e
`loading` não: objeto neles avisa em dev e fica no padrão. Só-ícone por
breakpoint (`size={{ mobile: "icon" }}`) exige `aria-label`, e ele contém o
texto do rótulo visível (rótulo "Imprimir", `aria-label="Imprimir pedido"`):
quem fala o que vê acha o botão (WCAG 2.5.3). No `iconOnly` do ButtonToggle, o
nome já é o `label` do item.

**Esconder.** Toda peça do kit aceita `hide`, resolvido por CSS:
`hide` (sempre), `hide={semPermissao}`, `hide="md"` (do `md` para cima, o
mesmo que `{ md: true }`), `hide="mobile"` (só no celular) ou um objeto
(`{ base: true, lg: false }`). Ficam de fora as peças em portal (Dialog,
FormDialog, Confirmation, CommandPalette, Popover, Tooltip, Toast), e a
Drawer temporária aberta nunca se esconde. Num elemento nativo, use
`hideClass`:

```tsx
<span className={hideClass("mobile")}>Exportar pedidos</span>
```

`hide` é visual: o campo escondido segue no formulário, valida no envio, e o
foco de erro iria a um elemento com `display: none`. Para tirar um campo do
formulário, não o renderize.

**Padrões por breakpoint.** O `KitDefaults` aceita o mesmo formato nas mesmas
props: `{ Button: { block: { mobile: true } }, Stack: { gap: { base: "sm", md: "lg" } }, global: { density: { base: "compact", lg: "default" } } }`.
A precedência é uma só: o valor da instância vence o padrão inteiro; só
`{ mobile: v }` compõe com o padrão em vigor (vale `v` no celular e, acima, o
padrão do `KitDefaults` ou da peça).

**Tela ou contêiner.** Fora de qualquer escopo, os breakpoints são os da tela
(`md:`). Dentro dos painéis do `SplitLayout` e da `Drawer`, são os do
contêiner (`@kit-md:`): um `Stack` com `direction={{ md: "horizontal" }}`
numa drawer de 320 px fica em pilha. `Card` e `Dialog` viram contêiner só com
`breakpointsOf="container"`; sem a prop, o `Card` segue o escopo de fora e o
`Dialog`, a tela. `breakpointsOf="screen"` volta à tela em qualquer um. O
conteúdo em portal (popover, menu, tooltip, select) segue sempre a tela. As
colunas da `List` e o `fieldColumns` da `TableFilters` seguem a largura da
própria grade; o `mobile` delas segue a tela, como em toda peça. Com
`{ mobile: v }`, os degraus da grade ficam presos à tela a partir do celular
(`max-md:grid-cols-1 md:@kit-sm:grid-cols-2`); para trocar as colunas por
`className`, use a mesma variante.

O contêiner é CSS de verdade: os painéis do `SplitLayout` e a `Drawer` (e o
`Card` e o `Dialog` com `breakpointsOf="container"`) ganham `@container`
(`container-type: inline-size`). Ali dentro, a variante `@md:` do app passa a
consultar o painel, não um contêiner de fora; e, nos motores que aplicam a
contenção, um `position: fixed` interno ancora no painel e nasce um contexto
de empilhamento. Se isso atrapalhar, `breakpointsOf="screen"` tira o
contêiner.

**No servidor** vale a `base`: as props resolvidas por CSS não piscam; as que
mudam a árvore por JS (`Tabs.direction`, `layout` do `Stepper`, da `List` e
da `Pagination`, `Drawer.mode`, só-ícone do `Button` e do `ButtonToggle`)
trocam na hidratação.

**Peça própria.** `useResponsiveClasses(valor, tabelas)` dá as classes do
breakpoint em vigor, já no escopo da tela ou do contêiner; `responsiveClasses`
é a versão pura, com `{ scope, mobileBreakpoint }` nas opções. As tabelas
trazem as classes escritas por inteiro, para o Tailwind vê-las:

```tsx
const directionTables = {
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

const classes = useResponsiveClasses(direction, directionTables, "column");
```

O `hideClass` segue a tela e o `mobile` no `md` (o `mobile` segue a tela em
qualquer escopo); dentro de um escopo de contêiner ou com outro breakpoint de
celular, passe
`{ scope: useResponsiveScope(), mobileBreakpoint }`. `ResponsiveScopeProvider` (`scope`,
`container`) cria o escopo numa peça própria que é contêiner.

## Helpers

`@geminexus/reactify/helpers` (e a raiz) traz:

- `cn`: classes, ciente da escala do kit (nunca use o pacote `cn`);
- `rules`, `applyMask`, `unmask`, `maskPresets`, `createKitErrorMap`.
  `rules` são regras Zod prontas, uma por preset de máscara: `rules.cpf`,
  `rules.cnpj` (aceita o alfanumérico), `rules.phone` (10 ou 11 dígitos, com
  DDD) e `rules.cep`. Cada uma é uma função que devolve um `z.ZodString` (ou o opcional dele):
  `rules.cpf()`, `rules.cpf({ message: "CPF inválido" })` ou
  `rules.cpf({ required: false })` (já vem `.optional()`; aceita `""` e
  `undefined`). Aceita o valor cru ou o mascarado completo. `maskPresets` é
  `["cpf", "cnpj", "phone", "cep"]`, os mesmos nomes do `mask` do campo;
- formatadores: `formatNumber`, `formatDate`, `formatBytes`, `formatCount`,
  `formatMoney`, `compareText`; `useFormat` (já ligado ao `locale` e à
  `currency` do provider). `formatPlural(contagem, formas, locale)` (e
  `useFormat().formatPlural`) escolhe a forma de `PluralForms` (`one`,
  `other`, `#` vira a contagem); em português o `Intl` põe o 0 em `one`
  ("0 pedido"), então passe a chave `0` quando pode ser zero. `toLocalDate(valor)` aceita `Date`, timestamp ou
  texto ISO 8601: `yyyy-MM-dd` vira a meia-noite local (não UTC), e outro
  texto dá `undefined`;
- espera da digitação: `useDebouncedValue(valor, delay?)` e
  `useDebouncedCallback(fn, delay?)` (com `cancel` e `flush`); sem `delay`,
  vale `Timing.debounce` do `KitDefaults`;
- `useAnnounce()`: devolve `announce(texto, politeness?)`, que fala ao leitor
  de tela pela região viva única que o `KitProvider` monta;
- `useCopy({ timeout?, announce?, onError? })`: devolve `copy(texto)` (resolve
  `true` ou `false`) e `copied`, que fica `true` pelo `Timing.success` (2000
  ms) e anuncia `messages.copied`; com `Button success={copied}`, passe
  `announce: false` (o botão já anuncia);
- vibração: `useHaptic()` devolve `vibrate(padrão?)`, ligado ao
  `KitDefaults.Haptics` (`patterns` acrescenta ou troca nomes; `enabled:
false` desliga); `haptic(padrão?, { patterns?, enabled? })` é a função
  pura. O padrão é um nome (`tap`, o padrão, `double`, `triple`, `long`) ou a
  série crua da Vibration API (`20`, `[30, 40, 30]`). Chame no tratador de um
  gesto; no Android vai ao `navigator.vibrate`, no iOS 18+ vira toques do
  sistema (um por trecho de vibração), no desktop não faz nada; nunca lança.
  Para botão, use `Button feedback={{ haptic, animation: "pop", on }}`
  (`on: "activate"`, padrão na alternância, dispara só ao marcar; a raiz
  ganha `data-feedback` `odd`/`even` a cada disparo, e `slots.feedbackEffect`
  é a camada de efeito que remonta a cada disparo);
- `slotProps` e `mergeSlotProps(...camadas)` (de `lib/customization`): as
  props de cada subpeça; as camadas se somam (`className`, `on…` e `ref`
  compõem, o resto vence a mais forte);
- dinheiro e data digitados: `formatMoneyInput`, `parseMoney`,
  `dateInputFormat`, `formatDateInput`, `parseDateInput`;
- `dateRangePreset(id, hoje)`: as duas pontas de um período de calendário
  (`today`, `yesterday`, `last7Days`, `last30Days`, `thisMonth`, `lastMonth`,
  `thisYear`; a lista é `dateRangePresetIds`), à meia-noite local e
  incluídas. O hoje é argumento: a mesma conta dos atalhos do `DateField`
  serve no servidor e no filtro montado pelo app;
- `faqStructuredData([{ question, answer }])`: o objeto `FAQPage` do
  schema.org, só com texto puro (o `Faq` o escreve com `structuredData`); e
  `jsonLdScriptText(dado)`: o texto de um `<script type="application/ld+json">`,
  com `<`, `>` e `&` escapados, para um texto do app não fechar a tag;
- breakpoints de tela e de contêiner: `useDisplay`, `useBreakpoint`,
  `useContainerDisplay`, `useElementSize`, `useResponsiveValue`,
  `resolveResponsive`, `normalizeResponsive`, `useMediaQuery`,
  `breakpointQuery` e `kitBreakpoints` (ver "Breakpoints", abaixo);
- classes por breakpoint e escopo: `responsiveClasses`,
  `useResponsiveClasses`, `hideClass`, `ResponsiveScopeProvider` e
  `useResponsiveScope` (ver "Valor por breakpoint");
- `findActiveNavId(nav, path)`: o `id` do item da config cujo `href` casa o
  caminho (o mesmo cálculo da navegação), para peça própria que precisa saber
  a página aberta; `matchActivePath(candidatos, path)` faz o mesmo sobre uma
  lista de `{ id, href, exact?, disabled? }` (`PathCandidate`), e
  `isExternalHref(href)` diz se o destino sai do app (para o `linkRenderer`
  escolher entre o roteador e o `<a>`);
- `createLinkRenderer(Link, { router?, parseSearch?, linkProps? })`: o
  `linkRenderer` do `KitProvider` a partir do `Link` do router (ver
  "`KitProvider`"); `splitHref(href)` parte um destino interno em
  `{ path, search, hash }`;
- `useHideClass(hide, rótulo?)`: a classe do `hide` no escopo em vigor, para a
  peça própria esconder como as do kit;
- `useElementMeasure(alvo, medir, inicial)`: uma medida do elemento refeita a
  cada mudança de tamanho, num observer só;
- `useControllableState({ value, defaultValue, onChange, name })`: estado
  que aceita os dois modos (controlado por `value`, ou não controlado por
  `defaultValue`), para a peça própria que segue o mesmo contrato do kit;
- `useDraft(valorSalvo, { isEqual? })`: rascunho de um valor salvo para
  editar fora do `FormBuilder` com a `SaveBar`. Devolve `draft`, `setDraft`,
  `dirty`, `reset()` (volta à base) e `commit(enviado)` (a base passa a ser o
  que foi enviado: passe o `draft` do clique, e a edição feita durante o
  envio segue pendente; o que o servidor devolve entra pelo valor salvo, no
  refetch). O valor salvo novo vira a base e o rascunho o segue só sem
  alteração pendente; a igualdade padrão é profunda, com `Date` pelo instante
  (um refetch com o mesmo conteúdo não conta como alteração). `Set`, `Map` ou
  instância de classe criados no render entram em laço: passe um valor
  estável (`useMemo`, o dado da query) ou um `isEqual` próprio.

  ```tsx
  const { draft, setDraft, dirty, reset, commit } = useDraft(preferences);
  <SaveBar
    dirty={dirty}
    onDiscard={reset}
    onSave={async () => {
      await save(draft);
      commit(draft); // a base é o que foi enviado
    }}
  />;
  ```

- `useUnsavedChanges(dirty, { warnOnUnload?, confirm? })`: protege alterações
  não salvas. Enquanto `dirty` vale, o navegador pergunta antes de fechar ou
  recarregar a aba, e `confirmLeave()` abre a confirmação do kit antes de uma
  saída dentro do app (sem alteração, resolve `true` na hora). O kit não
  conhece o roteador: chame o `confirmLeave` no bloqueador dele e no botão de
  voltar. A `SaveBar` já liga o aviso do navegador sozinha.
- `useSingleValue(valor, setValor)`: a seleção única em valor simples para
  os grupos que marcam em lista (`ButtonToggle`, `ChipGroup`). Devolve o
  `value` e o `onValueChange` prontos para espalhar na peça; o app guarda um
  valor só, com o tipo do próprio estado, e desmarcar entrega `undefined`.

  ```tsx
  const [view, setView] = useState<"lista" | "cartoes">("lista");
  const selection = useSingleValue(view, (next) => next && setView(next));
  <ButtonToggle label="Visualização" items={views} mandatory {...selection} />;
  ```

- `parseColor(texto)`, `formatColor(cor, formato, { alpha })` e
  `colorContrast(a, b)`: leem uma cor em hex, `rgb()` ou `hsl()`, a escrevem
  numa das três notações e medem o contraste WCAG entre duas (4,5 é o AA do
  texto). São as funções do `ColorField`, sem DOM.

- `errorStatus(error)` e `errorDetail(error)`: o status HTTP e o detalhe do
  servidor lidos por estrutura de um erro (`status`, `problem.status`,
  `problem.detail`, `detail`; nunca a `message` crua), para o app tratar o
  erro como o `QueryState`;
- motor de dados, o mesmo do modo cliente da `DataTable`:
  `useCollection(itens, { fields?, state?, defaultState?, onStateChange?, manual?, total? })`
  devolve a página (`items`), `filtered`, `total`, `page`, `pageCount`, o
  `state` (`CollectionState`) e os setters (`setPage`, `setPageSize`,
  `setSort`, `setFilters`, `setSearch`; os quatro últimos voltam à página
  1). Sem `fields`, lê as propriedades do item (`useCollection(produtos)`
  basta). Por campo (`DataField`, a coluna da `DataTable` cabe): `accessor`,
  `type`, `statuses`, `sort`, `filter`, `searchable`, `sortable`; por
  chamada: `filterBy`, `sortBy` e `search: { keys, match }`. Data filtra pelo
  dia local (intervalo `{ from, to }` inclusivo); texto, por trecho sem caixa
  nem acento. Filtro ou ordem por uma chave que não é campo lê `item[chave]`
  (na `DataTable`, ao contrário, a chave sem coluna é ignorada).
  `manual: true` só guarda o estado (página do servidor, com `total`), sem
  corrigir a página. Declare `fields` e as opções fora do render. O tamanho padrão vem do
  `KitDefaults` (`Collection: { pageSize }`, padrão 10; `Timing: { debounce }`,
  padrão 300 ms, para os hooks de espera). Sem React, as
  funções puras `filterItems`, `searchItems`, `sortItems`, `paginateItems` e
  `queryItems` recebem o `locale`;

  ```tsx
  // Fora do render: o mesmo objeto a cada render.
  const catalogOptions = {
    sortBy: { bestSellers: (a: Product, b: Product) => b.sold - a.sold },
    search: { keys: ["name", "category"] },
    defaultState: { pageSize: 6, sort: { id: "bestSellers", desc: false } },
  } as const;

  const products = useCollection(catalog, catalogOptions);
  <TextField
    label="Buscar produto"
    value={products.state.search ?? ""}
    onChange={(text) => products.setSearch(text ?? "")}
  />;
  <List layout="grid" label="Produtos" items={products.items} render={toListItem} />;
  <Pagination
    page={products.page}
    pageCount={products.pageCount}
    onPageChange={products.setPage}
  />;
  ```

- `listItemPresence`;
- `useInView(alvo, { rootMargin, threshold, once, enabled, onChange })`: se o elemento está na área visível do rolador da casca (o `main`, ou a tela fora dela). Renderiza só quando vira, e alvos com as mesmas opções dividem um observer. É a base da rolagem infinita da `List`;
- `useShellGeometry()`: `scroller` (o `main` que rola, ou `null` quando é o documento), `scrollMode`, `insets` (o que a app bar, a `BottomNav` e a área segura cobrem, em px), `inShell` e `scrollToTop()` (suave, instantâneo com movimento reduzido). Os mesmos números estão no CSS como `--shell-top`, `--shell-bottom`, `--shell-left` e `--shell-right`.

O resto do pacote que não está nos subcaminhos acima é interno.

### Breakpoints

Prefira o CSS: `md:` (tela) e `@kit-md:` (contêiner, dentro de um
`@container`) não saltam na primeira pintura. Use o JS quando o que muda é a
árvore ou um valor (quantas colunas, qual modo). Peça que vive dentro de
colunas (cartão, painel, lateral) mede o contêiner, não a tela.

- `useDisplay()`: a tela inteira, com `mobile`, `name`, `smAndUp`…`xlAndUp`
  e `smAndDown`, `mdAndDown`, `lgAndDown`. Renderiza só quando um breakpoint vira.
- `useBreakpoint("md")`: um breakpoint só (tela no `md` ou acima); renderiza
  menos que o `useDisplay`.
- `useContainerDisplay(elemento)`: os mesmos nomes para a largura de um
  elemento (a content box, como o `@kit-md:`), com `measured`.
- `useElementSize(elemento)`: a largura e a altura em px. Renderiza a cada
  mudança de tamanho: use-o só quando precisa do número.
- `useResponsiveValue({ base: 1, md: 3 }, { container?, server?, fallback?, label? })`:
  o valor do breakpoint em vigor, da tela ou, com `container`, do elemento.
  Dentro de um escopo de contêiner (ver "Valor por breakpoint"), mede o
  contêiner sozinho.
- `resolveResponsive(valor, nome, opções?)` e `normalizeResponsive`: o mesmo
  cálculo, puro (`ResponsiveOptions`: `mobileBreakpoint`, `fallback`, `label`).

Nada disso abre `matchMedia` de `min-width` nem `ResizeObserver` próprio: o
kit tem uma consulta por breakpoint e um observer só, divididos entre as peças.

Para trocar os breakpoints, redefina as duas escalas juntas no CSS do app, depois
do `theme.css`, com `@theme static`:

```css
@theme static {
  --breakpoint-md: 50rem;
  --container-kit-md: 50rem;
}
```

Sem o `static`, o Tailwind tira a variável do `:root`: as classes `md:` e
`@kit-md:` mudam, mas o JS do kit não vê o valor novo e fica no padrão. O JS
lê os breakpoints do `:root` uma vez, na primeira medida; trocar a variável com o
app rodando só vale ao recarregar. Um app que monta o tema peça por peça, sem
o `theme.css`, importa também `@geminexus/reactify/foundations/breakpoints.css`.
A troca de tabela para cartão da `DataTable` (`cardBelow`, a variante
`table-card:`) lê o mesmo `--container-kit-<bp>`, no CSS e no JS.

No servidor, sem `matchMedia`, os hooks de medida seguem o desktop: o
`useDisplay` dá `name: "xl"` e `mobile: false`, e o `useBreakpoint` dá o
`server` (padrão `true`). Já o `useResponsiveValue` e as props por breakpoint
das peças valem a `base` (a opção `server` troca), o mesmo do CSS
mobile-first; a peça troca na hidratação. Antes da
primeira medida, o `useContainerDisplay` dá `name: "xl"` com
`measured: false`, e o `useElementSize`, `undefined`. No jsdom sem dublê de
`matchMedia` vale o mesmo, e sem `ResizeObserver` o elemento nunca é medido.
O dublê de `matchMedia` do teste precisa de `matches` vivo (um getter) que
dispara `change` e responde a `(min-width: …)` como o navegador.

## Tons, formas e padrões

- Tons (`color`): `info` é rosa e `progress` é índigo (andamento); `danger` é o
  estado de erro e `destructive`, a ação que apaga.
- A forma tem nome próprio, `variant` é só estilo: `Progress` usa `type`
  (`linear`, `circular`); `Pagination`, `Stepper` e `List` usam `layout`; a
  `Page` usa `headerVariant` (`plain`, `surface`; o `header` antigo segue
  aceito, mas está obsoleto).
- `KitDefaults.global.variant` vale por peça: o primeiro nível que traz a
  `global` decide, e o valor que a peça não suporta (como `text` no `Card`) faz a peça usar o padrão dela, com um aviso em
  desenvolvimento. A chave do componente vence a `global` no mesmo nível.
- `KitDefaults.Button.size` (`sm`, `md`, `lg`, ou um objeto por breakpoint;
  não inclui `icon`) vale para todo botão de texto sem `size`, inclusive os
  de dentro de peças do kit (rodapé do diálogo, `SaveBar`, filtros); a
  instância com `size` vence.
- `KitDefaults.Card.defaults` são padrões só para o conteúdo do cartão
  (um `KitDefaults` em volta dos filhos); o que vem da instância vence.

## `useAppShell()`

`@geminexus/reactify/components/shell/app-shell/app-shell-context` exporta
`useAppShell()`: o estado que o `AppShell` compartilha com o que está dentro
dele, ou `null` fora de um `AppShell`. Devolve:

- `nav` e `activeId`: a config da navegação que o `AppShell` recebeu e o item
  ativo já resolvido (o `activeId` dele ou, sem ele, o item cujo `href` casa
  o `currentPath`); `Drawer` e `BottomNav` sem `nav` própria leem daqui;
- `mainRef`: sempre o `<main>` da casca (`null` antes de montar), para medir;
  com `scroll: "document"`, role pela janela (`window.scrollTo`,
  `IntersectionObserver` com `root: null`);
- `scroll`: `"main"` ou `"document"`, quem rola agora (o mesmo valor do
  `data-scroll` da raiz);
- `isMobile` (abaixo do `mobileBreakpoint`; a prop `mobileBreakpoint` do
  `AppShell` vale só para a casca, e o padrão é o `display.mobileBreakpoint`
  do `KitProvider`), `hasStart`, `variant` (`flat`
  ou `inset`, já resolvido: `inset` vira `flat` no celular);
- `open` e `setOpen`: a drawer `start` temporária (no celular, onde toda
  `start` vira temporária, e no desktop, com `mode="temporary"`);
- `railPinned` e `setRailPinned`: no desktop, o rail `start` fixo expandido
  (só o rail lê);
- `startHidden` e `setStartHidden`: no desktop, a permanente `start`
  escondida (só a permanente lê);
- `startMode`: o modo da `Drawer` `start` no desktop, que ela registra, e que
  diz qual dos três estados vale agora. Cada modo só lê o próprio estado: a
  troca de breakpoint (`mode={{ base: "rail", xl: "permanent" }}`) não leva o rail
  fixo para a permanente escondida, nem o contrário;
- `navItemProps`: o `itemProps` da nav que o `AppShell` recebeu (estável; `undefined`
  sem a prop), que `Drawer` e `BottomNav` aplicam aos itens;
- `hasEnd` (o shell tem região `end`), `endOpen` e `setEndOpen`: no celular a
  `Drawer` `location="end"` vira temporária e abre por `setEndOpen(true)`; no
  desktop a permanente e o rail ficam no grid e só a de `mode="temporary"`
  lê `endOpen`. Trocar de lado do breakpoint fecha a `end`. O botão que a abre é
  do app: passe-o em `endButton` na `AppBar` e chame
  `useAppShell()?.setEndOpen(true)` no clique.

Use para uma peça própria que muda com a casca: um botão que abre a
navegação (confira `isMobile` e `startMode` e alterne `open`, `railPinned`
ou `startHidden`, como o botão de menu da `AppBar`) ou um bloco que some no
celular. A `AppBar` e a `Drawer` já o usam: com `menuButton="always"` na
`AppBar`, o botão de menu aparece em qualquer largura (fora de um `AppShell`
com drawer `start`, ele avisa no console em desenvolvimento). O
`onOpenChange` da `Drawer` avisa também o que o shell abre e fecha. Trate o
`null`: fora do `AppShell` não há estado.

### Rolagem e variáveis CSS do `AppShell`

Ao trocar de página, a chave é o `scrollKey` (padrão: o `currentPath` sem
`?query` nem `#hash`, então paginar ou filtrar não rola). Passe um `scrollKey`
próprio para rolar por query; `null` desliga. Com `restoreScroll` (padrão
`true`), voltar e avançar no histórico restauram a posição do `main` guardada
por `scrollKey`, e a navegação nova vai ao topo; a troca é instantânea. As
posições vivem enquanto o `AppShell` vive: remontá-lo por página as perde.
Com o documento rolando no celular, voltar e avançar ficam com o navegador, e
só a navegação nova vai ao topo. `restoreScroll={false}` volta ao antigo (toda
troca de `scrollKey` vai ao topo).
A raiz expõe quem rola no `data-scroll` (`main` ou `document`, o `appShellStates`).

A casca também publica a geometria no `:root`: `--shell-top`, `--shell-bottom`,
`--shell-left` e `--shell-right` (o que ela cobre, em px, já com a área segura),
para CSS `fixed` ou em portal não cobrir a barra, e define o `scroll-padding`
do `:root` para âncoras. Para a área segura, o app declara `viewport-fit=cover`
no `viewport`. Em JS, `useShellGeometry()` dá os mesmos números.

Por padrão (`scroll="main"`) a raiz fica na altura da tela e só o `main` rola.
Com `scroll="document"`, abaixo do `mobileBreakpoint` quem rola é o
documento (a barra de endereço do navegador recolhe): a raiz cresce com o
conteúdo e a região `appBar` fica `sticky` no topo. No desktop nada muda. A
raiz e o `main` expõem, para peças próprias com `sticky`:

| Variável                          | Modo `main`                                                   | Modo `document` (celular)                                                                             |
| --------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `--shell-bottom-inset`            | folga da `mobileNav` (`0px` sem ela), reservada no pé da raiz | igual                                                                                                 |
| `--shell-sticky-top`              | `0px`                                                         | altura da app bar presa                                                                               |
| `--shell-sticky-bottom`           | `0px`                                                         | folga da `mobileNav`                                                                                  |
| `--shell-main-height` (no `main`) | altura visível do `main` (`clientHeight`, em px)              | tela menos a app bar e a folga: `calc(100dvh - var(--shell-sticky-top) - var(--shell-sticky-bottom))` |

Some `--shell-sticky-top` ao `top` e `--shell-sticky-bottom` ao `bottom` do
seu `sticky` (com fallback `0px` fora do shell); a `Page` com
`stickyHeader`, a `SaveBar`, o rodapé da `DataTable` e o `SplitLayout` já
fazem isso.
