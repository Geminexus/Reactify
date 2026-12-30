import{n as e,t}from"./status-dot-D7cEJGDq.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`export interface Seller {
  id: string;
  name: string;
  store: string;
  status: "online" | "away" | "offline";
}

export const sellers: Seller[] = [
  { id: "v1", name: "Marina Duarte", store: "Loja Centro", status: "online" },
  { id: "v2", name: "Rafael Lima", store: "Loja Norte", status: "away" },
  { id: "v3", name: "Bianca Souza", store: "Loja Centro", status: "online" },
  { id: "v4", name: "Otávio Reis", store: "Loja Sul", status: "offline" },
];

export const statusOf = {
  online: { label: "Online", color: "success" },
  away: { label: "Ausente", color: "warning" },
  offline: { label: "Offline", color: "neutral" },
} as const;
`,o=`import { Avatar, Card, ListItem, StatusDot } from "@geminexus/reactify";

import { sellers, statusOf } from "./equipe";

export default function SalesTeam() {
  return (
    <Card title="Equipe de vendas" className="w-full max-w-md">
      <ul aria-label="Equipe de vendas" className="m-0 flex list-none flex-col p-0">
        {sellers.map((seller) => {
          const status = statusOf[seller.status];
          return (
            <li key={seller.id}>
              <ListItem
                title={seller.name}
                description={seller.store}
                // O ponto no canto do avatar: o rótulo fica só para o leitor de tela.
                media={
                  <Avatar
                    name={seller.name}
                    badge={<StatusDot label={status.label} color={status.color} hideLabel />}
                  />
                }
                meta={<StatusDot label={status.label} color={status.color} size="sm" />}
              />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
`,s=`import { Stack, StatusDot } from "@geminexus/reactify";

export default function Pulse() {
  return (
    <Stack gap="sm">
      <StatusDot label="Sincronizando estoque" color="progress" pulse />
      <StatusDot label="Ao vivo" color="danger" pulse size="lg" />
    </Stack>
  );
}
`,c=`import { Stack, StatusDot } from "@geminexus/reactify";

export default function Tones() {
  return (
    <Stack gap="sm">
      <StatusDot label="Online" />
      <StatusDot label="Ausente" color="warning" />
      <StatusDot label="Offline" color="neutral" />
      <StatusDot label="Falha na sincronização" color="danger" />
    </Stack>
  );
}
`,l=i(),u=r({name:`StatusDot`,slug:`status-dot`,category:`dados`,summary:`Um ponto colorido com o estado de algo e o texto que o diz: online, ao vivo, sincronizando.`,thumbnail:(0,l.jsxs)(`div`,{className:`flex w-56 flex-col gap-3 rounded-lg border border-border bg-card p-4`,children:[(0,l.jsx)(t,{label:`Online`}),(0,l.jsx)(t,{label:`Sincronizando estoque`,color:`progress`}),(0,l.jsx)(t,{label:`Offline`,color:`neutral`})]}),usage:{component:t,codeProps:{label:`"Online"`},controls:[{prop:`color`,kind:`color`,options:[`success`,`warning`,`danger`,`progress`,`neutral`],initial:`success`},{prop:`size`,kind:`segment`,options:[`sm`,`md`,`lg`]},{prop:`pulse`,kind:`switch`},{prop:`hideLabel`,kind:`switch`}]},api:[`StatusDot`],anatomy:{parts:e,labels:{dot:`Ponto`,label:`Rótulo`},render:e=>(0,l.jsx)(t,{label:`Online`,classNames:e})},guide:{props:[{title:`Tons`,text:'`color` é um tom do kit ou uma cor CSS (padrão `"success"`). O texto ao lado diz o estado: a cor reforça, nunca diz sozinha.',example:n(`status-dot-tons`,{"tons.tsx":c})},{title:`Pulso`,text:"`pulse` solta uma onda do ponto, em laço: use só para o que acontece agora (ao vivo, sincronizando, gravando). Mais de um ou dois pulsos na tela disputam a atenção. No movimento reduzido, o ponto fica parado.",example:n(`status-dot-pulso`,{"pulso.tsx":s})}],examples:[{title:`Equipe de vendas`,text:"No canto do `Avatar` (pelo `badge`), o ponto vai com `hideLabel`: o rótulo fica para o leitor de tela. Na ponta da linha, o mesmo estado por extenso.",example:n(`status-dot-equipe-de-vendas`,{"equipe-de-vendas.tsx":o,"equipe.ts":a})}]},a11y:{notes:["O `label` é obrigatório: é ele que o leitor de tela lê. Com `hideLabel`, some da tela e continua no texto da página.","O ponto é decorativo (`aria-hidden`): a cor nunca é o único sinal do estado.","A troca de estado não é anunciada sozinha: para avisar a pessoa de uma mudança, use o `toast` ou o `useAnnounce`."]},related:[`Chip`,`Avatar`,`Progress`],whenToUse:`Use para um estado curto ao lado de um nome ou numa linha densa: presença, conexão, ao vivo, sincronização.

- Para o estado com mais peso, ou com ação, use o **Chip**.
- Para o andamento de uma tarefa, use o **Progress**.
- Para a situação de uma linha de tabela, a coluna \`status\` da **DataTable** já desenha o selo.`});export{u as default};