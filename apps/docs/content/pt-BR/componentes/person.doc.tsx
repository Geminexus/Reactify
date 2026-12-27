import { Chip, Person, StatusDot, personParts, type PersonProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import cartaoDePerfil from "../../../examples/person/cartao-de-perfil.example.tsx?raw";
import equipe from "../../../examples/person/equipe.ts?raw";
import naTabela from "../../../examples/person/na-tabela.example.tsx?raw";
import presencaEMeta from "../../../examples/person/presenca-e-meta.example.tsx?raw";
import responsaveis from "../../../examples/person/responsaveis.example.tsx?raw";
import tamanhos from "../../../examples/person/tamanhos.example.tsx?raw";

// O Uso desenha a mesma pessoa; o código traz as props fixas e as dos controles.
function PersonDoUso(props: Omit<PersonProps, "name" | "description">) {
  return <Person {...props} name="Renata Souza" description="renata@lojaaurora.com.br" />;
}

export default defineComponentDoc({
  name: "Person",
  slug: "person",
  category: "dados",
  summary:
    "Uma pessoa, conta ou empresa em linha: avatar, nome e uma linha de apoio. Para a célula de tabela, a lista de responsáveis e o cartão de perfil.",
  thumbnail: (
    <div className="flex flex-col gap-4">
      <Person name="Renata Souza" description="renata@lojaaurora.com.br" />
      <Person
        name="Diego Martins"
        description="Entregas"
        color="primary"
        badge={<StatusDot color="success" label="Online" hideLabel />}
      />
    </div>
  ),
  usage: {
    component: PersonDoUso,
    codeProps: { name: '"Renata Souza"', description: '"renata@lojaaurora.com.br"' },
    controls: [
      { prop: "size", kind: "segment", options: ["sm", "md", "lg"] },
      { prop: "layout", kind: "segment", options: ["horizontal", "vertical"] },
      {
        prop: "color",
        kind: "color",
        options: ["neutral", "primary", "success", "warning", "danger"],
        initial: "neutral",
      },
      { prop: "reverse", kind: "switch" },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: ["Person"],
  anatomy: {
    parts: personParts,
    labels: {
      avatar: "Avatar",
      body: "Coluna do texto",
      name: "Nome",
      description: "Linha de apoio",
      meta: "Fim da linha (meta)",
    },
    render: (classNames) => (
      <Person
        name="Renata Souza"
        description="renata@lojaaurora.com.br"
        meta={<Chip variant="tonal">Gerente</Chip>}
        classNames={classNames}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Tamanho",
        text: '`size` muda o avatar e o texto juntos: `sm` (32px) para célula de tabela e linha densa, `md` (padrão <ApiDefault of="Person.size" />, 40px) para a linha comum e `lg` (48px) para o topo de um painel. O avatar sai do `name` (as iniciais) ou do `src`, e é decorativo: o nome já está escrito ao lado. Sem `description`, o nome fica centrado na altura do avatar.',
        example: exampleRef("person-tamanhos", { "tamanhos.tsx": tamanhos }),
      },
      {
        title: "Presença e fim da linha",
        text: "`badge` põe uma marca no canto do avatar (um `StatusDot` de presença, um `Badge` de contagem); o estado vai em texto para o leitor de tela, não só na cor. `meta` é o que fica no fim da linha: o papel, a data, um ícone. O nome e o e-mail longos cortam com reticências antes do `meta` e abrem inteiros na dica, no mouse e no foco.",
        example: exampleRef("person-presenca-e-meta", {
          "presenca-e-meta.tsx": presencaEMeta,
          "equipe.ts": equipe,
        }),
      },
      {
        title: "Cartão de perfil",
        text: '`layout="vertical"` empilha: avatar em cima, um degrau maior (48, 64 e 96px), e o texto centrado, com o `meta` embaixo. É a forma do cartão de perfil e do topo de uma página de pessoa.',
        example: exampleRef("person-cartao-de-perfil", {
          "cartao-de-perfil.tsx": cartaoDePerfil,
          "equipe.ts": equipe,
        }),
      },
    ],
    examples: [
      {
        title: "Na célula da tabela",
        text: "Na `DataTable`, a pessoa entra pelo `cell` da coluna, no `sm`. Com `href`, a pessoa inteira é um link só (o `linkRenderer` do `KitProvider`), com o nome como nome do link.",
        example: exampleRef(
          "person-na-tabela",
          { "na-tabela.tsx": naTabela, "equipe.ts": equipe },
          "wide",
        ),
      },
      {
        title: "Responsáveis, com carregando",
        text: "`loading` troca a pessoa pelo esqueleto na mesma caixa (avatar e duas linhas): nada salta quando os dados chegam. Clique em recarregar.",
        example: exampleRef("person-responsaveis", {
          "responsaveis.tsx": responsaveis,
          "equipe.ts": equipe,
        }),
      },
    ],
  },
  a11y: {
    notes: [
      "O avatar é decorativo (`alt` vazio): o leitor de tela lê o nome e a linha de apoio uma vez, sem repetir as iniciais.",
      "A marca de presença do `badge` precisa de texto: o `label` do `StatusDot` (com `hideLabel`, só o leitor de tela o ouve).",
      "Com `href`, há um link só, que envolve o avatar e o texto. Não ponha outro controle dentro do `meta` nesse caso: link dentro de link é inválido.",
      "O texto cortado vira parada de Tab e abre inteiro na dica, no mouse e no foco.",
      "Carregando, a raiz leva `aria-busy`.",
    ],
  },
  related: ["Avatar", "UserMenu", "ListItem", "StatusDot"],
  whenToUse:
    "Use onde uma pessoa (ou conta, cliente, empresa) aparece com o nome: a célula de tabela, a lista de responsáveis, o autor de um comentário, o cartão de perfil.\n\n- Só a foto, sem o nome ao lado: use o **Avatar** (ou o `AvatarGroup` para várias).\n- A conta de quem está logado, com as ações dela: use o **UserMenu**.\n- Uma linha de lista com título, descrição e ações já é o **ListItem**: a `Person` entra no `title` dele quando a linha é de uma pessoa.",
});
