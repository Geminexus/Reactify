import { Breadcrumbs, breadcrumbsParts } from "@geminexus/reactify";
import { HouseIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import catalogo from "../../../examples/breadcrumbs/catalogo.ts?raw";
import comIcones from "../../../examples/breadcrumbs/com-icones.example.tsx?raw";
import navegarPelaTrilha from "../../../examples/breadcrumbs/navegar-pela-trilha.example.tsx?raw";
import nivelSemLink from "../../../examples/breadcrumbs/nivel-sem-link.example.tsx?raw";
import propsPorNivel from "../../../examples/breadcrumbs/props-por-nivel.example.tsx?raw";
import recolhida from "../../../examples/breadcrumbs/recolhida.example.tsx?raw";
import separador from "../../../examples/breadcrumbs/separador.example.tsx?raw";
import textosLongos from "../../../examples/breadcrumbs/textos-longos.example.tsx?raw";
import { productTrail } from "../../../examples/breadcrumbs/trilhas";
import trilhas from "../../../examples/breadcrumbs/trilhas.ts?raw";

// O Uso desenha a trilha do produto; o código traz as props fixas e as dos controles.
function UsageTrail(props: { maxItems?: number }) {
  return <Breadcrumbs {...props} items={productTrail} />;
}

export default defineComponentDoc({
  name: "Breadcrumbs",
  slug: "breadcrumbs",
  category: "navegacao",
  summary:
    "A trilha até a página atual, a partir de links prontos. Recolhe o meio num menu quando é longa e mostra o nome inteiro do nível cortado.",
  thumbnail: (
    <Breadcrumbs
      items={[
        { label: "Clientes", href: "/clientes" },
        { label: "Mercado Central", href: "/clientes/mercado-central" },
        { label: "Pedido PED-1042" },
      ]}
    />
  ),
  thumbnailScale: 0.65,
  usage: {
    component: UsageTrail,
    codeProps: { items: "productTrail" },
    controls: [
      {
        prop: "maxItems",
        kind: "switch",
        label: "maxItems={4}",
        on: { value: 4, code: "4" },
      },
    ],
  },
  api: ["Breadcrumbs"],
  anatomy: {
    parts: breadcrumbsParts,
    labels: {
      list: "Lista",
      item: "Nível",
      link: "Nível com link",
      current: "Página atual",
      separator: "Separador",
      icon: "Ícone do nível",
      ellipsis: "Botão dos níveis ocultos (…)",
    },
    render: (classNames) => (
      <Breadcrumbs
        maxItems={3}
        classNames={classNames}
        items={[
          { label: "Início", href: "/inicio", icon: <HouseIcon aria-hidden /> },
          { label: "Clientes", href: "/clientes" },
          { label: "Mercado Central", href: "/clientes/mercado-central" },
          { label: "Pedido PED-1042" },
        ]}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Trilha recolhida",
        text: "Com `maxItems`, ficam à vista o primeiro nível, o botão `…` e os últimos `maxItems - 1`; o botão abre um menu com os links do meio. O mínimo é 2.",
        example: exampleRef("breadcrumbs-recolhida", {
          "recolhida.tsx": recolhida,
          "trilhas.ts": trilhas,
        }),
      },
      {
        title: "Com ícones",
        text: "`icon` vai antes do rótulo, dentro do mesmo link. É decorativo: o nome acessível segue o `label`.",
        example: exampleRef("breadcrumbs-com-icones", { "com-icones.tsx": comIcones }),
      },
      {
        title: "Nível sem link",
        text: "Um nível do meio sem `href` (uma seção sem página própria) vira texto, sem hover nem cursor de link. O último nível é sempre a página atual e ignora o `href`.",
        example: exampleRef("breadcrumbs-nivel-sem-link", { "nivel-sem-link.tsx": nivelSemLink }),
      },
      {
        title: "Textos longos",
        text: "Cada nível com link corta em 192px; a página atual só corta quando não cabe na linha, e a trilha quebra antes de cortar. O nível cortado abre o nome inteiro num tooltip no mouse e no foco.",
        example: exampleRef("breadcrumbs-textos-longos", { "textos-longos.tsx": textosLongos }),
      },
      {
        title: "Rótulo em nó e props por nível",
        text: "`label` aceita um nó (ícone, selo); passe `textValue` para o nome acessível e a dica do corte. `itemProps(item, { index, current })` põe eventos, `data-*` e classe no elemento de cada nível (pré-carregar a rota no hover); o `aria-current` continua do kit.",
        example: exampleRef("breadcrumbs-props-por-nivel", {
          "props-por-nivel.tsx": propsPorNivel,
        }),
      },
    ],
    slots: [
      {
        title: "Separador",
        text: "O slot `separator` troca o separador entre os níveis; em função, recebe `{ index }` e o padrão. Para trocar em todo o kit, use `icons.separator` no `KitProvider`. O slot `level` troca o nível inteiro (link, página atual ou texto), recebe `{ item, index, current }` e `renderDefault` para embrulhar o do kit; os níveis do menu do `…` ficam fora.",
        example: exampleRef("breadcrumbs-separador", { "separador.tsx": separador }),
      },
    ],
    examples: [
      {
        title: "Navegar pela trilha",
        text: "Cada nível é o link do app: o `linkRenderer` do `KitProvider` desenha o `<a>` (no seu app, o `Link` do router). Entre numa seção e volte pela trilha.",
        example: exampleRef(
          "breadcrumbs-navegar-pela-trilha",
          { "navegar-pela-trilha.tsx": navegarPelaTrilha, "catalogo.ts": catalogo },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Passa pelos links da trilha e pelo botão `…`." },
      { keys: ["Enter", "Espaço"], action: "No botão `…`, abre o menu dos níveis ocultos." },
      { keys: ["Esc"], action: "Fecha o menu e devolve o foco ao `…`." },
    ],
    notes: [
      "A trilha é um `nav` com nome (“Trilha de navegação”, das `messages`).",
      'A página atual traz `aria-current="page"`; o nível do meio sem link não traz.',
      "O botão `…` diz quantos níveis esconde (“Mostrar 3 níveis ocultos”).",
    ],
  },
  related: ["Page", "Tabs"],
  whenToUse:
    "Use em hierarquias de dois ou mais níveis (cliente e pedido, seção e produto).\n\n- Na página de primeiro nível, não há para onde voltar: deixe sem trilha.\n- Para seções irmãs da mesma página, use as **Tabs**.",
});
