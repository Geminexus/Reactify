import { createContext, useContext, useMemo, type ReactElement, type ReactNode } from "react";

// Import circular (kit-provider → confirm-dialog → dialog → kit-provider): seguro
// porque `useKit` e `KitContext` só são lidos no render; nunca no topo do módulo.
import { ConfirmHost } from "../components/feedback/confirm-dialog/confirm-dialog";
import { defaultMessages, type KitMessages } from "./messages";

/** O que o kit entrega ao link além do destino: a aparência e o estado. */
export interface LinkRenderProps {
  className?: string;
  "aria-current"?: "page";
  /** `-1` quando o link não é parada de Tab (o item da paleta é quem recebe a escolha). */
  tabIndex?: number;
}

/**
 * Desenha um link com o router do app (o kit não conhece rotas). Espalhe
 * `props` no elemento: elas trazem a classe e o `aria-current`. Devolva um
 * elemento só (o `<Link>` do router, um `<a>`): menus e trilhas o usam como
 * `render` e juntam nele os próprios atributos.
 */
export type LinkRenderer = (
  href: string,
  children: ReactNode,
  props: LinkRenderProps,
) => ReactElement;

/** Sem renderer: `<a href>` comum, que recarrega a página. */
const anchorLink: LinkRenderer = (href, children, props) => (
  <a href={href} {...props}>
    {children}
  </a>
);

export interface KitContextValue {
  messages: KitMessages;
  linkRenderer: LinkRenderer;
  /**
   * Locale das mensagens de validação e dos campos de número, de moeda, de
   * data e de arquivo dos formulários (o formato da data digitada e o idioma
   * do calendário; o tamanho do arquivo) e das datas nas pílulas de filtro. O
   * calendário conhece pt-BR, pt-PT, en-US, en e es, e outro locale faz o
   * campo de data falhar ao montar. As demais datas exibidas fora dos campos
   * (`formatDate`), os números exibidos fora dos campos (`formatNumber`) e a
   * ordenação da DataTable seguem fixos em pt-BR.
   */
  locale: string;
}

const defaultKit: KitContextValue = {
  messages: defaultMessages,
  linkRenderer: anchorLink,
  locale: "pt-BR",
};

const KitContext = createContext<KitContextValue>(defaultKit);

export interface KitProviderProps {
  /** Mensagens a trocar; as que faltam ficam no padrão pt-BR. */
  messages?: Partial<KitMessages>;
  /** Link do router do app; sem ele, `<a href>` comum. */
  linkRenderer?: LinkRenderer;
  /** Padrão "pt-BR". */
  locale?: string;
  children: ReactNode;
}

/**
 * A fronteira do kit com o app: os textos, o tipo de link e o locale. Monte
 * uma vez na raiz do app. Sem provider, o kit usa os padrões (pt-BR e
 * `<a href>`). AppShell, List, Breadcrumbs e as ações com `href` (ActionBar,
 * ActionMenu, CommandPalette) desenham o link pelo `linkRenderer`.
 *
 * Monta também o host do `confirm()`: sem provider, `confirm()` rejeita.
 */
export function KitProvider({
  messages,
  linkRenderer = anchorLink,
  locale = "pt-BR",
  children,
}: KitProviderProps) {
  const value = useMemo<KitContextValue>(
    () => ({ messages: mergeMessages(messages), linkRenderer, locale }),
    [messages, linkRenderer, locale],
  );
  return (
    <KitContext.Provider value={value}>
      {children}
      <ConfirmHost />
    </KitContext.Provider>
  );
}

// Chave passada como `undefined` não apaga a mensagem padrão: só entram as
// mensagens com valor.
function mergeMessages(messages: Partial<KitMessages> | undefined): KitMessages {
  const merged: KitMessages = { ...defaultMessages };
  if (!messages) return merged;
  // As chaves vêm do próprio `defaultMessages`, que é um `KitMessages` completo.
  for (const key of Object.keys(defaultMessages) as Array<keyof KitMessages>) {
    copyDefined(merged, messages, key);
  }
  return merged;
}

function copyDefined<K extends keyof KitMessages>(
  target: KitMessages,
  source: Partial<KitMessages>,
  key: K,
): void {
  const message = source[key];
  if (message !== undefined) target[key] = message;
}

/** As mensagens, o renderer de link e o locale em vigor (os do provider ou os padrões). */
export function useKit(): KitContextValue {
  return useContext(KitContext);
}
