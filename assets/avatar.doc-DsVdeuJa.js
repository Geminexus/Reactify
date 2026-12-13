import{t as e}from"./avatar-BRdKHjLt.js";import{t}from"./avatar-group-DnW411X0.js";import{r as n,t as r}from"./define-D4OSswxm.js";import{n as i}from"./people-CoVLFMcy.js";import{On as a}from"./base-ui-BfAuwm1M.js";var o=`import { Avatar } from "@geminexus/reactify";

import { people } from "./people";

const [, , ana, carlos] = people;

export default function RingAndBadge() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {/* \`ring\` sozinho: a cor da marca, afastada por um fio da superfície. */}
      <Avatar name={ana.name} src={ana.photo} size="xl" ring />
      <Avatar name={carlos.name} size="xl" ring="progress" />
      {/* A presença vai em texto, não só na cor. */}
      <Avatar
        name={ana.name}
        src={ana.photo}
        size="lg"
        badge={
          <span className="block size-3.5 rounded-full bg-state-success-solid">
            <span className="sr-only">Online</span>
          </span>
        }
      />
    </div>
  );
}
`,s=`import { Avatar } from "@geminexus/reactify";

import { people } from "./people";

export default function Customers() {
  return (
    <ul className="flex max-w-sm flex-col divide-y divide-border">
      {people.map((person) => (
        <li key={person.id} className="flex items-center gap-3 py-2">
          {/* O nome está ao lado: \`alt=""\` tira o avatar do leitor de tela. */}
          <Avatar name={person.name} src={person.photo} alt="" />
          <div className="flex min-w-0 flex-col">
            <span className="text-ui">{person.name}</span>
            <span className="text-meta text-muted-foreground">{person.role}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
`,c=`import { Avatar, AvatarGroup } from "@geminexus/reactify";

import { people } from "./people";

export default function Team() {
  return (
    <div className="flex flex-col gap-4">
      {/* Três à vista e o "+3", lido como "Mais 3 pessoas". */}
      <AvatarGroup max={3} label="Responsáveis">
        {people.map((person) => (
          <Avatar key={person.id} name={person.name} src={person.photo} />
        ))}
      </AvatarGroup>
      {/* No \`sm\`, as iniciais ficam numa letra só: o vizinho cobriria a segunda. */}
      <AvatarGroup size="sm" label="Equipe da entrega">
        {people.slice(0, 4).map((person) => (
          <Avatar key={person.id} name={person.name} />
        ))}
      </AvatarGroup>
    </div>
  );
}
`,l=`// Retratos ilustrados em SVG (data URI), para o exemplo não depender de rede.
// No app, \`photo\` é a URL da foto da pessoa.
const portrait = (background: string, skin: string, hair: string, shirt: string) =>
  \`data:image/svg+xml,\${encodeURIComponent(
    \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="\${background}"/><path d="M14 96c3-21 17-31 34-31s31 10 34 31z" fill="\${shirt}"/><rect x="41" y="50" width="14" height="16" rx="6" fill="\${skin}"/><circle cx="48" cy="39" r="18" fill="\${skin}"/><path d="M29 38c0-14 9-22 20-22s19 8 19 21c-5-7-12-10-21-10-7 0-13 4-18 11z" fill="\${hair}"/></svg>\`,
  )}\`;

export interface Person {
  id: string;
  name: string;
  role: string;
  photo?: string;
}

export const people: Person[] = [
  {
    id: "maria",
    name: "Maria da Silva",
    role: "Compras",
    photo: portrait("#DCE7F3", "#E9B99A", "#5B3A29", "#3D6FA8"),
  },
  { id: "joao", name: "João Pereira", role: "Logística" },
  {
    id: "ana",
    name: "Ana Paula Ferreira",
    role: "Financeiro",
    photo: portrait("#EFE3D3", "#C98E6B", "#1F1A17", "#B0603F"),
  },
  { id: "carlos", name: "Carlos Eduardo Lima", role: "Vendas" },
  {
    id: "beatriz",
    name: "Beatriz Rocha",
    role: "Atendimento",
    photo: portrait("#E2EEDF", "#F1C7A8", "#A0522D", "#4F7F52"),
  },
  { id: "elio", name: "Élio Ávila", role: "Estoque" },
];

/** Uma imagem que falha ao carregar, sem rede: a reserva fica à vista. */
export const brokenPhoto = "data:image/svg+xml,quebrada";
`,u=`import { Avatar } from "@geminexus/reactify";

import { brokenPhoto, people } from "./people";

const [maria, joao] = people;

export default function Fallbacks() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar name={maria.name} src={maria.photo} size="lg" />
      {/* Sem \`src\`: as iniciais do nome. */}
      <Avatar name={joao.name} size="lg" color="primary" />
      {/* A foto que falha mostra as iniciais no mesmo tamanho. */}
      <Avatar name={maria.name} src={brokenPhoto} size="lg" />
      {/* Sem nome: o ícone \`user\` do provider, com o \`alt\` como nome. */}
      <Avatar alt="Cliente sem cadastro" size="lg" />
      {/* O logo de uma marca: raio em vez de círculo. */}
      <Avatar name="Mercado Central" size="lg" rounded="xl" color="success" />
      {/* A amostra de uma cor: \`flat\` pinta a cor cheia. */}
      <Avatar name="Azul oceano" size="lg" variant="flat" color="#1d4ed8" />
    </div>
  );
}
`,d=`import { Avatar } from "@geminexus/reactify";

import { people } from "./people";

const sizes = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;
const [maria, joao] = people;

export default function Sizes() {
  return (
    <div className="flex flex-wrap items-end gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Avatar name={maria.name} src={maria.photo} size={size} />
          {/* Sem foto: as iniciais, com a letra a 40% do lado. */}
          <Avatar name={joao.name} size={size} />
          <span className="text-meta text-muted-foreground">{size}</span>
        </div>
      ))}
    </div>
  );
}
`,f=a(),[p,m,h]=i,g=r({name:`Avatar`,slug:`avatar`,category:`dados`,summary:`Foto de uma pessoa ou marca, com as iniciais do nome de reserva sem imagem, enquanto carrega e se falhar. Tem anel, marca no canto e o grupo com +N.`,thumbnail:(0,f.jsxs)(`div`,{className:`flex items-center gap-4`,children:[(0,f.jsx)(e,{name:h.name,src:h.photo,size:`xl`,ring:!0}),(0,f.jsxs)(`div`,{className:`flex flex-col gap-3`,children:[(0,f.jsx)(e,{name:m.name,size:`lg`,color:`primary`}),(0,f.jsx)(t,{max:3,children:i.map(t=>(0,f.jsx)(e,{name:t.name,src:t.photo,alt:``},t.id))})]})]}),thumbnailScale:.8,usage:{component:e,codeProps:{name:`"Maria da Silva"`,src:`cliente.foto`},controls:[{prop:`src`,kind:`switch`,label:`src (foto)`,initial:!0,on:{value:p.photo,code:`cliente.foto`}},{prop:`size`,kind:`segment`,options:[`xs`,`sm`,`md`,`lg`,`xl`,`2xl`],initial:`lg`},{prop:`ring`,kind:`switch`},{prop:`color`,kind:`color`,options:[`neutral`,`primary`,`success`,`warning`],initial:`neutral`}]},api:[`Avatar`,`AvatarGroup`],members:[{name:`AvatarGroup`,text:'Avatares lado a lado, cada um entrando um quarto do lado sobre o anterior. Com `max`, o resto vira "+N", lido por extenso ("Mais 3 pessoas"); `size` vale para todos, e o do avatar vence. O slot `more` troca o "+N" ou o torna acionável (abrir a lista dos ocultos), mantendo o nome por extenso.',example:n(`avatar-grupo`,{"grupo.tsx":c,"people.ts":l})}],guide:{props:[{title:`Tamanhos`,text:'O padrão é `"md"`: 24, 32, 40, 64, 96 e 128 px, crescendo com a escala do celular. Aceita valor por breakpoint (`{ base: "xl", md: "2xl" }`).',example:n(`avatar-tamanhos`,{"tamanhos.tsx":d,"people.ts":l})},{title:`Reserva`,text:'Sem foto, enquanto ela carrega e se ela falhar, aparecem as iniciais do `name` (no tom de `color`); sem nome, o ícone `user` do provider. `fallback` troca a reserva (em função, recebe as iniciais e o `renderDefault`), `variant="flat"` pinta a cor cheia (a amostra de uma cor) e `rounded` desenha o logo de uma marca. Num `AvatarGroup` no `xs` ou no `sm`, as iniciais ficam numa letra só. A foto carrega preguiçosa: só baixa quando o avatar chega a 300px da área visível, e até lá a reserva fica à vista (numa fileira de 12 avatares, só os da tela pedem a foto). No avatar do topo da página, passe `slotProps={{ image: { loading: "eager", fetchPriority: "high" } }}` para baixar na hora.',example:n(`avatar-reserva`,{"reserva.tsx":u,"people.ts":l})},{title:`Anel e marca`,text:"`ring` desenha o anel afastado por um fio da superfície: `true` na cor da marca, um tom no sólido dele. `badge` põe uma marca no canto do fim; diga o estado em texto (`sr-only`), não só na cor. A posição segue a prop `rounded` (na borda do círculo ou no canto): com o raio mudado por `className`, passe também `rounded`.",example:n(`avatar-anel`,{"anel.tsx":o,"people.ts":l})}],examples:[{title:`Lista de clientes`,text:'Com o nome escrito ao lado, `alt=""` deixa o avatar decorativo: o leitor de tela não lê o nome duas vezes.',example:n(`avatar-clientes`,{"clientes.tsx":s,"people.ts":l})}]},a11y:{notes:["Com foto, o nome acessível é o `alt` (padrão: `name`). Sem foto, a reserva é uma imagem com esse nome, e as iniciais ficam fora da leitura.",'Com `alt=""`, o avatar sai da árvore acessível; sem `name` nem `alt`, o kit avisa em dev.','O grupo é um `group` com o nome de `label`, e o "+N" é lido como "Mais N pessoas" (a mensagem `avatarMore`).',"A raiz leva `ref` e as props nativas, e expõe `data-fallback` enquanto a reserva está à vista."]},related:[`List`,`Chip`],whenToUse:`Use para a foto de uma pessoa ou o logo de uma marca numa lista, num cabeçalho ou num perfil, e o grupo para os responsáveis por um registro.

- Para uma imagem de conteúdo (produto, capa), use a **Image**.
- Para um estado, use o **Chip**: a cor do avatar não diz estado.`});export{g as default};