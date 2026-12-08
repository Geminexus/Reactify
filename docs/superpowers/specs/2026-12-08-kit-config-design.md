# Configuração do kit em tempo de execução — design

Data: 2026-12-08. Estado: proposta para aprovação do dono.

## Intenção e porquê

Quem usa o Reactify configura o comportamento pelo `KitProvider` (locale,
moeda, mensagens, ícones, `defaults`, tema, `display`, `toaster`), mas o
visual (marca, acento, raio, fonte) só se troca escrevendo variável CSS à mão,
sem tipo nem autocomplete. Não há API para trocar o visual com o app rodando,
não há escala da UI e o `themeScript()` é só um texto para `<script>` inline,
que a CSP estrita (`script-src 'self'`) bloqueia. Um app consumidor real
esbarrou nas três coisas e fez contorno: media query própria para aumentar a
UI no celular e um build que grava o `themeScript()` num arquivo.

O dono quer uma **etapa de configuração no formato que o mercado usa**
(objeto tipado criado por uma função e passado ao provider, com hook para ler e
trocar), que funcione no bootstrap **e com o app rodando**, para dev e agente
de IA acharem o caminho sem gambiarra. O dono não é especialista de UI: a
régua é o padrão de mercado.

## Decidido com o dono

1. **Trocas em tempo de execução são o caso comum**, e vêm de duas origens,
   ambas frequentes:
   - **Configuração do app**: o app passa e o kit não grava (marca do tenant
     vinda da API depois do login, raio, fonte, escala base, densidade padrão,
     além do que o provider já aceita).
   - **Preferência da pessoa**: gravada no navegador e aplicada antes da
     primeira pintura (tema, tamanho da interface, densidade). A preferência
     ajusta a configuração do app, sem apagá-la: o tamanho escolhido
     **multiplica** a escala do app.
2. **Abordagem A** (ver "Abordagens"): config tipada que escreve variáveis CSS
   e atributos no `<html>` por JS, sobre o CSS estático que já existe.
3. **Escala maior no celular ligada por padrão.** Abaixo do breakpoint de
   celular, a UI fica ~6,7% maior (texto de 15px vira 16px). O app desliga com
   `scale: 1`. Sai como mudança visual anunciada no changeset.
4. Breakpoints não mudam em tempo de execução (media query não lê variável
   CSS): seguem no CSS, no build, como hoje.
5. **O kit não grava a configuração do app; o app intercepta.** Quem quiser
   guardar (a marca do último tenant, por exemplo) o faz no bootstrap do
   próprio app: lê do armazenamento dele e passa ao `createKit`, e grava ao
   ser avisado da troca (`onConfigChange`, seção 2). O kit só grava as
   preferências da pessoa.

## Objetivos

- Um ponto de entrada tipado, `createKit(config)`, passado ao provider
  (`<KitProvider kit={kit}>`), que junta o visual e o que o provider já
  aceita.
- API de leitura e escrita com o app rodando, para a config do app e para as
  preferências da pessoa.
- Escala da UI por breakpoint, com o padrão maior no celular, e preferência de
  tamanho da pessoa por cima.
- Primeira pintura certa (tema, escala, densidade, marca) sem piscar, também
  sob CSP estrita, com script por `nonce` ou por arquivo do pacote.
- Tudo documentado no guia do consumidor e no site, com exemplo de uma tela de
  preferências.

## Não-objetivos (desta entrega)

- Componente pronto de "tela de preferências" (fica como próximo passo; aqui
  só o exemplo no site).
- Breakpoints configuráveis em tempo de execução.
- Escala por tipo de entrada (toque/`pointer`) em vez de largura: não cabe no
  formato `{ base, sm, md, lg, xl, mobile }`; fica para depois.
- Hash do script para CSP (a nenhuma lib madura o publica; `nonce` e arquivo
  bastam).
- Paletas além de `brand`/`brandAccent` (cinza, semânticas): seguem por CSS.

## Anti-objetivos (fracasso, mesmo que funcione)

- Folha de estilo gerada em tempo de execução que exija `nonce` em todo app.
- Quebrar quem já usa: as props atuais do `KitProvider`, `themeScript()`,
  `useTheme()`, `themeStorageKey`, a chave gravada `kit-theme` e o CSS
  (`:root { --brand }`) continuam valendo.
- Piscar: pintar a escala, o tema ou a marca padrão e trocar depois.
- Dois lugares de configuração competindo sem regra de precedência clara.
- Mover os breakpoints ao escalar a UI.
- A preferência da pessoa sobrescrever a config do app em vez de ajustá-la.

## Estado atual (medido em 2026-12-08)

- `KitProvider` (`lib/kit-provider.tsx`): props `messages`, `linkRenderer`,
  `locale`, `dateLocale`, `currency`, `theme`, `themeStorageKey`, `defaults`,
  `icons`, `currentPath`, `display`, `toaster`. Aninha (herda campo a campo);
  tema só no da raiz.
- Tema (`lib/theme.tsx`): `useThemeState` com a mesma semântica que este
  design generaliza: a prop dá o valor inicial, a escolha gravada
  (`localStorage`, chave `kit-theme`) entra num `useLayoutEffect`, trocar a
  prop troca a escolha sem gravar, `themeStorageKey={null}` não grava.
  `themeScript()` devolve a string do IIFE que põe `.light`/`.dark` no
  `<html>`. O site de docs usa em `apps/docs/app/root.tsx`.
- Tokens (`foundations/tokens.css`): `--brand`/`--brand-accent` em
  `:where(:root)` (especificidade zero, o `:root` do app vence; primária,
  contorno e foco derivam por cor relativa); `--radius-xs…xl` em **px**
  (6/10/12/14/16); `--font-sans`, `--font-mono` (e `--font-display`); papéis
  `--text-*` em rem. `--spacing` é o padrão do Tailwind (0.25rem), não
  redefinido.
- Densidade (`foundations/density.css`): `data-density` num ancestral troca a
  subárvore; o campo já tem 44px abaixo de `md` e 36px a partir dele.
- Breakpoints em rem (`foundations/breakpoints.css`). Em media query, rem é
  relativo à fonte inicial do navegador, não ao `font-size` do `html`
  (CSS Values 4, "font-relative lengths").
- 15 medidas em px fixo em classes arbitrárias dos primitivos (ex.:
  `switch.tsx` `h-[18.4px] w-[32px]`, `dropdown-menu.tsx` `min-w-[96px]`) e
  ~54 ocorrências de px nos CSS de `foundations/`.
- Pacote em `0.1.0`.

## Abordagens consideradas

Pesquisa de mercado (dez/2026) mostrou três famílias:

- **A. Config tipada que escreve variáveis e atributos no elemento raiz, sobre
  CSS estático** (o kit de temas do Radix faz assim com `data-*`; a escala por
  multiplicador em variável é o que três libs maduras usam). Escrever variável
  por `element.style.setProperty` é CSSOM, que a CSP não barra: sem `nonce`
  no navegador. Reaproveita o `KitProvider` e o padrão do `useThemeState`.
  Custo: a primeira pintura com a config do app precisa do script de
  inicialização (que já existe para o tema).
- **B. Folha de estilo gerada em tempo de execução** (`<style>` com as
  variáveis, padrão das libs de CSS-em-JS). Cobre bem SSR, mas sob CSP estrita
  exige `nonce` em todo app — a dor que motivou o pedido — e vai contra o rumo
  do Tailwind v4 (CSS primeiro).
- **C. Só CSS documentado** (padrão de kits Tailwind v4 recentes). Mínimo de
  código, mas não entrega a API programática pedida.

**Escolhida: A**, pelo dono. B cria a dependência de `nonce` que se quer
evitar; C não atende ao pedido.

## Desenho

### 1. `createKit(config)` e `<KitProvider kit>`

`createKit` é uma função de identidade tipada (como um `defineConfig`): valida
em dev e devolve a config. Formato proposto:

```ts
const kit = createKit({
  // visual (novo)
  brand: "#e11d48",                 // qualquer cor CSS
  brandAccent: "#0ea5e9",
  radius: "md",                     // "none" | "sm" | "md" | "lg" | "full"
  font: { sans: "'Geist Variable', sans-serif", mono: "…", display: "…" },
  scale: { mobile: 1.0667 },        // número ou valor por breakpoint; padrão = este
  density: "default",               // KitDensity ou valor por breakpoint
  // preferências da pessoa
  preferences: { storageKey: "kit", defaults: { theme: "system", size: "default" } },
  // o que o provider já aceita
  locale: "pt-BR", currency: "BRL", messages, icons, defaults, display, toaster,
});

<KitProvider kit={kit} linkRenderer={linkRenderer} currentPath={pathname}>
```

- Precedência: a prop solta do `KitProvider` vence a mesma chave em `kit`
  (`<KitProvider kit={kit} locale="en-US">`). Sem `kit`, tudo como hoje.
- `linkRenderer` e `currentPath` ficam como props (são do router e mudam a
  cada rota), não entram no `createKit`.
- Uso inválido (cor que `CSS.supports("color", v)` recusa, escala fora de
  0,5–2, chave de breakpoint desconhecida, `radius` fora das opções) gera
  `console.error` em dev dizendo como corrigir (regra 5); o valor inválido é
  ignorado e vale o padrão.
- `createKit` sai pela raiz e por `./lib/kit-provider` (setup).

### 2. Configuração do app em tempo de execução

Semântica igual à do tema hoje: a prop (`kit` ou a solta) dá o valor; trocar a
prop troca o valor; a API troca o valor sem gravar.

```ts
const { config, updateConfig } = useKitConfig();
updateConfig({ brand: tenant.color, radius: "lg" }); // mescla raso por chave
```

Alcance e precedência (decisão do agente, a conferir): `updateConfig` aceita
**todas** as chaves do `createKit`, não só as visuais (o dono pediu a
interface programática "também em outros aspectos"). O valor trocado por
`updateConfig` vence o `kit` e a prop solta até essa prop mudar; aí vale a
prop de novo (a mesma regra do tema hoje). Assim nada falha em silêncio. Para
não redesenhar a árvore a cada troca de marca, as chaves só visuais não entram
no valor do contexto que as peças leem: vão direto ao `<html>`.

Interceptação (decisão 5): `<KitProvider onConfigChange={(config, changed) =>
…}>` avisa toda troca feita por `updateConfig`, com a config resultante e as
chaves trocadas. O app grava onde quiser e, no bootstrap, lê e passa ao
`createKit`. Receita no guia:

```ts
// bootstrap do app
const saved = readJson(localStorage.getItem("app-kit")); // do app, não do kit
const kit = createKit({ ...base, ...saved });

<KitProvider kit={kit} onConfigChange={(config) => saveVisual(config)}>
```

Numa SPA isso não pisca: o HTML inicial não tem conteúdo, e o provider escreve
as variáveis num `useLayoutEffect`, antes da primeira pintura do React. Em
página com HTML do servidor (SSR ou pré-renderizada), o app passa os mesmos
valores ao script de inicialização (`config`, seção 5).

Como chega ao CSS (proposta):

| Chave         | No `<html>`                                                                 |
| ------------- | --------------------------------------------------------------------------- |
| `brand`       | `--brand` (as derivadas já seguem por CSS)                                  |
| `brandAccent` | `--brand-accent`                                                             |
| `radius`      | `--kit-radius-factor` (multiplica os cinco `--radius-*`) e `data-radius`     |
| `font`        | `--font-sans`, `--font-mono`, `--font-display`                               |
| `scale`       | `--kit-scale-<bp>` por chave dada; o CSS estático escolhe a do breakpoint    |
| `density`     | `data-density` e, por breakpoint, `data-density-<bp>` (só CSS; ver abaixo)   |

- A escrita é por `document.documentElement.style.setProperty` num
  `useLayoutEffect` (antes da pintura, sem `nonce`). Chave removida da config
  remove a variável (volta o padrão do CSS).
- Só o provider da raiz escreve no `<html>` (como o tema). Provider aninhado
  com chave visual: escreve as mesmas variáveis no elemento de um
  `ThemeScope`, se houver; sem ele, avisa em dev e ignora. (Ver "Deixado ao
  construtor".)
- `--brand` escrito no `<html>` por inline style vence o `:root` do app em CSS;
  documentar: quem usa `createKit` para a marca não precisa mais do CSS.

### 3. Preferências da pessoa

```ts
const { preferences, setPreference, resetPreferences } = useKitPreferences();
setPreference("size", "large");     // "small" | "default" | "large" | "x-large"
setPreference("density", "comfortable");
setPreference("theme", "dark");
```

- Degraus de tamanho com nome, multiplicador por cima da escala do app:
  `small` 0,9 · `default` 1 · `large` 1,125 · `x-large` 1,25 (valores ajustáveis
  pelo construtor na crítica visual).
- `useTheme()` continua igual e passa a ser uma visão da preferência `theme`.
- Gravação: `localStorage` por chave com prefixo `storageKey` (padrão
  `"kit"`): `kit-theme`, `kit-size`, `kit-density`. O padrão dá a mesma chave
  de tema de hoje, e quem já gravou não perde a escolha. `themeStorageKey`, se
  passado, vence o prefixo só para o tema. `storageKey: null` não grava nada
  (o tema também não, salvo `themeStorageKey` explícito).
- Densidade (decisão do agente, a conferir). A preferência sem valor segue o
  app, e `resetPreferences` volta a esse estado; escolher `default` fixa a
  densidade padrão do kit. Precedência, da mais forte à mais fraca:
  1. a prop `density` escrita no uso;
  2. os `KitDefaults` da árvore;
  3. a preferência da pessoa;
  4. o `density` do `createKit` e o `defaults.global.density` do provider.

  Para não piscar, a densidade do app e a da pessoa chegam às peças só por
  CSS, pelo `data-density` no `<html>`, e nunca viram prop explícita vinda do
  React. Hoje `DataTable`, `Chip` e o `Skeleton` de tabela seguem só a prop e
  os padrões do React. Eles passam a ler as variáveis de densidade, como
  campo, `Card` e `ListItem` já fazem. O `defaults.global.density` também
  passa a ir pelo CSS, para que a preferência da pessoa o vença.
- Guardar em outro lugar (perfil no servidor): `storageKey: null` e
  `preferences.value` + `onPreferencesChange` controlados, pelo
  `useControllableState` (regra 2).
- Três portas (regra 14): a prop/config (`preferences.defaults`), o hook
  (`useKitPreferences`) e `data-*` estáveis no `<html>`: `data-size`,
  `data-density`, além da classe do tema.

### 4. Escala

- Multiplicador em variável, sem mexer no `font-size` do `html` (mantém a
  fonte escolhida no navegador e não move breakpoints):
  `--kit-scale = <escala do app no breakpoint> × <degrau da pessoa>`.
- O que escala: `--spacing` (redefinido como `calc(0.25rem * var(--kit-scale))`,
  o que leva junto todo `p-*`, `gap-*`, `size-*`, inclusive no código do app),
  os papéis `--text-*` e a escala de texto do Tailwind (`--text-xs…`), as
  alturas de densidade (já derivam de `--spacing`) e os raios (passam de px a
  `calc(<rem> * var(--kit-scale) * var(--kit-radius-factor))`). As 15 medidas
  px dos primitivos passam a rem/`--spacing`.
- O que não escala: breakpoints, larguras máximas (`--container-*`), bordas de
  1px, contorno de foco.
- Padrão do kit: `{ mobile: 1.0667 }` (e 1 no resto), na regra do kit de
  que só `{ mobile: v }` compõe com o padrão em vigor; `mobile` segue o
  `mobileBreakpoint`. Quando o app troca o `mobileBreakpoint` (ex.: `lg`), a
  escala padrão segue: o CSS estático tem as regras para cada breakpoint
  possível e o provider marca o escolhido (`data-mobile-breakpoint`).
- Escala por breakpoint vem de CSS estático com cadeia de fallback:
  `--kit-scale-app` vale `--kit-scale-base` e, a partir de cada breakpoint,
  `var(--kit-scale-<bp>, <o anterior>)`.

### 5. Primeira pintura e CSP

Um script único de inicialização substitui o papel do `themeScript` e aplica,
antes do CSS e do React: tema, tamanho, densidade (das preferências gravadas)
e as variáveis da config visual do app que lhe forem passadas.

Três formas de entregar, todas do pacote:

1. `kitScript(options)`: string para `<script>` inline (como o
   `themeScript`, que vira alias e segue funcionando).
2. `<KitScript nonce={nonce} {...options} />`: componente para o `<head>`,
   com `nonce` (padrão das libs maduras para CSP com `nonce`).
3. Arquivo pronto `@geminexus/reactify/kit-init.js` (script clássico, não
   módulo), que lê as opções de `data-*` da própria tag
   (`document.currentScript`): `<script src="/kit-init.js"
   data-storage-key="kit" data-config='{"brand":"#e11d48"}'>`. Para CSP
   `script-src 'self'` sem `nonce`. O guia diz como servi-lo (Vite:
   `import url from "@geminexus/reactify/kit-init.js?url"`; Next: copiar para
   `public/`).

`options` aceita `storageKey`, `themeStorageKey`, `defaultTheme`,
`defaultSize`, `defaultDensity` e `config` (o subconjunto visual da config do
app, serializável). A marca do tenant chega na primeira pintura passando
`config` pelo servidor ao script.

### 6. Documentação

- Guia do consumidor (`packages/reactify/AGENTS.md`), seção "Setup do app":
  `createKit` como caminho principal; o CSS cru como porta avançada; o
  script de inicialização nas três formas, com a CSP.
- Site: página nova "Configuração" em `recursos/` (ou reescrita de
  `recursos/tema.mdx`), com exemplo vivo de uma tela de preferências (tema,
  tamanho, densidade) e de troca de marca por tenant; atualizar
  `comecar/instalacao.mdx`, `estilos/tipografia.mdx` (escala),
  `estilos/espacamento.mdx`, `recursos/breakpoints-e-responsividade.mdx` (a
  escala maior no celular e que breakpoints não escalam) e
  `componentes/kit-provider.doc.tsx`.
- `apps/docs/app/root.tsx` passa a usar o script novo.
- `make docs:agent-guide` regenera o guia.

### 7. Fronteira pública

- Prop nova do `KitProvider`: `kit`, `onConfigChange`.
- Raiz e `./lib/kit-provider`: `createKit`, `useKitConfig`,
  `useKitPreferences`, tipos `KitConfig`, `KitPreferences`, `KitSize`.
- `./lib/theme`: `kitScript`, `KitScript` (e `themeScript` como alias).
- Subcaminho novo `./kit-init.js`: atualizar `exports`, `exports.test.ts`,
  tabela do guia do consumidor, permitidos do `apps/storybook/eslint.config.js`
  e o `files`/`make test:pack` (o arquivo vai no `dist`).

### 8. Changeset

Minor (pacote em 0.x), com aviso: "a UI fica ~6,7% maior abaixo do
breakpoint de celular; para manter o tamanho anterior, `scale: 1`".

## Critérios de aceite

- `createKit` + `<KitProvider kit>` configura marca, acento, raio, fonte,
  escala e densidade; o tipo recusa chave e valor inválidos; o valor inválido
  em tempo de execução gera `console.error` em dev.
- `updateConfig({ brand })` troca a cor primária na tela sem recarregar e sem
  `nonce`, sob CSP `style-src 'self'`, e chama `onConfigChange`.
- Numa SPA, a config lida do armazenamento do app no bootstrap e passada ao
  `createKit` pinta já na primeira pintura, sem salto.
- `setPreference("size", "large")` aumenta a UI na hora; ao recarregar, a
  página já pinta no tamanho grande (sem salto), pelas três formas do script.
- Em 390px a UI do kit e o `p-*`/`text-*` do app ficam ~6,7% maiores; em
  1440px, iguais a hoje; os breakpoints não se movem com nenhuma escala.
- App que não usa `createKit` nem o script novo funciona como antes, exceto
  pela escala maior no celular.
- A escolha de tema gravada em `kit-theme` antes da atualização continua
  valendo.
- Sem corte nem rolagem lateral em 390/820/1440 com `x-large` (verificar com
  `make docs:shots`), AA mantido.
- Testes conforme `docs/testing-policy.md`: unidade da validação, da
  precedência e da gravação; o script executado em jsdom; jornada e2e no site
  (escolher tamanho, recarregar, conferir sem salto).

## Riscos

- Redefinir `--spacing` muda o código do app também: é o desejado (UI
  inteira), mas pode surpreender layout do app medido em px. Mitigação: aviso
  no changeset e no guia.
- `x-large` (1,25 × 1,0667 ≈ 1,33 no celular) pode estourar peças densas
  (tabela, barra de ações). A crítica de UX em 390 decide se o degrau fica ou
  baixa.
- Script que roda antes do React lê `localStorage`: tudo em `try/catch`
  (modo privado), como o `themeScript` já faz.
- Inline style no `<html>` vence o `:root` do app: quem misturar os dois
  caminhos pode estranhar. Documentar a precedência.

## Fora de escopo e próximos passos

- Componente pronto de preferências (menu ou painel com tema, tamanho,
  densidade).
- Escala por tipo de entrada (toque).
- Mais tokens configuráveis (cinzas, semânticas, sombra).

## Deixado ao construtor

- Nomes finais dos hooks e tipos, se a revisão de API achar melhor
  (`useKitConfig`/`useKitPreferences` são proposta).
- Os fatores de `radius` e os multiplicadores dos degraus de tamanho, na
  crítica visual.
- Como o provider aninhado trata chave visual (escrever num `ThemeScope` ou
  só avisar).
- Ordem das tasks e divisão em PRs.
