import { BottomNav } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { AppDeExemplo, navegacao } from "../../../examples/bottom-nav/loja";
import loja from "../../../examples/bottom-nav/loja.tsx?raw";
import maisNaCasca from "../../../examples/bottom-nav/mais-na-casca.example.tsx?raw";

// O Uso desenha o pé de uma tela de celular, com a largura do aparelho: a caixa
// usa o respiro do quadro (`p-8`) como espaço (`-mx-8`). A barra é `fixed`, e o
// `contain-layout` a prende nesta caixa em vez da janela.
function BarraDoUso() {
  return (
    <div className="relative -mx-8 h-40 w-[calc(100%+var(--spacing)*16)] max-w-[390px] overflow-hidden rounded-lg border border-border bg-background contain-layout">
      <AppDeExemplo>{() => <BottomNav nav={navegacao} />}</AppDeExemplo>
    </div>
  );
}

export default defineComponentDoc({
  name: "BottomNav",
  slug: "bottom-nav",
  category: "casca",
  summary:
    "A navegação do celular: uma pílula fixa no pé da tela com os links, ações e grupos `mobile` da mesma config da Drawer.",
  // Na miniatura, a barra sai do `fixed` e fica no fluxo, com largura de celular.
  thumbnail: <BottomNav nav={navegacao} activeId="pedidos" className="static w-[24rem]" />,
  thumbnailScale: 0.6,
  usage: { component: BarraDoUso, controls: [], codeProps: { nav: "navegacao" } },
  api: ["BottomNav"],
  guide: {
    props: [
      {
        title: "No AppShell, com o Mais",
        text: "Na `mobileNav` do `AppShell`, a barra lê a `nav` da casca e aparece só abaixo do `mobileBreakpoint` (768px, `md`). Os links sem `mobile: true` ficam no botão Mais, que abre a drawer `start` e soma as pendências (`badge`) deles. Ação e grupo também entram na barra com `mobile: true`: a ação roda o `onSelect`, e o grupo abre o menu para cima. O item desabilitado com motivo segue focável e diz o motivo (mouse, foco e toque). `itemProps` põe eventos e `data-*` em cada item. O quadro abre na largura Celular.",
        example: exampleRef(
          "bottom-nav-mais-na-casca",
          { "mais-na-casca.tsx": maisNaCasca, "loja.tsx": loja },
          { layout: "app", width: "mobile" },
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    notes: [
      "A barra é um `nav` com nome (o `label`, ou “Navegação principal”).",
      'O item da página aberta traz `aria-current="page"`; a contagem entra no nome (“Pedidos, 3 pendentes”).',
      "Cada item tem pelo menos 44px de alvo de toque; o Mais diz que abre um diálogo (`aria-haspopup`).",
    ],
  },
  related: ["AppShell", "Drawer"],
  whenToUse:
    "Use na `mobileNav` do **AppShell**, com três a cinco destinos.\n\n- Para mais destinos, deixe os outros no Mais (a drawer).\n- No desktop, a navegação é a **Drawer**.",
});
