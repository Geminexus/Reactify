import type { DayPickerLocale } from "react-day-picker";
import { CSPProvider } from "@base-ui/react/csp-provider";
import {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";

// Os hosts do `confirm()` e do `ActionConfig.dialog` são leves: a caixa e o
// `Dialog` chegam por `import()` no primeiro pedido, fora do pacote inicial de
// quem usa o provider (todo `Button`). Não importe aqui, de forma estática,
// nada de `components/overlay/dialog/`.
import { ConfirmHost } from "../components/feedback/confirm-dialog/confirm-dialog";
import { ActionDialogHost } from "../components/actions/action-menu/action-dialog";
import { FormDialogHost } from "../components/form/open-form-dialog";
import { TooltipGroup } from "../components/overlay/tooltip/tooltip-group";
// Sem renderer: `<a href>` comum, que recarrega a página.
import { anchorLink } from "./anchor-link";
import { AnnouncerHost } from "./announcer";
import { CurrentPathContext } from "./current-path";
import { warnOnce } from "./dev-warning";
import { KitNonceContext } from "./csp-context";
import type { KitDensity } from "../foundations/vocabulary";
import type { KitBreakpoint } from "./breakpoints";
import { defaultIcons, type KitIcons } from "./icons";
import { KitDefaults } from "./kit-defaults";
import type { KitConfig, KitPreferencesConfig } from "./kit-config";
import { resolveRootState, type KitSize, type KitVisualConfig } from "./kit-init";
import { KitConfigProvider, useKitConfigState, VisualConfigProvider } from "./kit-config-state";
import { defaultMessages, type KitMessagesByLocale, type KitMessages } from "./messages";
import { resolveMessages } from "./resolve-messages";
import {
  claimRootLayer,
  concurrentRootLayersAllowed,
  countRootLayers,
  type RootLayer,
} from "./root-layers";
import { ToasterHost, type ToasterProps } from "./toaster-host";
import { ToasterMountedContext } from "./toaster-mounted";
import { useShallowStable } from "./use-shallow-stable";
import { PreferencesProvider, usePreferencesState } from "./preferences";
import { ThemeProvider, useOptionalTheme, type KitTheme } from "./theme";

// Setup da config do kit: sai pelo mesmo subcaminho do provider (e pela raiz).
export { createKit } from "./kit-config";
export type { KitConfig, KitPreferences, KitPreferencesConfig } from "./kit-config";
export { useKitConfig, type KitConfigValue } from "./kit-config-state";
export { useKitPreferences, type KitPreferencesValue } from "./preferences";
export type { KitFontConfig, KitRadius, KitSize, KitVisualConfig } from "./kit-init";

/** O que o kit entrega ao link além do destino: a aparência e o estado. */
export interface LinkRenderProps extends Omit<ComponentProps<"a">, "href" | "children" | "ref"> {
  /** `-1` quando o link não é parada de Tab (o item da paleta é quem recebe a escolha). */
  tabIndex?: number;
  /** Nome acessível quando o link não mostra texto (navegação recolhida, só ícone). */
  "aria-label"?: string;
  /** O `data-testid` que o item da config pede para o link. */
  "data-testid"?: string;
  /** Marcas de dados que o componente põe na raiz (o Chip clicável). */
  "data-slot"?: string;
  "data-variant"?: string;
  "data-color"?: string;
  /**
   * Marcas de estado que o componente põe no link (`""` quando presentes): o
   * item ativo da navegação, o desabilitado, o chip em andamento.
   */
  "data-active"?: string;
  "data-disabled"?: string;
  "data-loading"?: string;
  "data-selected"?: string;
  /** Qualquer outro `data-*` do `itemProps` de um item, tipado até o `linkRenderer`. */
  [key: `data-${string}`]: string | undefined;
}

/**
 * Desenha um link com o router do app (o kit não conhece rotas). Espalhar
 * `props` no elemento é obrigatório: elas trazem a classe, o `aria-current`
 * (página aberta), o `aria-label` (item recolhido, só ícone) e o
 * `data-testid`; sem elas o link perde estado, nome acessível e o gancho de
 * teste. Devolva um elemento só (o `<Link>` do router, um `<a>`): menus e
 * trilhas o usam como `render` e juntam nele os próprios atributos.
 */
export type LinkRenderer = (
  href: string,
  children: ReactNode,
  props: LinkRenderProps,
) => ReactElement;

export interface KitContextValue {
  messages: KitMessages;
  linkRenderer: LinkRenderer;
  /**
   * Locale de toda formatação do kit (`useFormat`): números, moeda, datas,
   * tamanhos, a ordenação de texto da DataTable, os campos dos formulários (o
   * formato da data digitada e o idioma do calendário) e as pílulas de
   * filtro. Os textos do kit seguem o locale quando ele tem catálogo (pt-BR e
   * en-US) ou quando `messages` traz o locale. O calendário conhece pt-BR,
   * pt-PT, en-US, en e es (um locale da mesma língua serve); outra língua
   * sai em inglês com um aviso, até o app passar `dateLocale`.
   */
  locale: string;
  /** O mapa de mensagens por locale em vigor, que o provider aninhado com outro `locale` herda. */
  messagesByLocale?: KitMessagesByLocale;
  /** O locale do calendário passado ao provider; sem ele, vem do `locale`. */
  dateLocale?: DayPickerLocale;
  /**
   * Moeda (código ISO 4217) do formato `currency` dos números e o padrão do
   * campo de moeda. Código inválido falha ao formatar.
   */
  currency: string;
  /** Os ícones que o kit desenha por conta própria, por papel (`KitIcons`). */
  icons: KitIcons;
  /**
   * A tela: o breakpoint do celular do app (`mobileBreakpoint`, padrão `md`), que
   * o Dialog (sheet), o Sidebar e o AppShell leem.
   */
  display: { mobileBreakpoint: KitBreakpoint };
}

const defaultKit: KitContextValue = {
  messages: defaultMessages,
  linkRenderer: anchorLink,
  locale: "pt-BR",
  currency: "BRL",
  icons: defaultIcons,
  display: { mobileBreakpoint: "md" },
};

// `null` sem provider: o provider aninhado sabe que tem um de fora e herda dele.
const KitContext = createContext<KitContextValue | null>(null);

// Nível vazio do provider sem `defaults`: constante, para o nível não mudar a
// cada render.
const noDefaults: KitDefaults = {};
const noToaster: ToasterProps = {};
const noPreferences: KitPreferencesConfig = {};

// Classe de tamanho do Tailwind (`size-8`, `w-6`, `h-4`, com variante e `!`).
const sizeClassPattern = /^(?:[\w-]+:)*!?(?:size|w|h)-\S+$/;

// O kit dimensiona o ícone onde o desenha: tira as classes de tamanho do
// `className` do elemento e guarda as demais (cor, giro).
function withoutIconSize(icons: Partial<KitIcons>): Partial<KitIcons> {
  const result: Partial<KitIcons> = {};
  for (const key of Object.keys(icons) as Array<keyof KitIcons>) {
    const icon = icons[key];
    if (isValidElement<{ className?: string }>(icon) && typeof icon.props.className === "string") {
      const className = icon.props.className
        .split(/\s+/)
        .filter((token) => token !== "" && !sizeClassPattern.test(token))
        .join(" ");
      result[key] = cloneElement(icon, { className: className === "" ? undefined : className });
    } else {
      result[key] = icon;
    }
  }
  return result;
}

export interface KitProviderProps {
  /**
   * Mensagens a trocar. Sem `messages`, o `locale` escolhe o catálogo que o
   * kit traz (pt-BR e en-US; outro locale fica em pt-BR, com um aviso no
   * console). Um objeto parcial troca textos sobre o catálogo do `locale` (ou
   * sobre as do provider de fora, sem `locale`). Um mapa por locale
   * (`{ "es-ES": { retry: "Reintentar" } }`) usa a entrada do `locale` (a
   * exata ou a da mesma língua) sobre o catálogo embutido do locale (o en-US
   * para `en-*`); sem catálogo, o que falta cai em pt-BR. Mapa e objeto
   * parcial não se misturam: em desenvolvimento, um objeto com chaves de
   * mensagem e de locale juntas avisa.
   *
   * Num provider aninhado: sem `locale` novo, herda as mensagens de fora (o
   * objeto parcial entra por cima). Com `locale` novo, vale o catálogo do novo
   * locale (as trocas parciais de fora não passam), e o mapa por locale do
   * provider de fora continua valendo, sobre o embutido daquele locale.
   */
  messages?: Partial<KitMessages> | KitMessagesByLocale;
  /**
   * Link do router do app; sem ele, o do provider de fora ou `<a href>` comum.
   * Passe uma função estável (`useCallback` ou fora do componente): uma nova a
   * cada render recria o contexto do kit e redesenha tudo que o lê.
   */
  linkRenderer?: LinkRenderer;
  /**
   * Locale da formatação (números, datas, ordenação). Sem ele, o do provider
   * de fora ou `"pt-BR"`.
   */
  locale?: string;
  /**
   * Locale do calendário (`react-day-picker/locale`), para uma língua que o
   * kit não traz. Vence o que o `locale` escolheria.
   */
  dateLocale?: DayPickerLocale;
  /**
   * Moeda (ISO 4217) do formato `currency` e do campo de moeda. Sem ela, a do
   * provider de fora ou `"BRL"`.
   */
  currency?: string;
  /**
   * Tema do app quando não há escolha gravada. Padrão `system`, que segue o
   * `prefers-color-scheme` e acompanha a troca do sistema. A escolha feita
   * por `useTheme().setTheme` fica gravada e vence esta prop ao recarregar;
   * trocar a prop depois de montar troca a escolha (sem gravar). Para a prop
   * ser a única fonte (prop controlada: tema fixo, ou escolha guardada pelo
   * app em outro lugar), passe `themeStorageKey={null}`.
   *
   * Só vale no provider da raiz: o aninhado ignora `theme` e
   * `themeStorageKey` e segue o tema do app. Para outro tema numa subárvore,
   * use `ThemeScope`.
   *
   * @default "system"
   */
  theme?: KitTheme;
  /**
   * Chave da escolha no `localStorage`. Padrão `"kit-theme"`. `null` não grava
   * nem lê: a escolha vive só na memória (o app guarda em outro lugar, como o
   * perfil da pessoa, e passa pela prop `theme`). Ignorada no provider
   * aninhado.
   *
   * @default "kit-theme"
   */
  themeStorageKey?: string | null;
  /**
   * Padrões de props do app inteiro: `global` para o vocabulário comum
   * (`variant`, `density`, `rounded`) e uma chave por componente
   * (`{ Button: { variant: "tonal" } }`). Perdem para a prop escrita no uso e
   * para todo `KitDefaults` da árvore; a precedência completa está no tipo
   * `KitDefaults` (`lib/kit-defaults`).
   *
   * Na chave do componente cabem também `className` (a raiz) e `classNames`
   * (as partes, `{ Card: { classNames: { title: "…" } } }`). Essas classes
   * não são substituídas: somam às dos `KitDefaults` e às da instância, e no
   * conflito vence a mais interna. As props de valor (`variant` etc.) e os
   * `slots` são substituídos pelo nível mais específico que os define.
   *
   * Um `KitProvider` aninhado não recomeça os padrões: os `defaults` dele
   * entram como mais um nível, dentro dos `KitDefaults` de fora, e os vencem.
   * Para mudar padrões numa subárvore, prefira `KitDefaults`.
   *
   * O objeto pode ir inline: enquanto o conteúdo for igual (comparado em
   * profundidade), o kit não redesenha nada. Função inline (um `render`, um
   * callback) muda a cada render: passe-a estável.
   */
  defaults?: KitDefaults;
  /**
   * Ícones a trocar, por papel (`{ close: <XIcon /> }`); os que faltam ficam
   * no padrão (lucide). O ícone precisa desenhar um `<svg>`: o kit o
   * dimensiona por CSS em cada lugar, e o tamanho é decisão dele: o provider
   * tira do `className` do ícone as classes de tamanho (`size-*`, `w-*`,
   * `h-*`, com ou sem variante) e guarda as demais (cor, giro). Passe o ícone
   * decorativo. As chaves e onde cada uma aparece estão no tipo `KitIcons`
   * (`lib/icons`). O objeto pode ir inline.
   */
  icons?: Partial<KitIcons>;
  /**
   * O caminho da página aberta, do router do app (`/pedidos/42`; a query e o
   * hash são ignorados). Com ele, a `Drawer`, a `BottomNav` e as `Tabs` por
   * `href` marcam o item ativo sozinhos, sem `activeId`: vale o `href` mais
   * longo que é o caminho ou um prefixo dele (`exact` no item exige o
   * caminho inteiro). O `activeId` escrito no uso vence. Sem ele, o do
   * provider de fora. Para ler a rota numa peça, use `useCurrentPath()` (de
   * `helpers`): ela não está no `useKit()`.
   */
  currentPath?: string;
  /**
   * A tela. `mobileBreakpoint` é o breakpoint do celular do app inteiro (padrão
   * `md`, 768px): o `Dialog` abre como sheet abaixo dele, o `Sidebar` vira
   * gaveta e o `AppShell` vira a casca de celular (a prop `mobileBreakpoint`
   * do `AppShell` e o `KitDefaults` vencem). Sem ele, o do provider de fora.
   */
  display?: { mobileBreakpoint?: KitBreakpoint };
  /**
   * Configuração do `Toaster` que o provider da raiz monta (`position`,
   * `duration` etc.; padrão `{}`). `false` não monta: o app monta o dele. Um
   * `<Toaster />` do app dentro do provider não desenha nada e avisa no
   * console. Ignorada no provider aninhado.
   */
  toaster?: ToasterProps | false;
  /**
   * A configuração do app escrita uma vez, de `createKit`. Cada chave dela
   * vale como a prop solta de mesmo nome, que a vence; a troca feita por
   * `useKitConfig().updateConfig` vence as duas (e é descartada quando muda o
   * valor-base efetivo da chave: a prop solta, ou o `kit` quando não há prop). As chaves visuais (`brand`, `radius`…)
   * só valem no provider da raiz; no aninhado avisam e são ignoradas.
   */
  kit?: KitConfig;
  /**
   * Chamada pelo `updateConfig` e pelo `resetConfig` quando há chave trocada
   * (patch vazio e reset sem trocas não chamam), com a config em vigor e as
   * chaves trocadas. Não é chamada quando uma prop muda. A troca de uma chave
   * é descartada quando muda o valor-base efetivo dela (a prop solta, ou o
   * `kit` quando não há prop).
   */
  onConfigChange?: (config: KitConfig, changed: ReadonlyArray<keyof KitConfig>) => void;
  /**
   * Como o kit lê e grava as preferências da pessoa (tema, tamanho do texto e
   * densidade): chave de armazenamento, padrões, forma controlada e
   * `onChange`. Vence `kit.preferences`. Só vale no provider da raiz.
   */
  preferences?: KitPreferencesConfig;
  /**
   * O `nonce` da requisição (CSP com `script-src 'nonce-…'`). Chega aos
   * scripts do Base UI e ao `KitScript` de dentro do provider; os `<style>` do
   * Base UI ficam desligados (a regra vem no `theme.css`). Só vale no provider
   * da raiz: o aninhado herda. Não entra no `createKit`, pois muda a cada
   * requisição. Não monte um `CSPProvider` do Base UI por fora: o do kit o
   * substitui.
   */
  nonce?: string;
  children: ReactNode;
}

/**
 * A fronteira do kit com o app: os textos, o tipo de link, o locale, os
 * ícones e o tema.
 * Monte uma vez na raiz do app. Sem provider, o kit usa os padrões (pt-BR e
 * `<a href>`). Drawer, BottomNav, List, Breadcrumbs e as ações com `href` (ActionBar,
 * ActionMenu, CommandPalette) desenham o link pelo `linkRenderer`.
 *
 * O tema vai como classe (`.light` ou `.dark`) no `<html>`; `useTheme` lê e
 * troca. Para a primeira pintura sair no tema, no tamanho, na densidade e na
 * marca certos, ponha o `KitScript` (de `lib/theme`), com a mesma config, no
 * `<head>`. Sob CSP, use o `nonce` ou o arquivo `kit-init.js`. O `themeScript()`
 * segue valendo, só para o tema.
 *
 * `kit` (de `createKit`) traz a config do app numa vez só; `preferences`
 * guarda as escolhas da pessoa; `useKitConfig()` troca a config em tempo de
 * execução e `onConfigChange` avisa o app de cada troca.
 *
 * Aninha: um `KitProvider` dentro de outro herda dele cada campo que não
 * passa (mensagens e ícones chave a chave) e vale só na própria subárvore,
 * como um quadro em outro locale. O tema continua o do app (ver `theme`).
 *
 * Monta também o host do `confirm()`, só no provider da raiz (como o tema): o
 * `confirm()` usa as mensagens e os ícones dele. Sem provider, `confirm()`
 * rejeita. O `Toaster` também é montado aqui, só na raiz (configure por
 * `toaster`; `false` não monta). E monta o provider das dicas: os `Tooltip`
 * de dentro formam um grupo (depois de uma dica abrir, a vizinha abre sem
 * atraso). Os objetos (`messages`, `icons`, `defaults`,
 * `display`, `toaster`) podem ir inline, desde que não tragam função inline
 * (mensagem-função, callback): essas, e o `linkRenderer`, passe estáveis.
 */
export function KitProvider({
  messages: messagesProp,
  linkRenderer,
  locale: localeProp,
  dateLocale: dateLocaleProp,
  currency: currencyProp,
  theme,
  themeStorageKey,
  defaults: defaultsProp,
  icons: iconsProp,
  currentPath,
  display: displayProp,
  toaster: toasterProp,
  kit,
  onConfigChange,
  preferences: preferencesProp,
  nonce,
  children,
}: KitProviderProps) {
  // Aninhado, o ponto de partida é o provider de fora; na raiz, os padrões.
  const base = useContext(KitContext) ?? defaultKit;
  // O tema é do app: só o provider da raiz guarda a escolha e escreve no
  // `<html>`. O aninhado reusa o tema de fora (e ignora `theme` e
  // `themeStorageKey`).
  const parentTheme = useOptionalTheme();
  const isRoot = !parentTheme;
  if (!isRoot && nonce !== undefined) {
    warnOnce("KitProvider: `nonce` só vale no provider da raiz; o aninhado o ignora.");
  }
  // A config em vigor por chave: troca do `updateConfig` > prop solta > `kit`.
  const configState = useKitConfigState({
    kit,
    props: {
      locale: localeProp,
      dateLocale: dateLocaleProp,
      currency: currencyProp,
      messages: messagesProp,
      icons: iconsProp,
      defaults: defaultsProp,
      display: displayProp,
      toaster: toasterProp,
      preferences: preferencesProp,
    },
    onConfigChange,
    isRoot,
  });
  const effective = configState.config;
  // Objetos passados inline e iguais não recriam o contexto do kit.
  const messages = useShallowStable(effective.messages);
  const icons = useShallowStable(effective.icons);
  const defaults = useShallowStable(effective.defaults);
  const display = useShallowStable(effective.display);
  const toaster = useShallowStable(effective.toaster ?? noToaster);
  const { locale, dateLocale, currency } = effective;
  // A densidade global do provider da raiz vai ao `<html>` (CSS), não ao React:
  // sai do `defaults` e entra na config visual, onde a `density` da config vence.
  // O aninhado mantém a dele nos padrões do React.
  const { reactDefaults, rootDensity } = useMemo(() => {
    const globalDensity = defaults?.global?.density;
    if (!isRoot || globalDensity === undefined) {
      return { reactDefaults: defaults, rootDensity: undefined };
    }
    const { density: _density, ...global } = defaults?.global ?? {};
    return { reactDefaults: { ...defaults, global }, rootDensity: globalDensity };
  }, [defaults, isRoot]);
  const visual = useShallowStable<KitVisualConfig>(
    rootDensity === undefined || configState.visual.density !== undefined
      ? configState.visual
      : { ...configState.visual, density: rootDensity },
  );
  const mobileBreakpoint = display?.mobileBreakpoint;
  const value = useMemo<KitContextValue>(() => {
    const resolved = resolveMessages(base, locale, messages);
    return {
      messages: resolved.messages,
      messagesByLocale: resolved.byLocale,
      linkRenderer: linkRenderer ?? base.linkRenderer,
      locale: locale ?? base.locale,
      // O calendário de fora não vale para outro locale: o de dentro recalcula.
      dateLocale:
        dateLocale ??
        (locale === undefined || locale === base.locale ? base.dateLocale : undefined),
      currency: currency ?? base.currency,
      icons: mergeDefined(base.icons, icons && withoutIconSize(icons)),
      display: { mobileBreakpoint: mobileBreakpoint ?? base.display.mobileBreakpoint },
    };
  }, [base, messages, linkRenderer, locale, dateLocale, currency, icons, mobileBreakpoint]);
  // A rota fica num contexto próprio, fora do valor acima: trocar de página
  // renderiza de novo só quem lê a rota (`useCurrentPath`), não toda peça do kit.
  const parentPath = useContext(CurrentPathContext);
  const resolvedPath = currentPath ?? parentPath;
  const mountsToaster = isRoot && toaster !== false;
  const inheritedToaster = useContext(ToasterMountedContext);
  const content = (
    // Os padrões do provider são o nível mais externo: todo `KitDefaults` da
    // árvore fica dentro deles e os vence. Sempre montado (vazio sem
    // `defaults`), para a árvore não mudar de forma e remontar o app quando
    // `defaults` aparece ou some.
    <KitDefaults value={reactDefaults ?? noDefaults}>
      {/* O host do Toaster vem antes dos filhos: ele assina os toasts num
          efeito, e o efeito do filho (que roda antes do dos irmãos seguintes)
          pode disparar um `toast()` na montagem. */}
      {isRoot && toaster !== false && <ToasterHost {...toaster} />}
      {/* Host do confirm(): um só, na raiz, como o tema; o aninhado não monta
          outro. Vem antes dos filhos pelo mesmo motivo do Toaster: um
          `confirm()` no efeito de montagem de um filho precisa achar o host
          já registrado. Fica dentro dos padrões para os botões do confirm()
          seguirem `defaults` (ex.: `global.rounded`). */}
      {isRoot && <ConfirmHost />}
      {/* Host do `ActionConfig.dialog`: um só, na raiz, como o do confirm(). */}
      {isRoot && <ActionDialogHost />}
      {/* Host do `openFormDialog()`: um só, na raiz; nada é desenhado até a primeira abertura. */}
      {isRoot && <FormDialogHost />}
      {/* Regiões vivas do useAnnounce(): únicas, na raiz, antes dos filhos para
          existirem no primeiro anúncio. */}
      {isRoot && <AnnouncerHost />}
      {/* Um `<Toaster />` do app dentro do provider se cala e avisa. */}
      <ToasterMountedContext.Provider value={mountsToaster || inheritedToaster}>
        {/* O provider das dicas: as do app formam um grupo (a vizinha abre
            sem atraso), com o `delay` da chave `Tooltip` dos padrões. O
            aninhado monta sempre um grupo próprio, com o atraso dele. */}
        <TooltipGroup>{children}</TooltipGroup>
      </ToasterMountedContext.Provider>
    </KitDefaults>
  );
  return (
    <KitContext.Provider value={value}>
      <CurrentPathContext.Provider value={resolvedPath}>
        <KitConfigProvider value={configState.value}>
          {isRoot ? (
            <VisualConfigProvider value={visual}>
              <AppPreferences
                config={effective.preferences ?? noPreferences}
                visual={visual}
                mobileBreakpoint={mobileBreakpoint}
                theme={theme}
                themeStorageKey={themeStorageKey}
              >
                {/* Raiz: o `nonce` e os `<style>` do Base UI desligados (a regra está no theme.css). */}
                <CSPProvider nonce={nonce} disableStyleElements>
                  <KitNonceContext.Provider value={nonce}>{content}</KitNonceContext.Provider>
                </CSPProvider>
              </AppPreferences>
            </VisualConfigProvider>
          ) : (
            // O aninhado não monta o contexto visual: herda o da raiz.
            content
          )}
        </KitConfigProvider>
      </CurrentPathContext.Provider>
    </KitContext.Provider>
  );
}

// As preferências da pessoa e o tema (que passa por elas): só na raiz.
function AppPreferences(props: {
  config: KitPreferencesConfig;
  visual: KitVisualConfig;
  mobileBreakpoint: KitBreakpoint | undefined;
  theme: KitTheme | undefined;
  themeStorageKey: string | null | undefined;
  children: ReactNode;
}) {
  const state = usePreferencesState(props.config, props.theme, props.themeStorageKey);
  useRootState(props.visual, props.mobileBreakpoint, state.preferences);
  return (
    <PreferencesProvider value={state}>
      <ThemeProvider value={state.themeValue}>{props.children}</ThemeProvider>
    </PreferencesProvider>
  );
}

// Escreve a config visual e as preferências no `<html>` (variáveis e atributos)
// por uma camada (`lib/root-layers.ts`): a chave que sai devolve o valor de
// antes do kit (o do app, ou ausente se foi o script que escreveu), e duas
// raízes compõem (vale a última montada). A classe do tema fica com o
// `ThemeProvider`, que já a escreve antes da pintura: este efeito não passa
// `theme` ao resolvedor.
function useRootState(
  visual: KitVisualConfig,
  mobileBreakpoint: KitBreakpoint | undefined,
  preferences: { size?: KitSize; density?: KitDensity },
) {
  const layer = useRef<RootLayer | null>(null);
  const { size, density } = preferences;
  // Reivindica antes de escrever: efeitos do mesmo componente rodam na ordem.
  useLayoutEffect(() => {
    const claimed = claimRootLayer("KitProvider", { consumeInit: true });
    layer.current = claimed;
    // Só conta quem está montado agora: montagens em sequência (StrictMode,
    // remontagem) soltam a camada antes, e não avisam.
    if (countRootLayers("KitProvider") > 1 && !concurrentRootLayersAllowed("KitProvider")) {
      warnOnce(
        "KitProvider: dois `KitProvider` raiz no mesmo documento: só o último montado vale no " +
          "`<html>`; aninhe-os ou use `ThemeScope`.",
      );
    }
    return () => {
      claimed.release();
      layer.current = null;
    };
  }, []);
  useLayoutEffect(() => {
    layer.current?.apply(resolveRootState({ config: visual, mobileBreakpoint, size, density }));
  }, [visual, mobileBreakpoint, size, density]);
}

// Mensagens e ícones: chave passada como `undefined` não apaga o padrão; só
// entram as chaves com valor. Chave fora do padrão (só possível com cast) é
// ignorada: as chaves vêm do próprio padrão, que é o objeto completo.
function mergeDefined<T extends object>(base: T, patch: Partial<T> | undefined): T {
  const merged: T = { ...base };
  if (!patch) return merged;
  for (const key of Object.keys(base) as Array<keyof T>) {
    copyDefined(merged, patch, key);
  }
  return merged;
}

function copyDefined<T, K extends keyof T>(target: T, source: Partial<T>, key: K): void {
  const value = source[key];
  if (value !== undefined) target[key] = value as T[K];
}

/**
 * As mensagens, o renderer de link, o locale, a moeda e os ícones em vigor
 * (os do provider ou os padrões). Para formatar, use `useFormat`; para a rota,
 * `useCurrentPath` (fora daqui, para a troca de página não renderizar de novo
 * toda peça que lê o kit).
 */
export function useKit(): KitContextValue {
  return useContext(KitContext) ?? defaultKit;
}
