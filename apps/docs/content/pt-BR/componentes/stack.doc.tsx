import { Stack, type StackProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import filtrosAtivos from "../../../examples/stack/filtros-ativos.example.tsx?raw";
import rodapeDaFatura from "../../../examples/stack/rodape-da-fatura.example.tsx?raw";
import semEntregas from "../../../examples/stack/sem-entregas.example.tsx?raw";
import tarefas from "../../../examples/stack/tarefas.example.tsx?raw";

const etapas = [
  { titulo: "Separação", detalhe: "6 itens" },
  { titulo: "Conferência", detalhe: "Ana Souza" },
  { titulo: "Despacho", detalhe: "rota 3, 14h" },
];

// O Uso desenha as etapas de um pedido; o código mostra só as props dos controles.
function EtapasDoPedido(props: Pick<StackProps, "direction" | "gap" | "align">) {
  return (
    <Stack {...props} className="w-full max-w-xl">
      {etapas.map((etapa) => (
        <div
          key={etapa.titulo}
          className="flex flex-col rounded-md border border-border bg-card px-3 py-2 text-ui"
        >
          <span className="font-semibold">{etapa.titulo}</span>
          <span className="text-muted-foreground">{etapa.detalhe}</span>
        </div>
      ))}
    </Stack>
  );
}

export default defineComponentDoc({
  name: "Stack",
  slug: "stack",
  category: "casca",
  summary:
    "Pilha ou fileira com o espaço da escala do kit; a direção, o espaço e o alinhamento podem mudar por breakpoint.",
  thumbnail: (
    <div className="w-[22rem]">
      <EtapasDoPedido gap="sm" />
    </div>
  ),
  thumbnailScale: 0.55,
  usage: {
    component: EtapasDoPedido,
    children: "<Etapa />\n  <Etapa />\n  <Etapa />",
    controls: [
      { prop: "direction", kind: "segment", options: ["vertical", "horizontal"] },
      { prop: "gap", kind: "segment", options: ["none", "xs", "sm", "md", "lg", "xl"] },
      { prop: "align", kind: "segment", options: ["stretch", "start", "center", "end"] },
    ],
  },
  api: ["Stack"],
  guide: {
    props: [
      {
        title: "Direção por breakpoint",
        text: '`direction={{ base: "vertical", md: "horizontal" }}`: abaixo de 768px (`md`), os totais ficam sobre as ações; dele para cima, lado a lado, com `justify="between"` levando as ações para a direita. `align` também muda: estica na pilha e alinha pela base na fileira. Troque a largura do quadro para Celular.',
        example: exampleRef(
          "stack-rodape-da-fatura",
          { "rodape-da-fatura.tsx": rodapeDaFatura },
          "wide",
        ),
      },
      {
        title: "Fileira que quebra",
        text: 'Na fileira, o que não cabe desce para a linha de baixo (`wrap`, padrão). `gap={{ x: "sm", y: "xs" }}` dá um espaço por eixo: 8px entre os filtros e 4px entre as linhas.',
        example: exampleRef("stack-filtros-ativos", { "filtros-ativos.tsx": filtrosAtivos }),
      },
      {
        title: "Centrar",
        text: "`align` e `justify` em `center` centram nos dois eixos: o vazio de uma lista, um aviso no meio do painel.",
        example: exampleRef("stack-sem-entregas", { "sem-entregas.tsx": semEntregas }, "wide"),
      },
      {
        title: "Lista",
        text: "`render={<ul />}` troca a tag: a pilha vira a lista e cada filho é um `li`, e o leitor de tela anuncia quantos itens há.",
        example: exampleRef("stack-tarefas", { "tarefas.tsx": tarefas }),
      },
    ],
    examples: [],
  },
  a11y: {
    notes: [
      "A `Stack` não tem papel nem foco: é só layout. A ordem de leitura e do Tab é a do código, em qualquer direção.",
      "Para uma lista de verdade, use `render={<ul />}` e filhos `li`: o leitor de tela anuncia a lista e o número de itens.",
    ],
  },
  related: ["Row", "SplitLayout"],
  whenToUse:
    "Use para o espaço entre blocos sem classe solta: grupos apertados (`xs`, `sm`) e separação generosa (`lg`, `xl`).\n\n- Para colunas de largura definida, prefira a **Row** com **Col**.\n- Para um conteúdo com uma lateral fixa, use o **SplitLayout**.\n- Para uma lista de registros com busca e seleção, use a **List**.",
});
