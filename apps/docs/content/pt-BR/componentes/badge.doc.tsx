import { Avatar, Badge, Button, badgeParts, type BadgeProps } from "@geminexus/reactify";
import { BellIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import barraDoApp from "../../../examples/badge/barra-do-app.example.tsx?raw";
import contagem from "../../../examples/badge/contagem.example.tsx?raw";
import cores from "../../../examples/badge/cores.example.tsx?raw";
import emLinha from "../../../examples/badge/em-linha.example.tsx?raw";
import ponto from "../../../examples/badge/ponto.example.tsx?raw";
import posicao from "../../../examples/badge/posicao.example.tsx?raw";

// O Uso desenha o selo sobre o sino; o código traz as props fixas e as dos controles.
function BellBadge(props: Omit<BadgeProps, "children">) {
  return (
    <Badge content={3} {...props}>
      <Button size="icon" variant="outlined" color="neutral" aria-label="Notificações">
        <BellIcon aria-hidden />
      </Button>
    </Badge>
  );
}

export default defineComponentDoc({
  name: "Badge",
  slug: "badge",
  category: "dados",
  summary:
    "Selo sobre o canto de um ícone, botão ou avatar: a contagem do que espera a pessoa, ou um ponto de novidade.",
  thumbnail: (
    <div className="flex items-center gap-8">
      <Badge content={3}>
        <Button size="icon" variant="outlined" color="neutral" aria-label="Notificações">
          <BellIcon aria-hidden />
        </Button>
      </Badge>
      <Badge dot color="success" size="lg" placement="bottom-end" overlap="circular">
        <Avatar name="Maria da Silva" size="lg" />
      </Badge>
    </div>
  ),
  usage: {
    component: BellBadge,
    codeProps: { content: "3" },
    children:
      '<Button size="icon" variant="outlined" color="neutral" aria-label="Notificações"><BellIcon aria-hidden /></Button>',
    controls: [
      {
        prop: "color",
        kind: "color",
        options: ["primary", "neutral", "success", "warning", "danger"],
        initial: "primary",
      },
      { prop: "variant", kind: "segment", options: ["flat", "tonal", "outlined"] },
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"] },
      {
        prop: "placement",
        kind: "segment",
        options: ["top-end", "top-start", "bottom-end", "bottom-start"],
      },
      { prop: "dot", kind: "switch" },
      { prop: "pulse", kind: "switch" },
      { prop: "invisible", kind: "switch" },
    ],
  },
  api: ["Badge"],
  anatomy: {
    parts: badgeParts,
    labels: { indicator: "Casa do selo (posição e anel)", content: "Selo (cor e texto)" },
    render: (classNames) => (
      <Badge content={3} size="lg" classNames={classNames}>
        <Button size="icon" variant="outlined" color="neutral" aria-label="Notificações">
          <BellIcon aria-hidden />
        </Button>
      </Badge>
    ),
  },
  guide: {
    props: [
      {
        title: "Contagem, teto e zero",
        text: 'Número em `content` é contagem: sai formatado pelo `locale`, para no `max` (padrão <ApiDefault of="Badge.max" />, "99+") e some no zero, animado; `showZero` mantém o zero à vista. Texto ou nó ("novo", um ícone) aparece como veio.',
        example: exampleRef("badge-contagem", { "contagem.tsx": contagem }),
      },
      {
        title: "Ponto",
        text: '`dot` troca o número por um ponto: há novidade, sem dizer quanta. `pulse` solta uma onda, só para o que pede atenção agora (parada no movimento reduzido). No avatar redondo, `placement="bottom-end"` com `overlap="circular"` dá o ponto de presença.',
        example: exampleRef("badge-ponto", { "ponto.tsx": ponto }),
      },
      {
        title: "Cor, estilo e tamanho",
        text: '`color` é um tom do kit ou uma cor CSS (padrão <ApiDefault of="Badge.color" />); `variant` vai do cheio (`flat`) ao `tonal` e ao `outlined`, e `size` tem três degraus. Guarde o `danger` para o que é erro ou urgência: contagem comum fica na primária ou no neutro.',
        example: exampleRef("badge-cores", { "cores.tsx": cores }),
      },
      {
        title: "Posição",
        text: '`placement` escolhe o canto. `overlap="circular"` leva o selo para cima da borda de um conteúdo redondo, em vez do canto da caixa; `offset` (px, ou `[horizontal, vertical]`) faz o ajuste fino: positivo entra no conteúdo, negativo sai (num botão de ícone sem moldura, `offset={6}` aproxima o selo do ícone). O selo de um dígito fica centrado no canto; o mais largo cresce para dentro, sem invadir o vizinho.',
        example: exampleRef("badge-posicao", { "posicao.tsx": posicao }),
      },
    ],
    examples: [
      {
        title: "Ações da barra do app",
        text: "O selo envolve o botão e não muda o clique nele. O `label` com as formas do plural dá ao leitor de tela a contagem exata, com a unidade (mesmo acima do teto).",
        example: exampleRef("badge-barra-do-app", { "barra-do-app.tsx": barraDoApp }),
      },
      {
        title: "Em linha",
        text: "Sem `children`, o selo entra no fluxo: ao lado de um título, na ponta de uma linha de lista. Com a contagem em zero, a linha fica sem selo.",
        example: exampleRef("badge-em-linha", { "em-linha.tsx": emLinha }),
      },
    ],
  },
  a11y: {
    notes: [
      "Sem `label`, o texto do selo é lido como está, logo depois do conteúdo. Com `label`, o leitor de tela ouve só o rótulo: um texto, ou as formas do plural da contagem (`#` vira o número exato, sem o teto do `max`).",
      'O ponto (`dot`) sem `label` é só visual: dê o `label` ("Há notificações novas") quando a novidade não está dita em outro lugar.',
      "O selo fica fora do nome do botão que ele envolve. Para a contagem entrar no nome, escreva-a no `aria-label` do botão e deixe o selo sem `label`.",
      "A troca da contagem não é anunciada sozinha: para avisar de uma mudança, use o `toast` ou o `useAnnounce`.",
      "Escondido (zero ou `invisible`), o selo sai também da leitura.",
    ],
  },
  related: ["Chip", "StatusDot", "Avatar", "Tabs"],
  whenToUse:
    "Use para marcar, sobre um ícone, botão ou avatar, quanto espera a pessoa (notificações, itens no carrinho, pendências) ou que há novidade.\n\n- Para um rótulo em linha com mais peso (situação, filtro, etiqueta), use o **Chip**.\n- Para o estado de algo com o texto ao lado, use o **StatusDot**.\n- A navegação (`Nav`, `BottomNav`) e as **Tabs** já desenham a contagem de cada item (`badge`, `count`): não envolva o item num `Badge`.",
});
