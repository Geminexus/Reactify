import { Button } from "@geminexus/reactify/components/actions/button/button";
import {
  CommandPalette,
  type CommandGroupConfig,
  type CommandItemConfig,
} from "@geminexus/reactify/components/navigation/command-palette/command-palette";
import { useFormat } from "@geminexus/reactify/helpers";
import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import { Kbd } from "@geminexus/reactify/primitives/kbd";
import {
  BracesIcon,
  CircleAlertIcon,
  ComponentIcon,
  FileTextIcon,
  LayoutGridIcon,
  SearchIcon,
} from "lucide-react";
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

import { useSiteLocale, type SiteMessages } from "../i18n";
import { pathFor } from "../lib/locale";
import { buildNav, sectionIds } from "../lib/nav";
import { contentEntries } from "./content";
import {
  groupHits,
  relevantResults,
  topResults,
  type ExcerptPart,
  type PagefindResultData,
} from "./search-results";

// ── Pagefind ───────────────────────────────────────────────────────────────

/** O pedaço da API do Pagefind (`pagefind.js`, gerado no build) que a busca usa. */
interface Pagefind {
  options: (options: Record<string, unknown>) => Promise<void>;
  init: () => Promise<void> | void;
  debouncedSearch: (
    query: string,
    options?: Record<string, unknown>,
    debounceMs?: number,
  ) => Promise<{ results: { data: () => Promise<PagefindResultData> }[] } | null>;
}

let pagefind: Promise<Pagefind> | undefined;

/**
 * O índice da busca, carregado só quando a paleta abre (fica fora do bundle
 * da página): o `pagefind.js` que o build grava em `build/client/pagefind/`,
 * na base do site. Falhou, a próxima abertura tenta de novo.
 */
function loadPagefind(): Promise<Pagefind> {
  pagefind ??= import(/* @vite-ignore */ `${import.meta.env.BASE_URL}pagefind/pagefind.js`)
    .then(async (module: Pagefind) => {
      // `baseUrl: "/"`: os endereços saem sem a base (o `Link` do router a soma);
      // sem isso o Pagefind põe a base de onde o `pagefind.js` veio.
      await module.options({ baseUrl: "/", excerptLength: 16 });
      await module.init();
      return module;
    })
    .catch((error: unknown) => {
      pagefind = undefined;
      throw error;
    });
  return pagefind;
}

// Quantos resultados a paleta mostra: o resto pede uma busca mais precisa.
const MAX_RESULTS = 12;
// Quantos ela lê do índice antes do corte: a página de título igual ao termo
// que o Pagefind pôs depois do 12º (atrás das páginas curtas) ainda entra.
const FETCH_RESULTS = 48;

type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  /** `query`: o termo que deu estes resultados (o anúncio o repete). */
  | { status: "done"; query: string; results: PagefindResultData[] };

/**
 * A busca no índice a cada mudança do texto (com espera curta entre teclas).
 * Enquanto a próxima não chega, a anterior continua à vista.
 */
function usePagefindSearch(query: string): SearchState {
  const [state, setState] = useState<SearchState>({ status: "idle" });
  const trimmed = query.trim();
  useEffect(() => {
    if (import.meta.env.DEV || trimmed === "") return;
    let current = true;
    setState((previous) => (previous.status === "done" ? previous : { status: "loading" }));
    loadPagefind()
      .then((index) => index.debouncedSearch(trimmed, {}, 150))
      .then(async (search) => {
        // `null`: uma tecla depois desta já pediu outra busca.
        if (!search || !current) return;
        const fetched = await Promise.all(
          search.results.slice(0, FETCH_RESULTS).map((result) => result.data()),
        );
        const results = topResults(relevantResults(fetched, trimmed), trimmed, MAX_RESULTS);
        if (current) setState({ status: "done", query: trimmed, results });
      })
      .catch(() => {
        if (current) setState({ status: "error" });
      });
    return () => {
      current = false;
    };
  }, [trimmed]);
  return trimmed === "" ? { status: "idle" } : state;
}

// ── atalho por plataforma ──────────────────────────────────────────────────

const noSubscribe = () => () => {};
const isApple = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

/** `⌘ K` no macOS e no iOS, `Ctrl K` no resto (e no HTML do build, antes de hidratar). */
function useShortcutLabel(messages: SiteMessages): string {
  const apple = useSyncExternalStore(noSubscribe, isApple, () => false);
  return apple ? messages.searchShortcutMac : messages.searchShortcut;
}

// ── grupos da paleta ───────────────────────────────────────────────────────

function Excerpt({ parts }: { parts: ExcerptPart[] }) {
  return parts.map((part, index) =>
    part.mark ? (
      <mark key={index} className="bg-transparent font-semibold text-foreground">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
}

const sectionIcon = (section: string): ReactNode => {
  if (section === "api") return <BracesIcon aria-hidden />;
  if (section === "componentes") return <ComponentIcon aria-hidden />;
  return <FileTextIcon aria-hidden />;
};

// O aviso do topo (busca indisponível): um item desabilitado, com o motivo embaixo.
function notice(group: string, label: string, reason: string): CommandGroupConfig {
  return {
    id: "notice",
    label: group,
    items: [
      {
        id: "notice",
        label,
        disabled: reason,
        icon: <CircleAlertIcon aria-hidden />,
        onSelect: () => {},
      },
    ],
  };
}

/**
 * Os grupos da paleta para o estado da busca: sem texto, as seções do site;
 * com resultado, um grupo por seção; sem nada achado, o aviso e o link para
 * todos os componentes. No dev (sem índice) e na falha, o aviso no topo.
 */
function useGroups(state: SearchState): CommandGroupConfig[] {
  const { locale, messages } = useSiteLocale();
  const text = messages.searchPalette;
  const allComponents: CommandItemConfig = useMemo(
    () => ({
      id: "all-components",
      label: text.allComponents,
      // A página "Todos os componentes" mora no índice da seção.
      href: pathFor("componentes", locale),
      icon: <LayoutGridIcon aria-hidden />,
    }),
    [locale, text],
  );
  const start: CommandGroupConfig = useMemo(() => {
    const sections = buildNav(contentEntries, locale).filter(
      (section) => section.id !== "componentes",
    );
    return {
      id: "start",
      label: text.start,
      items: [
        ...sections.map((section) => ({
          id: `section-${section.id}`,
          label: messages.sections[section.id],
          href: section.groups[0].links[0].href,
          icon: <FileTextIcon aria-hidden />,
        })),
        allComponents,
      ],
    };
  }, [locale, messages, text, allComponents]);

  if (import.meta.env.DEV) {
    return [notice(text.unavailable, text.devOnly, text.devOnlyReason), start];
  }
  if (state.status === "idle") return [start];
  if (state.status === "error") {
    return [notice(text.unavailable, text.failed, text.failedReason), start];
  }
  if (state.status === "loading") return [];
  if (state.results.length === 0) {
    return [{ id: "empty", label: text.noResults, items: [allComponents] }];
  }
  return groupHits(state.results, [...sectionIds, "api"]).map((group) => ({
    id: `results-${group.section}`,
    label:
      group.section === "api"
        ? text.apiGroup
        : (messages.sections[group.section as keyof SiteMessages["sections"]] ?? messages.siteName),
    items: group.hits.map((hit) => ({
      id: hit.path,
      label: hit.title,
      description: <Excerpt parts={hit.excerpt} />,
      href: hit.path,
      icon: sectionIcon(group.section),
    })),
  }));
}

// ── a busca ─────────────────────────────────────────────────────────────────

/**
 * A busca da doc: o botão na barra do topo (campo largo a partir de `md`, só
 * o ícone no celular) e a `CommandPalette` do kit, aberta por ele ou por
 * Ctrl/⌘ K. O índice é o do Pagefind, gerado no build e carregado ao abrir;
 * no `docs:up` não há índice, e a paleta avisa.
 */
export function Search() {
  const { messages } = useSiteLocale();
  const text = messages.searchPalette;
  const shortcut = useShortcutLabel(messages);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const state = usePagefindSearch(query);
  const groups = useGroups(state);
  // O dicionário do kit fala de "ações"; aqui o diálogo é a busca da doc.
  const paletteMessages = useMemo(
    () => ({ commandPaletteTitle: text.title, commandPaletteDescription: text.description }),
    [text],
  );

  // Começa a baixar o índice ao abrir: a primeira busca não espera por ele.
  useEffect(() => {
    if (open && !import.meta.env.DEV) loadPagefind().catch(() => {});
  }, [open]);

  const { formatCount } = useFormat();
  const announcement = (total: number, query: string) =>
    text.resultsCount(total, formatCount(total), query);
  const openSearch = () => setOpen(true);
  return (
    <>
      <Button
        variant="outlined"
        color="neutral"
        prependIcon={<SearchIcon aria-hidden />}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={openSearch}
        className="hidden w-80 max-w-full justify-start font-normal text-muted-foreground md:inline-flex"
      >
        {messages.search}
        <Kbd aria-hidden className="ms-auto">
          {shortcut}
        </Kbd>
      </Button>
      <Button
        size="icon"
        variant="text"
        aria-label={messages.search}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K Meta+K"
        onClick={openSearch}
        className="md:hidden"
      >
        <SearchIcon aria-hidden />
      </Button>
      <KitProvider messages={paletteMessages}>
        <CommandPalette
          open={open}
          onOpenChange={setOpen}
          groups={groups}
          filter={false}
          onSearchChange={setQuery}
          loading={state.status === "loading"}
          placeholder={text.placeholder}
          classNames={{
            // No desktop cabem mais resultados; o trecho fica em duas linhas.
            list: "md:max-h-[min(28rem,60vh)]",
            item: "[&_[data-slot=list-item-description]]:line-clamp-2",
          }}
        />
      </KitProvider>
      {/* O cmdk anuncia só a opção ativa: o total (ou "Nada encontrado") vai
          por esta região, fora do diálogo (a paleta não tem lugar para ela).
          O `aria-live` explícito a mantém fora do `aria-hidden` que o Base UI
          põe no resto da página com a paleta aberta (ele poupa `[aria-live]`;
          o live implícito do `role="status"` não conta). A região dentro da
          paleta do kit segue como melhoria da Entrega 10. */}
      <span role="status" aria-live="polite" className="sr-only">
        {open && state.status === "done" ? announcement(state.results.length, state.query) : ""}
      </span>
    </>
  );
}
