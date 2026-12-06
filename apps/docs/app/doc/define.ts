import type { ComponentType, ReactNode } from "react";

import { apiDocNames } from "../api/api-doc";
import { exampleSource } from "../lib/example-source";
import type { TocItem } from "../lib/mdx-toc";
import type { ComponentGroupId } from "../lib/sections";
import type { AppHeight, ExampleWidth } from "../page/example-target";
import { exampleIdSet, loadExample } from "./examples";
import { primitiveAnchor } from "./primitive-family";

/** A categoria do componente no menu (V13). */
export type Category = ComponentGroupId;

/**
 * Um controle do playground de Uso. `initial` é o valor com que o
 * playground abre (sem ele, o padrão da API ou a primeira opção); o código
 * mostra só o que difere do padrão da API.
 */
export type PlaygroundControl =
  /**
   * Segmentos, um por opção (`variant`, `density`). `code: false`: o controle
   * vale só no preview e o código não escreve a prop (o estado de uma busca,
   * que no app vem de `query` e não cabe num controle).
   */
  | {
      prop: string;
      kind: "segment";
      options: readonly string[];
      initial?: string;
      label?: string;
      code?: false;
      /**
       * O valor inicial é o padrão real da peça, que a API não traz (vem do
       * contexto ou de um `config`): o código do guia do agente omite a prop.
       */
      initialIsDefault?: true;
    }
  /** Segmentos com a amostra da cor (`color`): tom do kit ou cor CSS. */
  | { prop: string; kind: "color"; options: readonly string[]; initial?: string; label?: string }
  /**
   * Chave liga/desliga. Ligada, a prop recebe `on.value` (padrão `true`), e o
   * código mostra `on.code` quando o valor é JSX (`<CheckIcon aria-hidden />`).
   */
  | {
      prop: string;
      kind: "switch";
      initial?: boolean;
      label?: string;
      on?: { value: unknown; code?: string };
    };

/**
 * Um exemplo: o módulo que o desenha e os arquivos que o leitor vê e copia.
 * Monte-o com `exampleRef`, que confere os imports e tira o embrulho; o
 * `defineComponentDoc` confere de novo os montados à mão.
 */
export interface ExampleRef {
  /** `<slug>-<nome>`, de `examples/<slug>/<nome>.example.tsx`; é a rota `/_exemplo/<id>`. */
  id: string;
  load: () => Promise<{ default: ComponentType }>;
  /** O primeiro é o exemplo; os outros, arquivos dele (dados, peças). */
  files: { name: string; source: string }[];
  /**
   * `inline` (padrão): centrado; `wide`: largura do conteúdo; `app`: altura
   * de tela (casca), sempre no `iframe`, com os breakpoints do quadro.
   */
  layout?: "inline" | "wide" | "app";
  /**
   * A largura com que a moldura abre: `"mobile"` (Celular, 390 px),
   * `"tablet"` (Tablet, 820 px) ou `"desktop"` (Desktop, a largura da
   * coluna). São os nomes da barra, que continua trocando; abaixo de `md`, o
   * quadro ocupa a coluna. Padrão `"desktop"`.
   */
  width?: ExampleWidth;
  /**
   * Só no `layout: "app"`: `"fill"` (padrão) dá ao quadro a altura de tela
   * (640 px), para a casca (`AppShell`) e a tela que rola por dentro (raiz
   * com `h-full`); `"content"` vai até o conteúdo, com teto de 640 px, e rola
   * o que passar (uma `Page` solta, um formulário).
   */
  height?: AppHeight;
}

/** O que o `exampleRef` aceita além dos arquivos: o layout, ou ele, a largura inicial e a altura do app. */
export type ExampleRefOptions =
  | ExampleRef["layout"]
  | { layout?: ExampleRef["layout"]; width?: ExampleWidth; height?: AppHeight };

/** Uma subseção do Guia: título, uma frase (Markdown em linha) e o exemplo. */
export interface DocSection {
  title: string;
  text: string;
  example: ExampleRef;
}

/**
 * Uma peça a mais documentada na página: o `ListItem` na `List`, cada campo
 * numa família de campos. Ganha título `###`, a âncora `primitiveAnchor(name)`
 * e o link para a API.
 */
export interface MemberDoc {
  /** Texto literal: o nome que o kit exporta, com `ApiDoc` (`/api/<Nome>`). */
  name: string;
  /** Uma frase, Markdown em linha. */
  text: string;
  example: ExampleRef;
  /**
   * A miniatura própria em "Todos os componentes" (como a do `ComponentDoc`);
   * sem ela, o cartão do membro usa a da página.
   */
  thumbnail?: ReactNode;
  /** O teto da escala da miniatura própria (ela encolhe até caber no quadro); padrão 1. */
  thumbnailScale?: number;
}

/**
 * A página de um componente, desenhada pelo `ComponentDocPage` na ordem fixa
 * Uso → API → Anatomia → Peças → Guia → Acessibilidade → Veja também.
 * `name`, `slug`, `category`, `summary`, `title` e o `name` de cada membro
 * são texto literal no arquivo: o menu os lê sem executá-lo.
 */
export interface ComponentDoc {
  name: string;
  /** Título da página quando ela documenta uma família ("Campos de texto"); padrão: `name`. Literal. */
  title?: string;
  slug: string;
  category: Category;
  /** Uma frase, Markdown em linha. */
  summary: string;
  /**
   * A miniatura do cartão em "Todos os componentes": a peça viva, em tamanho
   * real e com dados plausíveis, que o catálogo reduz até caber num quadro
   * de 132 px de altura (com `thumbnailScale` de teto), inerte e no tema do
   * site. Sai em HTML na pré-renderização: o doc não vai para o navegador do
   * catálogo. Sem link
   * (`href`): o cartão já é um. Obrigatória: o build reprova a página sem ela.
   */
  thumbnail: ReactNode;
  /**
   * O teto da escala da miniatura. O catálogo mede a peça e o quadro (cerca de
   * 240 × 132 px no cartão em coluna; no celular, metade do teto) e reduz a
   * peça até caber; o teto só impede que a peça pequena cresça demais.
   * Padrão 1.
   */
  thumbnailScale?: number;
  /**
   * O playground de Uso. `layout: "app"` desenha a peça na moldura de app
   * (640 px de altura, na largura toda) com os controles numa faixa embaixo:
   * para a casca, que fica estreita demais ao lado do painel de opções.
   */
  usage: {
    component: ComponentType<never>;
    controls: PlaygroundControl[];
    children?: string;
    layout?: "app";
    /**
     * As props fixas do preview, em código, antes das dos controles
     * (`{ nav: "navegacao", appBar: "<AppBar brand={<Marca />} />" }`): o
     * código copiado desenha o mesmo que o preview.
     */
    codeProps?: Record<string, string>;
  };
  /**
   * Nomes de `ApiDoc` (`Button`, `ButtonToggle`), cada um com a página
   * `/api/<Nome>`. Os membros entram aqui também.
   */
  api: string[];
  /** Peças a mais, cada uma com título `###` e âncora `primitiveAnchor(name)`. */
  members?: MemberDoc[];
  /** Peças com página que valem a visita ("Veja também", no fim). */
  related?: string[];
  /**
   * `parts` vem do `<nome>Parts` do kit; `render` desenha a peça com as
   * classes recebidas; `labels` dá o nome de cada parte em palavras na
   * legenda (`root` é a raiz), traduzido com o doc.
   */
  anatomy?: {
    parts: readonly string[];
    render: (classNames: Record<string, string>) => ReactNode;
    labels?: Partial<Record<string, string>>;
    /** A largura de layout da peça, em px (sem ela, a peça com `@container` ocupa o quadro). */
    width?: number;
  };
  guide: {
    props: DocSection[];
    events?: DocSection[];
    slots?: DocSection[];
    examples: DocSection[];
  };
  a11y: { keys?: { keys: string[]; action: string }[]; notes: string[] };
  /** Markdown; sempre recolhido. */
  whenToUse?: string;
  /**
   * O que a página dá ao guia do agente (`/guia-do-agente.md` e o `AGENTS.md`
   * do pacote) além do Uso. `usage`: o código do exemplo mínimo no lugar do
   * Uso, quando o Uso desenha outra coisa; `false` tira o exemplo (o host
   * que o `KitProvider` já monta). `extras`: as funções e classes públicas
   * sem página que esta página ensina (`toast`, `confirm`), cada uma com a
   * frase e o exemplo; o nome tem de sair da raiz do kit (o build confere).
   */
  agent?: {
    usage?: string | false;
    extras?: { name: string; text: string; usage: string }[];
  };
}

/**
 * Um `ExampleRef` a partir do id e dos fontes `?raw`: o `load` sai do
 * registro de `examples/` e cada fonte passa pelo `exampleSource` (lança
 * quando um import não funcionaria no app do leitor).
 *
 * @example
 * import acoes from "../../../examples/button/acoes-do-pedido.example.tsx?raw";
 * const acoesDoPedido = exampleRef("button-acoes-do-pedido", { "acoes-do-pedido.tsx": acoes });
 * // A casca aberta na largura do celular:
 * exampleRef("app-shell-celular", { "celular.tsx": celular }, { layout: "app", width: "mobile" });
 */
export function exampleRef(
  id: string,
  files: Record<string, string>,
  options?: ExampleRefOptions,
): ExampleRef {
  // A forma string (só o layout) é a assinatura antiga, mantida.
  const {
    layout,
    width = "desktop",
    height,
  } = typeof options === "object" ? options : { layout: options };
  return {
    id,
    load: () => loadExample(id),
    // Só o primeiro arquivo é o exemplo; os outros mantêm o `export default`.
    files: Object.entries(files).map(([name, raw], index) => ({
      name,
      source: exampleSource(raw, { entry: index === 0 }),
    })),
    layout,
    width,
    height: layout === "app" ? (height ?? "fill") : undefined,
  };
}

function examplesOf(doc: ComponentDoc): ExampleRef[] {
  const { props, events = [], slots = [], examples } = doc.guide;
  return [...(doc.members ?? []), ...props, ...events, ...slots, ...examples].map(
    (section) => section.example,
  );
}

// Os membros e o "Veja também": nome sem `ApiDoc` (o link iria a uma API que
// não existe), membro fora de `doc.api` (some da lista de APIs e do import do
// `.md`) e membro repetido ou igual ao `name` (duas seções na mesma âncora).
function checkMembersAndRelated(
  doc: ComponentDoc,
  where: string,
  apiNames: ReadonlySet<string>,
): void {
  const members = doc.members ?? [];
  if (apiNames.size > 0) {
    for (const member of members) {
      if (!apiNames.has(member.name)) {
        console.error(
          `${where}: o membro "${member.name}" não é uma peça do kit. Use o nome que o kit exporta, como em /api/<Nome>.`,
        );
      }
    }
    for (const name of doc.related ?? []) {
      if (!apiNames.has(name)) {
        console.error(
          `${where}: o related "${name}" não é uma peça do kit. Use o nome que o kit exporta, como em /api/<Nome>.`,
        );
      }
    }
  }
  const seen = new Set([doc.name]);
  for (const member of members) {
    if (seen.has(member.name)) {
      console.error(
        `${where}: o membro "${member.name}" está repetido na página. Deixe uma entrada só por peça (e não repita o \`name\`).`,
      );
    } else if (!doc.api.includes(member.name)) {
      console.error(
        `${where}: o membro "${member.name}" não está em \`api\`. Ponha-o na lista \`api\` da página, junto das outras peças.`,
      );
    }
    seen.add(member.name);
  }
}

export interface DocRegistrySources {
  /** Os nomes com `ApiDoc` gerado; vazio quando a API ainda não foi gerada. */
  apiNames: () => ReadonlySet<string>;
  /** Os ids de `examples/`. */
  exampleIds: () => ReadonlySet<string>;
}

/**
 * O registro dos docs: o `define` confere cada doc em dev e avisa por
 * `console.error`, dizendo como corrigir: `name` ou nome de `api` sem `ApiDoc`,
 * exemplo sem arquivo e dois componentes no mesmo `slug`. O mesmo doc de novo
 * (tradução, recarga no dev) não conta como repetido.
 */
export function createDocRegistry(sources: DocRegistrySources) {
  const owners = new Map<string, string>();
  function define(doc: ComponentDoc): ComponentDoc {
    if (!import.meta.env.DEV) return doc;
    const where = `defineComponentDoc("${doc.slug}")`;
    const apiNames = sources.apiNames();
    if (apiNames.size > 0) {
      // O catálogo liga a página à peça pelo `name`: errado, "Todos os
      // componentes" segue apontando para a API, sem a página.
      if (!apiNames.has(doc.name)) {
        console.error(
          `${where}: o name "${doc.name}" não é uma peça do kit. Use o nome que o kit exporta, como em /api/<Nome>.`,
        );
      }
      for (const name of doc.api) {
        if (!apiNames.has(name)) {
          console.error(
            `${where}: a API "${name}" não existe. Use o nome que o kit exporta, como em /api/<Nome> (os nomes vêm de scripts/build-api.mjs).`,
          );
        }
      }
    }
    checkMembersAndRelated(doc, where, apiNames);
    const exampleIds = sources.exampleIds();
    for (const example of examplesOf(doc)) {
      if (!exampleIds.has(example.id)) {
        console.error(
          `${where}: o exemplo "${example.id}" não tem arquivo. Crie examples/<slug>/<nome>.example.tsx (o id é "<slug>-<nome>").`,
        );
      }
      // Um `ExampleRef` montado à mão pula o `exampleRef`: o código que o
      // leitor copia passa pela mesma conferência dos imports.
      for (const file of example.files) {
        try {
          exampleSource(file.source, { entry: false });
        } catch (error) {
          console.error(`${where}: ${file.name}: ${(error as Error).message}`);
        }
      }
    }
    const owner = owners.get(doc.slug);
    if (owner !== undefined && owner !== doc.name) {
      console.error(
        `${where}: o slug "${doc.slug}" já é do ${owner}; o ${doc.name} precisa de outro slug (e do arquivo com o mesmo nome).`,
      );
    }
    owners.set(doc.slug, doc.name);
    return doc;
  }
  return { define };
}

const registry = createDocRegistry({ apiNames: apiDocNames, exampleIds: exampleIdSet });

/**
 * Declara a página de um componente (`content/<idioma>/componentes/<slug>.doc.ts`).
 * Devolve o próprio doc; em dev, confere o nome, a API, os exemplos e o slug.
 *
 * @example
 * export default defineComponentDoc({ name: "Chip", slug: "chip", category: "contencao", … });
 */
export function defineComponentDoc(doc: ComponentDoc): ComponentDoc {
  return registry.define(doc);
}

/** Os ids das seções da página: estáveis entre idiomas (são âncoras). */
export const docSectionIds = {
  usage: "usage",
  api: "api",
  anatomy: "anatomy",
  members: "members",
  guide: "guide",
  props: "props",
  events: "events",
  slots: "slots",
  examples: "examples",
  a11y: "accessibility",
  related: "related",
} as const;

export type DocSectionKey = keyof typeof docSectionIds;

/**
 * O sumário da página, na ordem fixa: a Anatomia só quando o doc a tem, as
 * Peças (com um item por membro) só quando há membros, cada grupo do Guia
 * só quando tem seção e o Veja também só quando há `related`.
 */
export function docToc(doc: ComponentDoc, titles: Record<DocSectionKey, string>): TocItem[] {
  const item = (key: DocSectionKey, level: 2 | 3): TocItem => ({
    id: docSectionIds[key],
    title: titles[key],
    level,
  });
  const groups = (["props", "events", "slots", "examples"] as const).filter(
    (key) => (doc.guide[key]?.length ?? 0) > 0,
  );
  const members = doc.members ?? [];
  return [
    item("usage", 2),
    item("api", 2),
    ...(doc.anatomy ? [item("anatomy", 2)] : []),
    ...(members.length > 0
      ? [
          item("members", 2),
          ...members.map((member): TocItem => ({
            id: primitiveAnchor(member.name),
            title: member.name,
            level: 3,
          })),
        ]
      : []),
    item("guide", 2),
    ...groups.map((key) => item(key, 3)),
    item("a11y", 2),
    ...((doc.related?.length ?? 0) > 0 ? [item("related", 2)] : []),
  ];
}
