import{t as e}from"./chip-CztsuKVE.js";import{n as t,t as n}from"./person-B-lX4_RJ.js";import{t as r}from"./status-dot-D7cEJGDq.js";import{r as i,t as a}from"./define-C6gg7Qwt.js";import{Nn as o}from"./base-ui-DhyQ_J3G.js";var s=`import { Button, Card, Grid, Person } from "@geminexus/reactify";
import { MailIcon } from "lucide-react";

import { team } from "./equipe";

export default function ProfileCards() {
  return (
    <Grid minItemWidth="14rem" gap="md" className="w-full">
      {team.slice(0, 3).map((member) => (
        <Card key={member.id} align="center">
          {/* \`vertical\`: avatar em cima e texto centrado; o avatar sobe um degrau. */}
          <Person
            layout="vertical"
            size="md"
            name={member.name}
            description={member.role}
            meta={\`\${member.openOrders} pedidos em aberto\`}
          />
          <Button
            block
            variant="outlined"
            color="neutral"
            prependIcon={<MailIcon aria-hidden />}
            href={\`mailto:\${member.email}\`}
          >
            Enviar e-mail
          </Button>
        </Card>
      ))}
    </Grid>
  );
}
`,c=`export interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  online: boolean;
  openOrders: number;
}

// A equipe da loja; a foto fica de fora de propósito: as iniciais são o padrão.
export const team: Member[] = [
  {
    id: "u1",
    name: "Renata Souza",
    email: "renata@lojaaurora.com.br",
    role: "Gerente",
    online: true,
    openOrders: 12,
  },
  {
    id: "u2",
    name: "Diego Martins",
    email: "diego@lojaaurora.com.br",
    role: "Entregas",
    online: true,
    openOrders: 7,
  },
  {
    id: "u3",
    name: "Lúcia Andrade de Albuquerque Figueiredo",
    email: "lucia.andrade.figueiredo@lojaaurora.com.br",
    role: "Financeiro",
    online: false,
    openOrders: 3,
  },
  {
    id: "u4",
    name: "Paulo Nogueira",
    email: "paulo@lojaaurora.com.br",
    role: "Estoque",
    online: false,
    openOrders: 0,
  },
];
`,l=`import { DataTable, Person, type ColumnConfig } from "@geminexus/reactify";

import { team, type Member } from "./equipe";

const columns: ColumnConfig<Member>[] = [
  {
    id: "name",
    header: "Pessoa",
    priority: 1,
    // A pessoa na célula: \`sm\` acompanha a altura da linha, e o \`href\` leva
    // ao perfil pelo link do app.
    cell: (member) => (
      <Person
        size="sm"
        name={member.name}
        description={member.email}
        href={\`/equipe/\${member.id}\`}
      />
    ),
  },
  { id: "role", header: "Área", priority: 2 },
  { id: "openOrders", header: "Pedidos em aberto", type: "number", priority: 2 },
];

export default function TeamTable() {
  return (
    <DataTable
      aria-label="Equipe da loja"
      className="w-full"
      items={team}
      getItemId={(member) => member.id}
      columns={columns}
    />
  );
}
`,u=`import { Chip, Person, Stack, StatusDot } from "@geminexus/reactify";

import { team } from "./equipe";

export default function PresenceAndMeta() {
  return (
    <Stack gap="md" className="w-full max-w-md">
      {team.map((member) => (
        <Person
          key={member.id}
          name={member.name}
          description={member.email}
          // A presença vai em texto para o leitor de tela, não só na cor.
          badge={
            <StatusDot
              color={member.online ? "success" : "neutral"}
              label={member.online ? "Online" : "Ausente"}
              hideLabel
            />
          }
          // No fim da linha: o papel da pessoa. O nome longo corta antes dele.
          meta={<Chip variant="tonal">{member.role}</Chip>}
        />
      ))}
    </Stack>
  );
}
`,d=`import { Button, List, ListItem, Person } from "@geminexus/reactify";
import { useState } from "react";

import { team } from "./equipe";

export default function Assignees() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <List
        label="Responsáveis pelo pedido PED-1042"
        items={team.slice(0, 3)}
        getItemId={(member) => member.id}
        renderItem={(member) => (
          <ListItem
            title={
              // Carregando, o esqueleto ocupa a mesma caixa: nada salta ao chegar.
              <Person
                loading={loading}
                name={member.name}
                description={member.role}
                meta={member.online ? "Agora" : "Há 2 h"}
              />
            }
          />
        )}
      />
      <Button
        variant="outlined"
        color="neutral"
        className="self-start"
        onClick={() => {
          setLoading(true);
          setTimeout(() => setLoading(false), 1500);
        }}
      >
        Recarregar a equipe
      </Button>
    </div>
  );
}
`,f=`import { Person, Stack } from "@geminexus/reactify";

export default function PersonSizes() {
  return (
    <Stack gap="lg">
      {/* \`sm\` para a célula de tabela, \`md\` (padrão) para a linha comum e
          \`lg\` para o topo de um painel. */}
      <Person size="sm" name="Renata Souza" description="renata@lojaaurora.com.br" />
      <Person name="Renata Souza" description="renata@lojaaurora.com.br" />
      <Person size="lg" name="Renata Souza" description="Gerente da Loja Aurora" />
      {/* Sem descrição, o nome fica centrado na altura do avatar. */}
      <Person name="Renata Souza" />
    </Stack>
  );
}
`,p=o();function m(e){return(0,p.jsx)(n,{...e,name:`Renata Souza`,description:`renata@lojaaurora.com.br`})}var h=a({name:`Person`,slug:`person`,category:`dados`,summary:`Uma pessoa, conta ou empresa em linha: avatar, nome e uma linha de apoio. Para a célula de tabela, a lista de responsáveis e o cartão de perfil.`,thumbnail:(0,p.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,p.jsx)(n,{name:`Renata Souza`,description:`renata@lojaaurora.com.br`}),(0,p.jsx)(n,{name:`Diego Martins`,description:`Entregas`,color:`primary`,badge:(0,p.jsx)(r,{color:`success`,label:`Online`,hideLabel:!0})})]}),usage:{component:m,codeProps:{name:`"Renata Souza"`,description:`"renata@lojaaurora.com.br"`},controls:[{prop:`size`,kind:`segment`,options:[`sm`,`md`,`lg`]},{prop:`layout`,kind:`segment`,options:[`horizontal`,`vertical`]},{prop:`color`,kind:`color`,options:[`neutral`,`primary`,`success`,`warning`,`danger`],initial:`neutral`},{prop:`reverse`,kind:`switch`},{prop:`loading`,kind:`switch`}]},api:[`Person`],anatomy:{parts:t,labels:{avatar:`Avatar`,body:`Coluna do texto`,name:`Nome`,description:`Linha de apoio`,meta:`Fim da linha (meta)`},render:t=>(0,p.jsx)(n,{name:`Renata Souza`,description:`renata@lojaaurora.com.br`,meta:(0,p.jsx)(e,{variant:`tonal`,children:`Gerente`}),classNames:t})},guide:{props:[{title:`Tamanho`,text:'`size` muda o avatar e o texto juntos: `sm` (32px) para célula de tabela e linha densa, `md` (padrão `"md"`, 40px) para a linha comum e `lg` (48px) para o topo de um painel. O avatar sai do `name` (as iniciais) ou do `src`, e é decorativo: o nome já está escrito ao lado. Sem `description`, o nome fica centrado na altura do avatar.',example:i(`person-tamanhos`,{"tamanhos.tsx":f})},{title:`Presença e fim da linha`,text:"`badge` põe uma marca no canto do avatar (um `StatusDot` de presença, um `Badge` de contagem); o estado vai em texto para o leitor de tela, não só na cor. `meta` é o que fica no fim da linha: o papel, a data, um ícone. O nome e o e-mail longos cortam com reticências antes do `meta` e abrem inteiros na dica, no mouse e no foco.",example:i(`person-presenca-e-meta`,{"presenca-e-meta.tsx":u,"equipe.ts":c})},{title:`Cartão de perfil`,text:'`layout="vertical"` empilha: avatar em cima, um degrau maior (48, 64 e 96px), e o texto centrado, com o `meta` embaixo. É a forma do cartão de perfil e do topo de uma página de pessoa.',example:i(`person-cartao-de-perfil`,{"cartao-de-perfil.tsx":s,"equipe.ts":c})}],examples:[{title:`Na célula da tabela`,text:"Na `DataTable`, a pessoa entra pelo `cell` da coluna, no `sm`. Com `href`, a pessoa inteira é um link só (o `linkRenderer` do `KitProvider`), com o nome como nome do link.",example:i(`person-na-tabela`,{"na-tabela.tsx":l,"equipe.ts":c},`wide`)},{title:`Responsáveis, com carregando`,text:"`loading` troca a pessoa pelo esqueleto na mesma caixa (avatar e duas linhas): nada salta quando os dados chegam. Clique em recarregar.",example:i(`person-responsaveis`,{"responsaveis.tsx":d,"equipe.ts":c})}]},a11y:{notes:["O avatar é decorativo (`alt` vazio): o leitor de tela lê o nome e a linha de apoio uma vez, sem repetir as iniciais.","A marca de presença do `badge` precisa de texto: o `label` do `StatusDot` (com `hideLabel`, só o leitor de tela o ouve).","Com `href`, há um link só, que envolve o avatar e o texto. Não ponha outro controle dentro do `meta` nesse caso: link dentro de link é inválido.",`O texto cortado vira parada de Tab e abre inteiro na dica, no mouse e no foco.`,"Carregando, a raiz leva `aria-busy`."]},related:[`Avatar`,`UserMenu`,`ListItem`,`StatusDot`],whenToUse:"Use onde uma pessoa (ou conta, cliente, empresa) aparece com o nome: a célula de tabela, a lista de responsáveis, o autor de um comentário, o cartão de perfil.\n\n- Só a foto, sem o nome ao lado: use o **Avatar** (ou o `AvatarGroup` para várias).\n- A conta de quem está logado, com as ações dela: use o **UserMenu**.\n- Uma linha de lista com título, descrição e ações já é o **ListItem**: a `Person` entra no `title` dele quando a linha é de uma pessoa."});export{h as default};