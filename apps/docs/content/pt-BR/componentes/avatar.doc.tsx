import { Avatar, AvatarGroup } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import { people } from "../../../examples/avatar/people";
import anel from "../../../examples/avatar/anel.example.tsx?raw";
import clientes from "../../../examples/avatar/clientes.example.tsx?raw";
import grupo from "../../../examples/avatar/grupo.example.tsx?raw";
import peopleSource from "../../../examples/avatar/people.ts?raw";
import reserva from "../../../examples/avatar/reserva.example.tsx?raw";
import tamanhos from "../../../examples/avatar/tamanhos.example.tsx?raw";

const [maria, joao, ana] = people;

export default defineComponentDoc({
  name: "Avatar",
  slug: "avatar",
  category: "dados",
  summary:
    "Foto de uma pessoa ou marca, com as iniciais do nome de reserva sem imagem, enquanto carrega e se falhar. Tem anel, marca no canto e o grupo com +N.",
  thumbnail: (
    <div className="flex items-center gap-4">
      <Avatar name={ana.name} src={ana.photo} size="xl" ring />
      <div className="flex flex-col gap-3">
        <Avatar name={joao.name} size="lg" color="primary" />
        <AvatarGroup max={3}>
          {people.map((person) => (
            <Avatar key={person.id} name={person.name} src={person.photo} alt="" />
          ))}
        </AvatarGroup>
      </div>
    </div>
  ),
  thumbnailScale: 0.8,
  usage: {
    component: Avatar,
    codeProps: { name: '"Maria da Silva"', src: "cliente.foto" },
    controls: [
      {
        prop: "src",
        kind: "switch",
        label: "src (foto)",
        initial: true,
        on: { value: maria.photo, code: "cliente.foto" },
      },
      {
        prop: "size",
        kind: "segment",
        options: ["xs", "sm", "md", "lg", "xl", "2xl"],
        initial: "lg",
      },
      { prop: "ring", kind: "switch" },
      {
        prop: "color",
        kind: "color",
        options: ["neutral", "primary", "success", "warning"],
        initial: "neutral",
      },
    ],
  },
  api: ["Avatar", "AvatarGroup"],
  members: [
    {
      name: "AvatarGroup",
      text: 'Avatares lado a lado, cada um entrando um quarto do lado sobre o anterior. Com `max`, o resto vira "+N", lido por extenso ("Mais 3 pessoas"); `size` vale para todos, e o do avatar vence. O slot `more` troca o "+N" ou o torna acionável (abrir a lista dos ocultos), mantendo o nome por extenso.',
      example: exampleRef("avatar-grupo", { "grupo.tsx": grupo, "people.ts": peopleSource }),
    },
  ],
  guide: {
    props: [
      {
        title: "Tamanhos",
        text: 'O padrão é <ApiDefault of="Avatar.size" />: 24, 32, 40, 64, 96 e 128 px, crescendo com a escala do celular. Aceita valor por breakpoint (`{ base: "xl", md: "2xl" }`).',
        example: exampleRef("avatar-tamanhos", {
          "tamanhos.tsx": tamanhos,
          "people.ts": peopleSource,
        }),
      },
      {
        title: "Reserva",
        text: 'Sem foto, enquanto ela carrega e se ela falhar, aparecem as iniciais do `name` (no tom de `color`); sem nome, o ícone `user` do provider. `fallback` troca a reserva (em função, recebe as iniciais e o `renderDefault`), `variant="flat"` pinta a cor cheia (a amostra de uma cor) e `rounded` desenha o logo de uma marca. Num `AvatarGroup` no `xs` ou no `sm`, as iniciais ficam numa letra só. A foto carrega preguiçosa: só baixa quando o avatar chega a 300px da área visível, e até lá a reserva fica à vista (numa fileira de 12 avatares, só os da tela pedem a foto). No avatar do topo da página, passe `slotProps={{ image: { loading: "eager", fetchPriority: "high" } }}` para baixar na hora.',
        example: exampleRef("avatar-reserva", {
          "reserva.tsx": reserva,
          "people.ts": peopleSource,
        }),
      },
      {
        title: "Anel e marca",
        text: "`ring` desenha o anel afastado por um fio da superfície: `true` na cor da marca, um tom no sólido dele. `badge` põe uma marca no canto do fim; diga o estado em texto (`sr-only`), não só na cor. A posição segue a prop `rounded` (na borda do círculo ou no canto): com o raio mudado por `className`, passe também `rounded`.",
        example: exampleRef("avatar-anel", { "anel.tsx": anel, "people.ts": peopleSource }),
      },
    ],
    examples: [
      {
        title: "Lista de clientes",
        text: 'Com o nome escrito ao lado, `alt=""` deixa o avatar decorativo: o leitor de tela não lê o nome duas vezes.',
        example: exampleRef("avatar-clientes", {
          "clientes.tsx": clientes,
          "people.ts": peopleSource,
        }),
      },
    ],
  },
  a11y: {
    notes: [
      "Com foto, o nome acessível é o `alt` (padrão: `name`). Sem foto, a reserva é uma imagem com esse nome, e as iniciais ficam fora da leitura.",
      'Com `alt=""`, o avatar sai da árvore acessível; sem `name` nem `alt`, o kit avisa em dev.',
      'O grupo é um `group` com o nome de `label`, e o "+N" é lido como "Mais N pessoas" (a mensagem `avatarMore`).',
      "A raiz leva `ref` e as props nativas, e expõe `data-fallback` enquanto a reserva está à vista.",
    ],
  },
  related: ["List", "Chip"],
  whenToUse:
    "Use para a foto de uma pessoa ou o logo de uma marca numa lista, num cabeçalho ou num perfil, e o grupo para os responsáveis por um registro.\n\n- Para uma imagem de conteúdo (produto, capa), use a **Image**.\n- Para um estado, use o **Chip**: a cor do avatar não diz estado.",
});
