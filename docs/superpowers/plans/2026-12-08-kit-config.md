# Configuração do kit em tempo de execução — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `createKit` + `<KitProvider kit>` tipados, com troca da config do app e das preferências da pessoa em tempo de execução, escala da UI por breakpoint (maior no celular por padrão) e script de primeira pintura compatível com CSP estrita.

**Architecture:** CSS estático continua a base. A config visual vira variáveis CSS e atributos no `<html>`, escritos por `style.setProperty` (CSSOM, sem `nonce`). Um resolvedor puro e autocontido (`resolveRootState`) calcula o que vai no `<html>`. O provider e o script de primeira pintura o usam, este último serializado com `Function.prototype.toString`. As preferências da pessoa ficam no `localStorage`, como o tema já faz.

**Tech Stack:** React 19, Tailwind 4 (`@theme`), Vite (build da lib), Vitest + Testing Library (jsdom), Playwright (e2e do site), MDX (site).

**Spec:** `docs/superpowers/specs/2026-12-08-kit-config-design.md` (ler inteiro antes da primeira task).

## Global Constraints

- Tudo roda pelo `make` na raiz; nunca `pnpm`/`node` no host. Ciclo de cada task: `make check:fast PATHS="<arquivos da task>"`.
- Código em inglês; comentários, TSDoc, docs e commits em pt-BR com acentuação; commit `tipo(escopo) descrição` ≤ 72 caracteres, **sem nenhuma linha de atribuição/coautoria**, `git add` por caminho, nunca `--no-verify`.
- O pacote só importa de si mesmo (relativo) e de npm. Nada fixo em pt-BR no código (texto em `messages`).
- Uso inválido gera `console.error` em dev pelo `warnOnce` (`lib/dev-warning.ts`) e cai no padrão; nunca lança.
- Compatibilidade: as props atuais do `KitProvider`, `themeScript()`, `useTheme()`, `themeStorageKey`, a chave `kit-theme` e `:root { --brand }` em CSS continuam valendo.
- Escala padrão do kit: `{ mobile: 1.0667 }` (1 no resto). `mobile` segue o `display.mobileBreakpoint` (padrão `md`).
- Degraus de tamanho da pessoa (`data-size` no `<html>`): `small` 0.9 · `default` 1 · `large` 1.125 · `x-large` 1.25.
- `radius`: `"none" | "sm" | "md" | "lg" | "full"`. Fatores iniciais em `--kit-radius-factor`: 0 · 0.66 · 1 · 1.5 · 2.5. Podem mudar na crítica da Task 10.
- Validação: cor por `CSS.supports("color", v)`; escala entre 0.5 e 2; chave de breakpoint em `base|sm|md|lg|xl|mobile`.
- Chaves gravadas: prefixo `storageKey` (padrão `"kit"`) → `kit-theme`, `kit-size`, `kit-density`. `themeStorageKey` explícito vence só para o tema. `storageKey: null` não grava nada.
- Não escalam: breakpoints, `--container-*`, bordas de 1px, contorno de foco.
- Densidade, da mais forte à mais fraca: prop no uso › `KitDefaults` da árvore › preferência da pessoa › `density` do `createKit` e `defaults.global.density` do provider da raiz. As duas últimas chegam só por CSS.
- Testes seguem `docs/testing-policy.md` (ler antes da Task 1). Bug achado leva teste que falha antes.

## Review Focus

1. **Storage bloqueado ou lixo gravado.** Modo privado lança no `localStorage`, e `kit-size` pode conter `"huge"`. O script e o provider ignoram o valor e seguem no padrão, sem lançar. Testes nas Tasks 2 e 4.
2. **Troca do `mobileBreakpoint` sem `scale`.** Com `display: { mobileBreakpoint: "lg" }` e nenhuma escala, a escala maior vale abaixo de `lg`, não de `md`. Teste na Task 2 (`resolveRootState`) e na Task 6.
3. **Remover chave visual.** `updateConfig({ brand: undefined })`, ou um `kit` novo sem `brand`, remove `--brand` do `<html>` e a marca volta ao padrão do CSS. Teste na Task 6.
4. **Paridade entre script e provider.** Para as mesmas entradas, o `<html>` que o script deixa é igual ao que o provider deixa depois de montar, sem diferença que cause salto. Teste na Task 8.
5. **Preferência `x-large` em 390px.** Nada pode cortar nem gerar rolagem lateral nas peças densas (`DataTable`, `ActionBar`, `AppShell`). A verificação é a Task 10 (`docs:shots`), e o e2e da Task 9 cobre a ausência de rolagem lateral.

---

### Task 1: Escala por CSS

**Files:**
- Create: `packages/reactify/src/foundations/scale.css`
- Modify: `packages/reactify/src/styles/theme.css` (importar `scale.css` logo depois de `tokens.css`)
- Modify: `packages/reactify/src/foundations/tokens.css`: papéis `--text-*` e as line-heights em rem passam a `calc(<rem> * var(--kit-scale))`; `--radius-xs…xl` passam de px a rem, `calc(<rem> * var(--kit-scale) * var(--kit-radius-factor))`, com 6/10/12/14/16px ÷ 16.
- Modify: os 15 px fixos em `packages/reactify/src/primitives/` (achar com `grep -rnoE "\b[a-z-]+-\[[0-9.]+px\]" packages/reactify/src/primitives`) passam a rem ou à escala `--spacing`. Ficam de fora o `ring-[3px]` (contorno de foco) e o `w-[2px]` (fio).
- Test: `apps/docs/e2e/escala.spec.ts` (novo)

**Interfaces:**
- Produces (contrato CSS que as Tasks 2, 4 e 6 escrevem):
  - `--kit-scale-base`, `--kit-scale-sm`, `--kit-scale-md`, `--kit-scale-lg` e `--kit-scale-xl` (números) no `<html>`;
  - `data-size="small|default|large|x-large"` no `<html>`;
  - `--kit-radius-factor` (número);
  - `--kit-scale`, já resolvido, para leitura.

- [ ] **Step 1: Escrever `scale.css`.**
  - No `:root`, o padrão sem JS: `--kit-scale-base: 1.0667; --kit-scale-sm: 1.0667; --kit-scale-md: 1; --kit-scale-lg: 1; --kit-scale-xl: 1; --kit-radius-factor: 1; --kit-size: 1`.
  - `--kit-scale-app` escolhe a variável do breakpoint por `@variant sm|md|lg|xl` (a mesma forma de `density.css`).
  - `[data-size="small"]`, `[data-size="large"]` e `[data-size="x-large"]` no `:root` definem `--kit-size` com os degraus das Global Constraints.
  - `--kit-scale: calc(var(--kit-scale-app) * var(--kit-size))`.
  - Num `@theme`, redefinir `--spacing: calc(0.25rem * var(--kit-scale))` e `--text-xs` … `--text-9xl` (os valores do Tailwind × `var(--kit-scale)`; as line-heights sem unidade ficam).
  - Comentário em pt-BR explicando por que não se mexe no `font-size` do `html`: isso preserva a fonte do navegador e não move os breakpoints.
- [ ] **Step 2: Escrever o e2e** `escala.spec.ts` sobre uma página do site que tenha `text-body` (ex.: `/comecar/instalacao`):
  - `test("texto do corpo é 16px em 390 e 15px em 1440")`: viewport 390 → `fontSize` computado de um parágrafo do corpo é `"16px"` (±0,1); viewport 1440 → `"15px"`.
  - `test("o tamanho x-large não move o breakpoint")`: viewport 800, `document.documentElement.dataset.size = "x-large"` → `matchMedia("(min-width: 48rem)").matches === true`, e o `fontSize` do parágrafo é 15 × 1.25 = 18,75px.
- [ ] **Step 3: Rodar** `make test:docs` → os dois testes passam e as jornadas antigas continuam verdes.
- [ ] **Step 4: Ver a tela.**
  - Rodar `make docs:shots STATIC=1 PAGES="/componentes/data-table /componentes/app-shell /componentes/button"`.
  - A lista de problemas tem que vir vazia.
  - Conferir que 1440 está igual ao `main`, comparando com as capturas de antes da mudança.
- [ ] **Step 5: Commit** `feat(tema) escala da UI por breakpoint, maior no celular`.

### Task 2: Resolvedor do `<html>` (`resolveRootState`)

**Files:**
- Create: `packages/reactify/src/lib/kit-init.ts`
- Test: `packages/reactify/src/lib/kit-init.test.ts`

**Interfaces:**
- Consumes: contrato CSS da Task 1; `KitBreakpoint` (só tipo, de `./breakpoints`), `KitDensity` (tipo), `KitTheme` (tipo).
- Produces:
  ```ts
  export type KitRadius = "none" | "sm" | "md" | "lg" | "full";
  export type KitSize = "small" | "default" | "large" | "x-large";
  export interface KitFontConfig { sans?: string; mono?: string; display?: string }
  export interface KitVisualConfig {
    brand?: string; brandAccent?: string; radius?: KitRadius; font?: KitFontConfig;
    scale?: Responsive<number>; density?: Responsive<KitDensity>;
  }
  export interface RootStateInput {
    config?: KitVisualConfig; mobileBreakpoint?: KitBreakpoint;
    theme?: KitResolvedTheme; size?: KitSize; density?: KitDensity; // preferências já resolvidas
  }
  export interface RootState { theme?: KitResolvedTheme; vars: Record<string, string>; attrs: Record<string, string> }
  export function resolveRootState(input: RootStateInput): RootState;
  export function applyRootState(state: RootState, previous: RootState | undefined, root: HTMLElement): void;
  export interface KitInitOptions {
    storageKey?: string | null; themeStorageKey?: string | null; defaultTheme?: KitTheme;
    defaultSize?: KitSize; defaultDensity?: KitDensity; mobileBreakpoint?: KitBreakpoint;
    config?: KitVisualConfig;
  }
  export function kitInit(options: KitInitOptions, resolve: typeof resolveRootState, apply: typeof applyRootState): void;
  ```
- **Regra de autocontenção:** `resolveRootState`, `applyRootState` e `kitInit` não leem nada de fora do próprio corpo em tempo de execução. Só tipos podem ser importados. Constantes como fatores e ordem de breakpoints são declaradas dentro de cada função. Motivo: a Task 8 serializa essas funções com `toString()`. Comentário no topo do arquivo dizendo isso.

- [ ] **Step 1: Testes que falham** em `kit-init.test.ts`:
  - `resolveRootState({})` → `vars` vazio, `attrs` vazio (o CSS padrão da Task 1 vale).
  - `resolveRootState({ config: { scale: 1.2 } })` → `vars["--kit-scale-base"…"--kit-scale-xl"]` todos `"1.2"`.
  - `resolveRootState({ config: { scale: { mobile: 1.1 } } })` → base/sm `"1.1"`, md/lg/xl `"1"`.
  - `resolveRootState({ mobileBreakpoint: "lg" })`, sem escala: o padrão segue o breakpoint, com base/sm/md `"1.0667"` e lg/xl `"1"`.
  - `resolveRootState({ config: { scale: { base: 1, lg: 1.2 } } })` → base/sm/md `"1"`, lg/xl `"1.2"`.
  - `brand: "#e11d48"` → `vars["--brand"] === "#e11d48"`. `brandAccent` → `--brand-accent`. `font.sans` → `--font-sans`, e o mesmo para `mono` e `display`.
  - `radius: "lg"` → `vars["--kit-radius-factor"] === "1.5"` e `attrs["data-radius"] === "lg"`.
  - `density: { base: "compact", md: "default" }` → `attrs["data-kit-density"] === "compact"` e `attrs["data-kit-density-md"] === "default"`. `density: { mobile: "comfortable" }` com `mobileBreakpoint` `md` → `data-kit-density` `comfortable` e `data-kit-density-md` `default`.
  - Preferências: `size: "large"` → `attrs["data-size"] === "large"`. `density: "compact"` → `attrs["data-density"] === "compact"`. `theme: "dark"` → `state.theme === "dark"`.
  - `applyRootState(next, prev, html)` remove do `<html>` as `vars` e `attrs` que estavam em `prev` e não estão em `next`. A classe `.light`/`.dark` só é trocada quando `state.theme` existe.
  - `kitInit`, com o storage lançando em `getItem`, não lança e aplica o padrão. Com `kit-size` gravado `"huge"`, ignora o valor. Com `kit-theme` `"dark"`, `kit-size` `"large"` e `kit-density` `"compact"`, o `<html>` termina com `.dark`, `data-size="large"` e `data-density="compact"`. `"system"` resolve por `matchMedia` (mock do `theme.test.tsx`).
  - Autocontenção: `new Function("return " + resolveRootState.toString())()` produz o mesmo resultado que a função importada para um caso com escala e marca.
- [ ] **Step 2: Rodar** `make check:fast PATHS="packages/reactify/src/lib/kit-init.ts packages/reactify/src/lib/kit-init.test.ts"`. Esperado: FAIL, porque o módulo não existe.
- [ ] **Step 3: Implementar.**
  - Escala: preencher `base…xl` andando na ordem e herdando o anterior; `mobile` vira a base, com 1 a partir do `mobileBreakpoint`, só quando não há `base`. É a mesma regra de `cssEntries` (`lib/breakpoints.ts`), reescrita aqui porque a função tem de ser autocontida.
  - Sem escala na config, o padrão `{ mobile: 1.0667 }` só entra em `vars` se o `mobileBreakpoint` for diferente de `md`.
  - Densidade: segue a mesma regra de preenchimento.
- [ ] **Step 4: Rodar de novo** o mesmo comando. Esperado: PASS.
- [ ] **Step 5: Commit** `feat(tema) resolvedor do estado do html para config e preferências`.

### Task 3: `createKit`, tipos e validação

**Files:**
- Create: `packages/reactify/src/lib/kit-config.ts`
- Test: `packages/reactify/src/lib/kit-config.test.ts`

**Interfaces:**
- Consumes: `KitVisualConfig`, `KitSize`, `KitRadius` (Task 2); tipos existentes do `KitProviderProps` (`messages`, `icons`, `defaults`, `display`, `toaster`, `locale`, `dateLocale`, `currency`).
- Produces:
  ```ts
  export interface KitPreferences { theme: KitTheme; size: KitSize | undefined; density: KitDensity | undefined }
  export interface KitPreferencesConfig {
    storageKey?: string | null;            // padrão "kit"
    defaults?: Partial<KitPreferences>;
    value?: Partial<KitPreferences>;       // controlado (com storageKey: null)
    onChange?: (preferences: KitPreferences) => void;
  }
  export interface KitConfig extends KitVisualConfig {
    locale?: string; dateLocale?: DayPickerLocale; currency?: string;
    messages?: Partial<KitMessages> | KitMessagesByLocale; icons?: Partial<KitIcons>;
    defaults?: KitDefaults; display?: { mobileBreakpoint?: KitBreakpoint };
    toaster?: ToasterProps | false; preferences?: KitPreferencesConfig;
  }
  export function createKit(config: KitConfig): KitConfig;
  export function validateKitConfig(config: KitConfig, label: string): KitConfig; // interno: devolve sem as chaves inválidas
  ```
- `size: undefined` e `density: undefined` nas preferências querem dizer "segue o app".

- [ ] **Step 1: Testes que falham:**
  - `createKit(c)` devolve um objeto igual a `c` quando tudo é válido.
  - `brand: "azulzinho"` → `console.error` uma vez, com texto que cita `brand` e "cor CSS", e a chave sai do resultado.
  - `scale: 3` e `scale: { md: 0.2 }` → erro que cita "entre 0,5 e 2".
  - `scale: { tablet: 1 }` (com cast) → erro que lista as chaves aceitas.
  - `radius: "xl"` (com cast) → erro que lista as opções.
  - Teste de tipo com `// @ts-expect-error` para `radius: "xl"` e `preferences: { defaults: { size: "huge" } }`.
- [ ] **Step 2: Rodar** `make check:fast PATHS="packages/reactify/src/lib/kit-config.ts packages/reactify/src/lib/kit-config.test.ts"`. Esperado: FAIL.
- [ ] **Step 3: Implementar.** `createKit` chama `validateKitConfig(config, "createKit")`. TSDoc com `@example` de uma linha (`createKit({ brand: "#e11d48" })`), dizendo as chaves e que a prop solta do `KitProvider` vence a chave de mesmo nome.
- [ ] **Step 4: Rodar de novo.** Esperado: PASS.
- [ ] **Step 5: Commit** `feat(config) createKit tipado com validação em dev`.

### Task 4: Preferências da pessoa

**Files:**
- Create: `packages/reactify/src/lib/preferences.tsx`
- Modify: `packages/reactify/src/lib/theme.tsx`: `useThemeState` passa a receber a chave já resolvida. O `defaultThemeStorageKey` continua `"kit-theme"`.
- Test: `packages/reactify/src/lib/preferences.test.tsx`

**Interfaces:**
- Consumes: `KitPreferences`, `KitPreferencesConfig` (Task 3); `useControllableState` (`lib/use-controllable-state.ts`); `useThemeState`.
- Produces:
  ```ts
  export interface KitPreferencesValue {
    preferences: KitPreferences;
    setPreference: <K extends keyof KitPreferences>(key: K, value: KitPreferences[K]) => void;
    resetPreferences: () => void;   // size e density voltam a undefined; theme volta ao padrão
  }
  export function usePreferencesState(config: KitPreferencesConfig, themeProp: KitTheme | undefined, themeStorageKey: string | null | undefined): KitPreferencesValue; // interno, só o provider da raiz
  export const PreferencesProvider: Provider<KitPreferencesValue | null>;
  export function useKitPreferences(): KitPreferencesValue; // fora do provider: devolve padrões e setters que avisam em dev
  export function preferenceStorageKeys(storageKey: string | null | undefined, themeStorageKey: string | null | undefined): { theme: string | null; size: string | null; density: string | null };
  ```
- O tema continua no `useThemeState`, e o `setPreference("theme", v)` chama o `setTheme`. Tamanho e densidade seguem o mesmo padrão do tema: o primeiro render usa os padrões, igual ao servidor, e o valor gravado entra num `useLayoutEffect`.

- [ ] **Step 1: Testes que falham** (render com `KitProvider`; a Task 5 liga a prop, então até lá o teste monta o `PreferencesProvider` direto):
  - `preferenceStorageKeys(undefined, undefined)` → `{ theme: "kit-theme", size: "kit-size", density: "kit-density" }`. `("pedidos", undefined)` → `pedidos-theme/size/density`. `(null, undefined)` → tudo `null`. `(null, "x")` → `theme: "x"` e o resto `null`.
  - `setPreference("size", "large")` grava `kit-size=large`. Com `localStorage.setItem` lançando, não lança e o valor vale na memória.
  - Com `kit-size=large` gravado antes de montar, o valor aplicado depois da montagem é `large`, e o HTML de `renderToString` sai sem `data-size`. Mesmo padrão do teste de hidratação em `theme.test.tsx`.
  - Controlado: `value={{ size: "small" }}` + `onChange` → `setPreference("size","large")` chama `onChange` com `size: "large"` e não grava.
  - `resetPreferences()` apaga `kit-size` e `kit-density` e volta `size`/`density` a `undefined`.
  - A escolha de tema já gravada em `kit-theme` continua valendo (regressão).
- [ ] **Step 2: Rodar** `make check:fast PATHS="packages/reactify/src/lib/preferences.tsx packages/reactify/src/lib/preferences.test.tsx packages/reactify/src/lib/theme.tsx"`. Esperado: FAIL.
- [ ] **Step 3: Implementar.** Este módulo não escreve no `<html>`: quem escreve é a Task 6, pelo `applyRootState`.
- [ ] **Step 4: Rodar de novo**, incluindo `packages/reactify/src/lib/theme.test.tsx`. Esperado: PASS.
- [ ] **Step 5: Commit** `feat(config) preferências da pessoa: tamanho, densidade e tema`.

### Task 5: `kit`, `useKitConfig` e `onConfigChange` no provider

**Files:**
- Modify: `packages/reactify/src/lib/kit-provider.tsx`
- Test: `packages/reactify/src/lib/kit-config-provider.test.tsx` (novo)

**Interfaces:**
- Consumes: `KitConfig`, `validateKitConfig` (Task 3); `usePreferencesState`, `PreferencesProvider` (Task 4).
- Produces:
  - Props novas no `KitProviderProps`:
    ```ts
    kit?: KitConfig;
    onConfigChange?: (config: KitConfig, changed: ReadonlyArray<keyof KitConfig>) => void;
    preferences?: KitPreferencesConfig;
    ```
  - Hook:
    ```ts
    export interface KitConfigValue {
      config: KitConfig;                                  // a config em vigor (kit + props soltas + trocas)
      updateConfig: (patch: Partial<KitConfig>) => void;  // mescla raso por chave; undefined remove a troca
      resetConfig: () => void;                            // descarta as trocas; volta ao kit + props
    }
    export function useKitConfig(): KitConfigValue;
    ```
- Precedência por chave, da mais forte à mais fraca: troca feita por `updateConfig` › prop solta › `kit`. Quando a prop solta ou a chave em `kit` mudam de valor (comparação rasa, `useShallowStable`), a troca daquela chave é descartada. É a regra do `useThemeState` com a prop `theme`.
- `linkRenderer` e `currentPath` não fazem parte de `KitConfig`.
- Chaves só visuais (`brand`, `brandAccent`, `radius`, `font`, `scale`, `density`) não entram no `useMemo` do `KitContextValue`. Ficam num contexto à parte, lido só pelo efeito da Task 6.
- O provider aninhado com chave visual chama `warnOnce` ("só o provider da raiz aplica `brand`…; numa subárvore, use `ThemeScope` com a variável CSS") e ignora a chave.

- [ ] **Step 1: Testes que falham:**
  - `<KitProvider kit={createKit({ locale: "en-US" })}>` → `useFormat` formata em en-US.
  - `<KitProvider kit={createKit({ locale: "en-US" })} locale="pt-BR">`: a prop vence.
  - `updateConfig({ currency: "USD" })` → `useKit().currency === "USD"`, e `onConfigChange` é chamado com a config resultante e `["currency"]`.
  - Depois de `updateConfig({ locale: "en-US" })`, re-render com a prop `locale="es-ES"` → `es-ES`, porque a prop mudou e descartou a troca.
  - `resetConfig()` volta ao valor da prop.
  - `updateConfig({ brand: "#000" })` não cria um novo objeto em `useKit()` (mesma referência antes e depois).
  - Provider aninhado com `kit={{ brand: "#000" }}` → `console.error` uma vez.
- [ ] **Step 2: Rodar** `make check:fast PATHS="packages/reactify/src/lib/kit-provider.tsx packages/reactify/src/lib/kit-config-provider.test.tsx"`. Esperado: FAIL.
- [ ] **Step 3: Implementar.** Atualizar o TSDoc do `KitProvider`: o parágrafo do tema passa a citar o `KitScript`, que entra na Task 8.
- [ ] **Step 4: Rodar de novo**, incluindo `kit-provider.test.tsx` e `theme.test.tsx`. Esperado: PASS.
- [ ] **Step 5: Commit** `feat(config) prop kit, useKitConfig e onConfigChange no provider`.

### Task 6: Config visual e densidade no `<html>`

**Files:**
- Modify: `packages/reactify/src/lib/kit-provider.tsx`
- Modify: `packages/reactify/src/foundations/density.css`
- Test: `packages/reactify/src/lib/kit-root-state.test.tsx` (novo)

**Interfaces:**
- Consumes: `resolveRootState`, `applyRootState` (Task 2); a config visual em vigor e as preferências (Tasks 4 e 5); `display.mobileBreakpoint`.
- Produces:
  - O provider da raiz aplica o `RootState` num `useLayoutEffect`, guardando o estado anterior para remover o que saiu.
  - Contrato CSS novo em `density.css`: `:where(:root)[data-kit-density="<d>"]` e, dentro de `@variant <bp>`, `:where(:root)[data-kit-density-<bp>="<d>"]`. Os dois ficam antes das regras atuais, para que `[data-density]` (preferência e subárvore) vença pela ordem.

- [ ] **Step 1: Testes que falham:**
  - `kit={createKit({ brand: "#e11d48", radius: "lg", scale: 1.1 })}` → depois de montar, o `<html>` tem `style --brand`, `--kit-radius-factor: 1.5`, `--kit-scale-md: 1.1` e `data-radius="lg"`.
  - `updateConfig({ brand: undefined })` remove `--brand`.
  - `display={{ mobileBreakpoint: "lg" }}` sem escala → `--kit-scale-md: 1.0667` e `--kit-scale-lg: 1`.
  - `defaults={{ global: { density: "compact" } }}` no provider da raiz → `data-kit-density="compact"` no `<html>`. Um `Card` sem prop não recebe a classe da densidade pedida (lê a variável da subárvore). A densidade global sai dos padrões do React.
  - `setPreference("density", "comfortable")` → `data-density="comfortable"`. `setPreference("size","x-large")` → `data-size="x-large"`.
  - `<KitDefaults value={{ global: { density: "compact" } }}>` dentro da árvore continua chegando como prop (vence a preferência).
  - Desmontar o provider remove o que ele escreveu.
- [ ] **Step 2: Rodar** `make check:fast PATHS="packages/reactify/src/lib/kit-provider.tsx packages/reactify/src/lib/kit-root-state.test.tsx packages/reactify/src/foundations/density.css"`. Esperado: FAIL.
- [ ] **Step 3: Implementar.** No provider da raiz, tirar `global.density` do `defaults` antes do `<KitDefaults>` e juntá-lo à `density` da config, com a da config vencendo. As chaves por componente (`defaults.DataTable.density`) ficam no React.
- [ ] **Step 4: Rodar de novo**, mais `packages/reactify/src/lib/kit-defaults.test.tsx`. Esperado: PASS.
- [ ] **Step 5: Commit** `feat(config) config visual e densidade aplicadas no html`.

### Task 7: `DataTable`, `Chip` e `Skeleton` de tabela seguem a densidade da subárvore

**Files:**
- Modify: `packages/reactify/src/foundations/density.css`: variáveis por densidade para a célula da tabela e a altura do chip (`--density-<d>-cell-*`, `--density-<d>-chip-*`, mais as sem densidade no nome, seguindo o padrão atual).
- Modify: `packages/reactify/src/components/data/data-table/row-card.tsx` (`useCellDensity`), `data-table.tsx` (padrão `density: "default"` no `useKitDefaults` → sem padrão), `loading-rows.tsx`.
- Modify: `packages/reactify/src/components/data/chip/chip.tsx`: `chipDensityTables`, `chipClosableTables` e o padrão do `useKitDefaults`.
- Modify: `packages/reactify/src/components/feedback/skeleton/skeleton.tsx`, no preset `table`.
- Modify: o TSDoc dessas peças, que hoje diz "não segue o `data-density` do ancestral".
- Test: os testes existentes delas, mais um caso novo em cada.

**Interfaces:**
- Consumes: contrato `data-density`/`data-kit-density` (Task 6).
- Produces: nas três peças, sem prop nem `KitDefaults`, a densidade é a da subárvore (`inherit`). Com prop, o comportamento continua igual. O `Chip variant="stamp" density="compact"` da `columns.tsx` não muda.

- [ ] **Step 1: Testes que falham**, um por peça, no arquivo de teste existente dela:
  - `DataTable` sem `density`, dentro de `<div data-density="compact">`: a célula usa a classe da variável sem densidade no nome (`py-(--density-cell-padding-y)` ou o nome escolhido). Com `density="comfortable"`, usa a da densidade pedida.
  - O mesmo par de casos para o `Chip` e para o `Skeleton preset="table"`.
- [ ] **Step 2: Rodar** `make check:fast PATHS="packages/reactify/src/components/data/data-table packages/reactify/src/components/data/chip packages/reactify/src/components/feedback/skeleton packages/reactify/src/foundations/density.css"`. Esperado: FAIL nos casos novos.
- [ ] **Step 3: Implementar.** As tabelas ganham a coluna `inherit`. Os valores da densidade `default` não mudam: o visual sem configuração fica idêntico.
- [ ] **Step 4: Rodar de novo**, mais `make test:stories`, para conferir que nenhuma story mudou de altura sem querer. Esperado: PASS.
- [ ] **Step 5: Commit** `feat(densidade) tabela, chip e esqueleto seguem a densidade da subárvore`.

### Task 8: Script de primeira pintura: `kitScript`, `KitScript` e `kit-init.js`

**Files:**
- Modify: `packages/reactify/src/lib/theme.tsx`: `kitScript`, `KitScript`, e `themeScript` delegando a eles.
- Create: `packages/reactify/src/kit-init.entry.ts` (entrada do arquivo IIFE)
- Create: `packages/reactify/vite.init.config.ts`
- Modify: `packages/reactify/vite.lib.config.ts` e `tsconfig.build.json`, para excluir `**/*.entry.ts`
- Modify: `packages/reactify/package.json`: `build` roda `vite build --config vite.init.config.ts` depois do build da lib, sem esvaziar o `dist`; `exports["./kit-init.js"] = "./dist/kit-init.js"`.
- Modify: `packages/reactify/src/exports.test.ts`, `packages/reactify/scripts/pack-check.test.ts` e `apps/storybook/eslint.config.js` (permitidos)
- Test: `packages/reactify/src/lib/kit-script.test.tsx` (novo)

**Interfaces:**
- Consumes: `kitInit`, `resolveRootState`, `applyRootState`, `KitInitOptions` (Task 2).
- Produces:
  ```ts
  export function kitScript(options?: KitInitOptions): string;   // `(${kitInit})(${json}, ${resolveRootState}, ${applyRootState})`, com o mesmo escape de `<` e U+2028/2029 do themeScript
  export interface KitScriptProps extends KitInitOptions { nonce?: string }
  export function KitScript(props: KitScriptProps): ReactElement; // <script nonce dangerouslySetInnerHTML>
  export function themeScript(options?: { storageKey?: string; defaultTheme?: KitTheme }): string; // = kitScript({ themeStorageKey: storageKey, defaultTheme })
  ```
- Arquivo `dist/kit-init.js`: script clássico (IIFE). Lê as opções de `document.currentScript`:
  - `data-storage-key`;
  - `data-no-storage` (presente → `storageKey: null`);
  - `data-theme-storage-key`;
  - `data-default-theme`;
  - `data-default-size`;
  - `data-default-density`;
  - `data-mobile-breakpoint`;
  - `data-config` (JSON da `KitVisualConfig`; JSON inválido → ignora).

- [ ] **Step 1: Testes que falham:**
  - Paridade (Review Focus 4): para três casos, rodar `new Function(kitScript(opts))()` num `<html>` limpo e guardar classe, atributos e `style`. Depois, limpar e montar `<KitProvider kit={…} preferences={…}>` com as mesmas entradas. Os dois estados têm de ser iguais. Os casos:
    - sem nada;
    - marca + escala `{ mobile: 1.1 }` + `kit-size=large` gravado;
    - `mobileBreakpoint: "lg"` + `kit-theme=dark`.
  - `kitScript({ config: { brand: "</script><script>alert(1)</script>" } })` não contém `</script`.
  - `renderToString(<KitScript nonce="abc" />)` contém `nonce="abc"`.
  - Os testes atuais do `themeScript` em `theme.test.tsx` passam sem mudança.
  - `exports.test.ts`: o subcaminho `@geminexus/reactify/kit-init.js` existe no `dist`, e o arquivo não contém `import`/`export` no topo (é IIFE).
- [ ] **Step 2: Rodar** `make check:fast PATHS="packages/reactify/src/lib/theme.tsx packages/reactify/src/lib/kit-script.test.tsx"`. Esperado: FAIL.
- [ ] **Step 3: Implementar.** O `kit-init.entry.ts` monta as opções a partir do `currentScript` e chama `kitInit(options, resolveRootState, applyRootState)`.
- [ ] **Step 4: Rodar** de novo o `check:fast`, depois `make code:build`, `make test:exports` e `make test:pack`. Esperado: PASS.
- [ ] **Step 5: Commit** `feat(tema) script de primeira pintura com nonce e arquivo pronto`.

### Task 9: Fronteira pública, guia e site

**Files:**
- Modify: `packages/reactify/src/index.ts` e `packages/reactify/src/lib/kit-provider.tsx`: exportar `createKit`, `useKitConfig`, `useKitPreferences` e os tipos `KitConfig`, `KitConfigValue`, `KitPreferences`, `KitPreferencesConfig`, `KitPreferencesValue`, `KitSize`, `KitRadius`, `KitVisualConfig`, `KitFontConfig`. Exportar de `lib/theme`: `kitScript`, `KitScript`, `KitScriptProps`, `KitInitOptions`.
- Modify: `packages/reactify/src/exports.test.ts`, com os nomes novos.
- Modify: `packages/reactify/AGENTS.md`, seção "Setup do app":
  - o caminho principal passa a ser `createKit`;
  - o CSS cru vira a porta avançada;
  - o script de inicialização entra nas três formas, com a CSP;
  - a escala maior no celular e o `scale: 1`;
  - a receita de interceptação no bootstrap, como na seção 2 do spec;
  - a precedência da densidade.

  A parte gerada sai pelo `make docs:agent-guide`.
- Modify: `packages/reactify/README.md`, em "Setup mínimo".
- Create: `apps/docs/content/pt-BR/recursos/configuracao.mdx` (e a versão de cada outro idioma que exista em `apps/docs/content/`), com exemplos em `apps/docs/examples/configuracao/`:
  - `preferencias.example.tsx`: tela com tema, tamanho e densidade (`useKitPreferences`);
  - `marca-do-cliente.example.tsx`: `updateConfig({ brand })` por cliente, mais `onConfigChange` gravando;
  - `escala.example.tsx`: `scale` por breakpoint.

  Os exemplos usam domínio genérico (pedidos, clientes).
- Modify: `apps/docs/content/pt-BR/recursos/tema.mdx` (o script novo), `comecar/instalacao.mdx`, `estilos/tipografia.mdx` (a escala), `estilos/espacamento.mdx`, `recursos/breakpoints-e-responsividade.mdx` (a escala no celular; breakpoints não escalam) e `componentes/kit-provider.doc.tsx` (props novas).
- Modify: `apps/docs/app/root.tsx`, para trocar o `themeScript` pelo `<KitScript storageKey=… />` equivalente, mantendo a chave do site.
- Test: `apps/docs/e2e/configuracao.spec.ts` (novo)

**Interfaces:**
- Consumes: tudo das Tasks 2–8.

- [ ] **Step 1: E2e que falha** em `configuracao.spec.ts`, na página `/recursos/configuracao`:
  - `test("tamanho escolhido sobrevive ao recarregar sem salto")`:
    1. escolher "Maior" no exemplo de preferências;
    2. recarregar;
    3. ler `document.documentElement.dataset.size` num `page.addInitScript` que registra o valor no `DOMContentLoaded`;
    4. esperar `"large"` já nesse momento.
  - `test("x-large em 390 não cria rolagem lateral")`: viewport 390, `kit-size=x-large` → `document.documentElement.scrollWidth <= 390`.
  - `test("marca do cliente troca a cor primária")`: clicar em um cliente no exemplo → `getComputedStyle(html).getPropertyValue("--brand")` muda.
- [ ] **Step 2: Rodar** `make test:docs`. Esperado: FAIL, porque a página não existe.
- [ ] **Step 3: Escrever páginas, exemplos e guia.** Seguir `docs/agents/site-de-docs.md` (ler antes) e a skill `component-docs` para o formato das páginas. Depois, rodar `make docs:agent-guide` e `make docs:refs`.
- [ ] **Step 4: Rodar** `make test:docs`, `make test:exports` e `make test:types-consumer`. Esperado: PASS.
- [ ] **Step 5: Commit** `docs(config) guia, página de configuração e exemplos`.

### Task 10: Crítica de UX, changeset e verificação final

**Files:**
- Create: `.changeset/kit-config.md` (minor)
- Modify: só o necessário para corrigir o que a crítica achar. Os ajustes de fator de `radius` e de degrau de tamanho vão no CSS da Task 1 e na Task 2, com o teste correspondente atualizado.

- [ ] **Step 1: Ver a tela.** Rodar `make docs:shots STATIC=1 PAGES="/recursos/configuracao /componentes/data-table /componentes/app-shell /componentes/action-bar /componentes/dialog /componentes/chip"` nos tamanhos `default` e `x-large`. Para o `x-large`, gravar `kit-size` pelo exemplo ou por um `PAGES` com parâmetro, se o alvo aceitar; senão, usar o `make browser:cli`.
- [ ] **Step 2: Crítica.** Rodar a skill `impeccable` (critique e polish) sobre o exemplo de preferências e as peças densas em 390. A crítica olha hierarquia, toque, corte e AA. Defeito de layout se corrige no componente. As capturas não ficam no repositório.
- [ ] **Step 3: Escrever o changeset.** Texto em pt-BR. Ele cita `createKit` e as preferências, e traz o aviso: "a UI fica ~6,7% maior abaixo do breakpoint de celular; para manter o tamanho anterior, `createKit({ scale: 1 })`". Também diz que `DataTable`, `Chip` e `Skeleton` de tabela passam a seguir o `data-density` do ancestral, e que os raios passam a escalar.
- [ ] **Step 4: Rodar o gate.** Com a árvore limpa, `make gate:full`. Esperado: verde.
- [ ] **Step 5: Commit** `chore(config) changeset da configuração do kit`.
