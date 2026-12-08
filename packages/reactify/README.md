# @geminexus/reactify

Kit de UI genérico para React 19: componentes, tema e vitrine, prontos para
qualquer app. Só depende de pacotes npm, nunca de rota, API ou domínio de quem
o usa. Os componentes são feitos sobre o Base UI, com Tailwind 4 e tokens de
tema.

## Instalação

```sh
pnpm add @geminexus/reactify react react-dom tailwindcss zod react-hook-form
pnpm add @fontsource-variable/inter @fontsource-variable/jetbrains-mono
```

Peers obrigatórios: `react` e `react-dom` ^19.2.7, `tailwindcss` ^4, `zod` ^4
e `react-hook-form` ^7.92 (a versão testada). O Zod é peer porque o schema do app entra no
`FormBuilder`: duas cópias do Zod quebram `instanceof` e o mapa de erros. O
react-hook-form é peer porque o `component` de um campo e o app usam o
`useFormContext` dele sobre o formulário do kit: duas cópias não se enxergam.
`storybook`, `@storybook/react-vite` e
`@storybook/addon-docs` (^11) são peers opcionais, só para quem usa
`@geminexus/reactify/storybook/*` no próprio Storybook.

O pacote é ESM e traz tipos para `moduleResolution` `bundler` e `nodenext`.

## Estilo

O pacote não publica CSS pré-compilado de utilitários: o Tailwind do app gera
as classes lendo o `dist`. No CSS de entrada do app, duas linhas do kit:

```css
@import "tailwindcss";
@import "@geminexus/reactify/styles/theme.css";
@import "@fontsource-variable/inter";
@import "@fontsource-variable/jetbrains-mono";
```

- `styles/theme.css` já aponta o `@source` para o `dist` do kit (sem caminho
  de `node_modules` no seu CSS), e traz as variantes `data-*` e as animações de
  que os primitivos dependem, os tokens (cor, tipografia, raio, sombra,
  movimento) e os utilitários de movimento.
- O tema padrão é azul (`#087cf0`) com acento teal, sobre neutros frios, em
  Inter. A marca é uma variável: `:root { --brand: <cor>; }` no seu CSS. O kit deriva
  dela a primária, o contorno e o anel de foco, nos dois temas. O acento
  teal (`--brand-accent`) é só para marca pequena decorativa e se troca do
  mesmo jeito.
- Sem tema gravado, a página pinta no claro até o React montar: para sair no
  tema certo, ponha o `<KitScript />` (de `@geminexus/reactify`; o `themeScript()` segue
  valendo só para o tema) no `<head>`.
- As fontes (Inter e JetBrains Mono, pelos pacotes
  `@fontsource-variable/*`) ficam fora do tema: sem os dois `@import` delas, o
  texto usa a fonte do sistema.
- O tema vai como classe no `<html>` (`.dark` ou `.light`; sem classe, claro),
  aplicada pelo `KitProvider` (`theme`, `useTheme` e `ThemeScope`, em
  `@geminexus/reactify/lib/theme`).

## Setup mínimo

Configuração, script e provider, em três trechos (o guia completo, com `locale`,
`messages`, `currentPath`, `display`, a escala, as preferências da pessoa e a
CSP, está em `AGENTS.md`):

```tsx
// kit.ts: a mesma config vai ao script e ao provider
import { createKit } from "@geminexus/reactify";

export const kit = createKit({ brand: "#e11d48", radius: "md" });
```

```tsx
// no <head>: aplica tema, tamanho e marca antes da primeira pintura
import { KitScript } from "@geminexus/reactify";

<KitScript config={kit} />;
```

```tsx
import { KitProvider } from "@geminexus/reactify";

<KitProvider kit={kit} linkRenderer={linkRenderer} currentPath={pathname}>
  {app}
</KitProvider>;
```

Sem `createKit`, a marca também se escreve em CSS (`:root { --brand: #087cf0; }`).
Abaixo do breakpoint do celular a UI fica cerca de 6,7% maior; `scale: 1`
mantém o tamanho anterior.

No Next.js, para o import pela raiz não carregar o pacote inteiro no dev:
`experimental: { optimizePackageImports: ["@geminexus/reactify"] }`.

## Uso

Importe pela raiz; os subcaminhos importam o mesmo módulo e valem como
alternativa.

```tsx
import { Button, cn } from "@geminexus/reactify";
// ou: "@geminexus/reactify/components/actions/button/button"
```

A raiz traz os componentes, os helpers, os módulos de setup de `lib` e os
tipos do vocabulário; ficam fora os primitivos (`./primitives`), `storybook/*`
e o CSS. Subcaminhos públicos (o `exports` do `package.json`, sempre sobre o
`dist`):

- `./components/<seção>/<nome>/<arquivo>`: a API do kit, agrupada em ações,
  conteúdo, dados, feedback, formulário, navegação, overlay e casca (shell);
- `./primitives` (todas) e `./primitives/<nome>`: peças básicas sobre o Base UI (e `cmdk`, `sonner`,
  `react-day-picker`), de que os componentes são feitos; a saída para quem não
  quer o componente pronto. O vocabulário de props vale para os componentes, não
  para os primitivos, que têm as variantes deles;
- `./helpers`: os utilitários públicos;
- `./lib/kit-provider`, `kit-defaults`, `theme`, `messages`, `messages/en-US`,
  `icons`, `customization`, `data-state` e `highlighter`: o setup;
- `./foundations/<x>` e `./foundations/<x>.css`: tokens, contraste, movimento e
  vocabulário;
- `./styles/theme.css`: o tema;
- `./storybook/<x>`: blocos da vitrine, para o Storybook do consumidor.

O guia curto, com a tabela "qual componente usar para quê", está em
`AGENTS.md` (neste pacote).

## `KitProvider`: a fronteira com o app

O `<KitProvider>` (`lib/kit-provider`) vai uma vez só, na raiz do app, e já
monta o `Toaster` dos `toast.*`: não ponha um `<Toaster />` seu dentro dele.

```tsx
<KitProvider
  linkRenderer={linkRenderer} // função estável (useCallback ou fora do componente)
  toaster={{ position: "top-right" }}
>
  {app}
</KitProvider>
```

O `KitProvider` monta o host do `confirm()` (sem provider, `confirm()` rejeita
explícito) e o do `Toaster` (config em `toaster`; `false` não monta, e aí o app
monta o dele) e recebe:

- `messages`: troca qualquer texto embutido, num objeto parcial ou num mapa
  por locale (`{ "es-ES": { … } }`); o que não vier sai do catálogo embutido
  do `locale` (o en-US para `en-*`) ou, se não há catálogo, do pt-BR;
- `locale`: o locale de toda a formatação (números, moeda, datas, tamanhos,
  ordenação de texto, mensagens de validação e campos de data); padrão
  `"pt-BR"`. O calendário conhece pt-BR, pt-PT, en-US, en e es. Com
  `locale="en-US"` (ou `en-*`), os textos do kit saem em inglês
  (`enUSMessages`, de `lib/messages/en-US`);
- `dateLocale`: locale do calendário, para uma língua que o kit não traz;
- `currentPath`: o caminho da página aberta (do router); a navegação e as
  abas por `href` marcam o item ativo sozinhas, pelo `href` mais longo que
  casa (`exact` no item exige o caminho inteiro);
- `display.mobileBreakpoint`: o breakpoint do celular do app (padrão `md`), lido
  pelo `Dialog`, pelo `Sidebar` e pelo `AppShell`; `useDisplay()` o expõe;
- `currency`: código ISO 4217 da moeda dos números e do campo de moeda; padrão
  `"BRL"`;
- `linkRenderer`: o único tipo de link do kit,
  `(href, children, props) => ReactElement`. Espalhe `props` (classe,
  `aria-current`, `aria-label`…) no `Link` do router e devolva um elemento só;
- `defaults`: padrões por componente (`KitDefaults`): `global` (`variant`,
  `density`, `rounded`) e uma chave por componente, com as props de
  vocabulário, as configuráveis, `className`, `classNames` e `slots`. Para uma
  subárvore, use `<KitDefaults value={…}>`, que aninha. Vence a instância, depois
  o `KitDefaults` mais interno, os externos, o provider e o padrão do
  componente; `className` e `classNames` somam;
- `icons`: troca os ícones que o kit desenha por papel (`close`, `check`,
  `loading`, `prev`…); o padrão é lucide. Passe o ícone sem tamanho (o kit
  dimensiona o `<svg>` por CSS). O objeto pode ser inline: o kit o compara por
  valor; só função dentro dele precisa ser estável.

Sem provider o kit funciona, com textos em pt-BR e `<a href>` comum.

## Dados: `DataStateInput`

O `QueryState` recebe a busca como `DataStateInput` (`lib/data-state`): só o
`status` é obrigatório; `data`, `error`, `isFetching` e `refetch` são
opcionais (sem `refetch`, o erro não oferece "Tentar de novo"). O resultado do
TanStack Query serve direto, sem adaptador:

```tsx
<QueryState query={ordersQuery}>{(orders) => <OrderList orders={orders} />}</QueryState>
```

Sem `isEmpty`, lista vazia (ou `null` e `undefined`) mostra o vazio; sem
`empty`, o vazio padrão do idioma. Para outra biblioteca, mapeie os campos:

```tsx
<QueryState
  query={{
    status: swr.isLoading ? "pending" : swr.error ? "error" : "success",
    data: swr.data,
    error: swr.error,
    isFetching: swr.isValidating,
    refetch: swr.mutate,
  }}
>
  {(orders) => <OrderList orders={orders} />}
</QueryState>
```

A `DataTable` e a `List` aceitam o mesmo `query` (ou só `loading`) e falam a
mesma língua: `items` e `onItemClick` (a `DataTable` também `getItemId`). A
`DataTable` cabe numa linha (`<DataTable items={orders} columns={columns} />`):
no modo cliente, o padrão, ela ordena, filtra, busca e pagina em memória, com
o estado guardado nela ou no app (`state` + `onStateChange`). Para uma
lista ou grade própria, o `useCollection` de `helpers` é o mesmo motor. O
guia `AGENTS.md` (seção "Dados") traz a busca, os filtros, a seleção, os
totais e o modo servidor.

## Formulário

`FormBuilder` e `FormDialog` validam com o schema Zod do app. Dois casos
seguram o envio além das regras do schema: o campo de data põe um `Date`
inválido no valor enquanto o texto não é uma data aceita (quem barra é o
`z.date()` do schema; sem ele na chave, a data inválida passa), e o campo de
arquivo tem erro enquanto um arquivo está enviando ou falhou.

### Campos sem o FormBuilder

`TextField`, `NumberField`, `SelectField` e os demais campos também servem
soltos. Controlado é ter a prop `value`; sem ela, o campo parte do
`defaultValue`. O vazio de cada valor:

- texto (`TextField`, `TextareaField`, `SecretField`, `OtpField`): `""` no
  campo solto e `undefined` dentro do `FormBuilder`. Com
  `<TextField {...field} />` e `z.email().optional()`, o campo apagado chega
  como `""` e reprova: aceite o `""` no schema (`z.email().or(z.literal(""))`);
- listas (`multiple` do select e do autocomplete, grupo de checkbox,
  `FileField`): `[]`, também no Limpar;
- checkbox e switch sem opções: `false`;
- os demais (número, moeda, select, radio, autocomplete, data, slider):
  `undefined`, que combina com `.optional()`.

`null` também é aceito como valor vazio na entrada. O `onChange` recebe o
valor, e o `{...field}` do `Controller` do react-hook-form encaixa direto:

```tsx
<TextField label="Nome" defaultValue="Ana" />
<SelectField label="Situação" options={options} value={status} onChange={setStatus} />
<Controller
  name="name"
  control={control}
  render={({ field, fieldState }) => (
    <TextField label="Nome" {...field} error={fieldState.error?.message} />
  )}
/>
```

## Vocabulário e composição

Os componentes falam a mesma língua de props, onde fizer sentido: `variant`
(`flat`, `tonal`, `outlined`, `text`, `plain`; estilo, nunca papel), `color`
(um tom do kit ou cor CSS livre), `density`, `rounded`, `loading`,
`prependIcon`/`appendIcon` e `disabled`/`readonly`. Prop de ícone recebe um
`ReactNode` de qualquer biblioteca.

As peças feitas sobre o Base UI aceitam `render`, que troca o elemento
desenhado sem perder comportamento nem visual: o Button que navega é
`<Button nativeButton={false} render={<Link to="/pedidos" />}>`. Use `render`
para mudar a tag ou pôr uma peça dentro de outra, nunca para mudar o visual.

## Customização em camadas

Da mais ampla à mais local: tema (tokens, `ThemeScope`, `[data-theme]`),
tipografia (`--font-*`), padrões (`defaults` e `KitDefaults`), props do
vocabulário, `className` e `render`, classes por parte (`classNames`),
conteúdo por parte (`slots`), ícones (`icons`) e primitivos. Escolha a camada de
cima para baixo e pare na primeira que resolve.

## Helpers

`@geminexus/reactify/helpers` é o único ponto dos utilitários públicos:

- `cn`: junta classes e conhece a escala por papel do kit (`text-ui`,
  `text-title`…); use-o no lugar do pacote `cn`;
- máscaras e validação: `applyMask`, `unmask`, `maskPresets`, `rules` e
  `createKitErrorMap` (o mapa de erros do Zod);
- formatação: `formatNumber`, `formatCount`, `formatMoney`, `formatDate`,
  `formatBytes`, `compareText` e `useFormat`, que já vem ligado ao `locale` e
  à `currency` do provider (as funções puras recebem o locale como argumento);
  dinheiro e data digitados: `formatMoneyInput`, `parseMoney`,
  `dateInputFormat`, `formatDateInput` e `parseDateInput`;
- breakpoints de tela e de contêiner: `useDisplay` (com `*AndUp` e `*AndDown`),
  `useBreakpoint`, `useContainerDisplay`, `useElementSize`,
  `useResponsiveValue`, `resolveResponsive`, `useMediaQuery`,
  `breakpointQuery` e `kitBreakpoints`. Os breakpoints saem de `--breakpoint-*`
  (tela) e `--container-kit-*` (contêiner, `@kit-md:`); para trocá-los, o app
  redefine as duas escalas no próprio CSS com `@theme static` (sem o
  `static`, o JS do kit não vê o valor novo);
- `findActiveNavId` (o item de navegação da página aberta) e
  `useControllableState` (estado controlado ou não, para peça própria);
- `useDraft(valorSalvo)`: rascunho de um valor salvo, com `dirty`, `reset` e
  `commit`, para editar fora do `FormBuilder` com a `SaveBar`;
- `errorStatus` e `errorDetail`: o status HTTP e o detalhe do servidor lidos
  por estrutura de um erro, como o `QueryState` os lê;
- motor de dados: `useCollection(itens, opções)` (filtro, busca, ordem e
  página com o estado controlado ou não, o mesmo da `DataTable`) e as funções
  puras `filterItems`, `searchItems`, `sortItems`, `paginateItems` e
  `queryItems`; `toLocalDate` lê uma data ISO no dia local;
- `listItemPresence`: animação de entrada e saída de item de lista.

O que não está em `helpers` nem nos subcaminhos acima é interno e pode mudar
sem aviso.

## Documentação

- Site com a documentação, exemplos e a API de cada componente:
  https://geminexus.github.io/Reactify/
- Textos para agentes de IA (o índice do site, em um arquivo):
  https://geminexus.github.io/Reactify/llms.txt

## Licença

MIT. Veja `LICENSE`.
