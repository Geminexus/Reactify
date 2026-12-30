import{t as e}from"./avatar-DfBdphK8.js";import{n as t,t as n}from"./badge-CcdXP4mv.js";import{t as r}from"./button-CXMxEZHT.js";import{t as i}from"./bell-B0U4__mf.js";import{r as a,t as o}from"./define-C6gg7Qwt.js";import{Nn as s}from"./base-ui-DhyQ_J3G.js";var c=`import { Badge, Button, Stack } from "@geminexus/reactify";
import { BellIcon, InboxIcon, ShoppingCartIcon } from "lucide-react";

export default function AppBarActions() {
  return (
    <Stack direction="horizontal" wrap gap="md" align="center">
      {/* #region sino */}
      <Badge
        content={3}
        offset={6}
        label={{ one: "# notificação nova", other: "# notificações novas" }}
      >
        <Button size="icon" variant="text" color="neutral" aria-label="Notificações">
          <BellIcon aria-hidden />
        </Button>
      </Badge>
      {/* #endregion */}
      <Badge
        content={128}
        offset={6}
        label={{ one: "# mensagem não lida", other: "# mensagens não lidas" }}
      >
        <Button size="icon" variant="text" color="neutral" aria-label="Caixa de entrada">
          <InboxIcon aria-hidden />
        </Button>
      </Badge>
      <Badge
        content={2}
        color="neutral"
        label={{ one: "# item no carrinho", other: "# itens no carrinho" }}
      >
        <Button variant="outlined" color="neutral" prependIcon={<ShoppingCartIcon aria-hidden />}>
          Carrinho
        </Button>
      </Badge>
    </Stack>
  );
}
`,l=`import { Badge, Button, Stack } from "@geminexus/reactify";
import { MinusIcon, PackageIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

export default function PendingOrders() {
  const [pending, setPending] = useState(98);
  return (
    <Stack gap="lg" align="center">
      <Stack direction="horizontal" wrap gap="xl" align="center">
        <Badge content={pending} label={{ one: "# pedido pendente", other: "# pedidos pendentes" }}>
          <Button size="icon" variant="tonal" color="neutral" aria-label="Pedidos">
            <PackageIcon aria-hidden />
          </Button>
        </Badge>
        {/* \`showZero\` mantém o selo quando a contagem zera. */}
        <Badge content={pending} max={999} showZero color="neutral">
          <Button size="icon" variant="tonal" color="neutral" aria-label="Pedidos, sem teto de 99">
            <PackageIcon aria-hidden />
          </Button>
        </Badge>
      </Stack>
      <Stack direction="horizontal" wrap gap="sm">
        <Button
          variant="outlined"
          color="neutral"
          prependIcon={<MinusIcon aria-hidden />}
          onClick={() => setPending((current) => Math.max(0, current - 1))}
        >
          Atender um
        </Button>
        <Button
          variant="outlined"
          color="neutral"
          prependIcon={<PlusIcon aria-hidden />}
          onClick={() => setPending((current) => current + 1)}
        >
          Receber um
        </Button>
        <Button variant="text" color="neutral" onClick={() => setPending(0)}>
          Zerar
        </Button>
      </Stack>
    </Stack>
  );
}
`,u=`import { Badge, Stack } from "@geminexus/reactify";

const tones = ["primary", "neutral", "success", "warning", "danger", "info"] as const;

export default function Colors() {
  return (
    <Stack gap="md">
      {(["flat", "tonal", "outlined"] as const).map((variant) => (
        <Stack key={variant} direction="horizontal" wrap gap="sm" align="center">
          {tones.map((color) => (
            <Badge key={color} content={12} color={color} variant={variant} />
          ))}
        </Stack>
      ))}
      <Stack direction="horizontal" wrap gap="sm" align="center">
        <Badge content={7} size="sm" />
        <Badge content={7} size="md" />
        <Badge content={7} size="lg" />
        <Badge content="novo" color="success" variant="tonal" size="lg" />
      </Stack>
    </Stack>
  );
}
`,d=`import { Badge, Card, ListItem } from "@geminexus/reactify";
import { ClipboardListIcon, PackageIcon, UndoIcon } from "lucide-react";

const queues = [
  {
    id: "separar",
    title: "A separar",
    description: "Pagamento aprovado",
    icon: PackageIcon,
    count: 12,
  },
  {
    id: "conferir",
    title: "A conferir",
    description: "Separados hoje",
    icon: ClipboardListIcon,
    count: 3,
  },
  {
    id: "devolucoes",
    title: "Devoluções",
    description: "Aguardando a coleta",
    icon: UndoIcon,
    count: 0,
  },
];

export default function InlineBadges() {
  return (
    <Card
      // Sem \`children\`, o selo vai em linha: ao lado do título e na ponta da linha.
      title={
        <>
          Filas do estoque <Badge content="novo" color="success" variant="tonal" />
        </>
      }
      className="w-full max-w-md"
    >
      <ul aria-label="Filas do estoque" className="m-0 flex list-none flex-col p-0">
        {queues.map((queue) => (
          <li key={queue.id}>
            <ListItem
              title={queue.title}
              description={queue.description}
              media={<queue.icon aria-hidden />}
              meta={
                <Badge
                  content={queue.count}
                  color="neutral"
                  label={{ one: "# pedido", other: "# pedidos" }}
                />
              }
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
`,f=`import { Avatar, Badge, Button, Stack } from "@geminexus/reactify";
import { BellIcon } from "lucide-react";

export default function Dots() {
  return (
    <Stack direction="horizontal" wrap gap="xl" align="center">
      <Badge dot offset={10} label="Há notificações novas">
        <Button size="icon" variant="text" color="neutral" aria-label="Notificações">
          <BellIcon aria-hidden />
        </Button>
      </Badge>
      <Badge dot pulse color="danger" label="Pedido urgente na fila">
        <Button variant="outlined" color="neutral">
          Fila de pedidos
        </Button>
      </Badge>
      {/* #region presenca */}
      <Badge dot color="success" size="lg" placement="bottom-end" overlap="circular" label="Online">
        <Avatar name="Maria da Silva" size="lg" />
      </Badge>
      {/* #endregion */}
      <Badge
        dot
        color="neutral"
        size="lg"
        placement="bottom-end"
        overlap="circular"
        label="Offline"
      >
        <Avatar name="João Pereira" size="lg" />
      </Badge>
    </Stack>
  );
}
`,p=`import { Avatar, Badge, Stack } from "@geminexus/reactify";

const placements = ["top-start", "top-end", "bottom-start", "bottom-end"] as const;

export default function Placements() {
  return (
    <Stack gap="lg">
      <Stack direction="horizontal" wrap gap="xl" align="center">
        {placements.map((placement) => (
          <Badge key={placement} content={4} placement={placement}>
            <Avatar name="Loja Centro" rounded="md" size="lg" />
          </Badge>
        ))}
      </Stack>
      {/* No círculo, \`overlap="circular"\` leva o selo para cima da borda. */}
      <Stack direction="horizontal" wrap gap="xl" align="center">
        {placements.map((placement) => (
          <Badge key={placement} content={4} placement={placement} overlap="circular">
            <Avatar name="Ana Paula Ferreira" size="lg" />
          </Badge>
        ))}
      </Stack>
    </Stack>
  );
}
`,m=s();function h(e){return(0,m.jsx)(n,{content:3,...e,children:(0,m.jsx)(r,{size:`icon`,variant:`outlined`,color:`neutral`,"aria-label":`Notificações`,children:(0,m.jsx)(i,{"aria-hidden":!0})})})}var g=o({name:`Badge`,slug:`badge`,category:`dados`,summary:`Selo sobre o canto de um ícone, botão ou avatar: a contagem do que espera a pessoa, ou um ponto de novidade.`,thumbnail:(0,m.jsxs)(`div`,{className:`flex items-center gap-8`,children:[(0,m.jsx)(n,{content:3,children:(0,m.jsx)(r,{size:`icon`,variant:`outlined`,color:`neutral`,"aria-label":`Notificações`,children:(0,m.jsx)(i,{"aria-hidden":!0})})}),(0,m.jsx)(n,{dot:!0,color:`success`,size:`lg`,placement:`bottom-end`,overlap:`circular`,children:(0,m.jsx)(e,{name:`Maria da Silva`,size:`lg`})})]}),usage:{component:h,codeProps:{content:`3`},children:`<Button size="icon" variant="outlined" color="neutral" aria-label="Notificações"><BellIcon aria-hidden /></Button>`,controls:[{prop:`color`,kind:`color`,options:[`primary`,`neutral`,`success`,`warning`,`danger`],initial:`primary`},{prop:`variant`,kind:`segment`,options:[`flat`,`tonal`,`outlined`]},{prop:`size`,kind:`segment`,options:[`sm`,`md`,`lg`]},{prop:`placement`,kind:`segment`,options:[`top-end`,`top-start`,`bottom-end`,`bottom-start`]},{prop:`dot`,kind:`switch`},{prop:`pulse`,kind:`switch`},{prop:`invisible`,kind:`switch`}]},api:[`Badge`],anatomy:{parts:t,labels:{indicator:`Casa do selo (posição e anel)`,content:`Selo (cor e texto)`},render:e=>(0,m.jsx)(n,{content:3,size:`lg`,classNames:e,children:(0,m.jsx)(r,{size:`icon`,variant:`outlined`,color:`neutral`,"aria-label":`Notificações`,children:(0,m.jsx)(i,{"aria-hidden":!0})})})},guide:{props:[{title:`Contagem, teto e zero`,text:'Número em `content` é contagem: sai formatado pelo `locale`, para no `max` (padrão `99`, "99+") e some no zero, animado; `showZero` mantém o zero à vista. Texto ou nó ("novo", um ícone) aparece como veio.',example:a(`badge-contagem`,{"contagem.tsx":l})},{title:`Ponto`,text:'`dot` troca o número por um ponto: há novidade, sem dizer quanta. `pulse` solta uma onda, só para o que pede atenção agora (parada no movimento reduzido). No avatar redondo, `placement="bottom-end"` com `overlap="circular"` dá o ponto de presença.',example:a(`badge-ponto`,{"ponto.tsx":f})},{title:`Cor, estilo e tamanho`,text:'`color` é um tom do kit ou uma cor CSS (padrão `"primary"`); `variant` vai do cheio (`flat`) ao `tonal` e ao `outlined`, e `size` tem três degraus. Guarde o `danger` para o que é erro ou urgência: contagem comum fica na primária ou no neutro.',example:a(`badge-cores`,{"cores.tsx":u})},{title:`Posição`,text:'`placement` escolhe o canto. `overlap="circular"` leva o selo para cima da borda de um conteúdo redondo, em vez do canto da caixa; `offset` (px, ou `[horizontal, vertical]`) faz o ajuste fino: positivo entra no conteúdo, negativo sai (num botão de ícone sem moldura, `offset={6}` aproxima o selo do ícone). O selo de um dígito fica centrado no canto; o mais largo cresce para dentro, sem invadir o vizinho.',example:a(`badge-posicao`,{"posicao.tsx":p})}],examples:[{title:`Ações da barra do app`,text:"O selo envolve o botão e não muda o clique nele. O `label` com as formas do plural dá ao leitor de tela a contagem exata, com a unidade (mesmo acima do teto).",example:a(`badge-barra-do-app`,{"barra-do-app.tsx":c})},{title:`Em linha`,text:"Sem `children`, o selo entra no fluxo: ao lado de um título, na ponta de uma linha de lista. Com a contagem em zero, a linha fica sem selo.",example:a(`badge-em-linha`,{"em-linha.tsx":d})}]},a11y:{notes:["Sem `label`, o texto do selo é lido como está, logo depois do conteúdo. Com `label`, o leitor de tela ouve só o rótulo: um texto, ou as formas do plural da contagem (`#` vira o número exato, sem o teto do `max`).",'O ponto (`dot`) sem `label` é só visual: dê o `label` ("Há notificações novas") quando a novidade não está dita em outro lugar.',"O selo fica fora do nome do botão que ele envolve. Para a contagem entrar no nome, escreva-a no `aria-label` do botão e deixe o selo sem `label`.","A troca da contagem não é anunciada sozinha: para avisar de uma mudança, use o `toast` ou o `useAnnounce`.","Escondido (zero ou `invisible`), o selo sai também da leitura."]},related:[`Chip`,`StatusDot`,`Avatar`,`Tabs`],whenToUse:"Use para marcar, sobre um ícone, botão ou avatar, quanto espera a pessoa (notificações, itens no carrinho, pendências) ou que há novidade.\n\n- Para um rótulo em linha com mais peso (situação, filtro, etiqueta), use o **Chip**.\n- Para o estado de algo com o texto ao lado, use o **StatusDot**.\n- A navegação (`Nav`, `BottomNav`) e as **Tabs** já desenham a contagem de cada item (`badge`, `count`): não envolva o item num `Badge`."});export{g as default};