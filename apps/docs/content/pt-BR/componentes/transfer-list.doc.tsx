import { TransferList, transferListParts, type TransferListProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import busca from "../../../examples/transfer-list/busca.example.tsx?raw";
import colunas from "../../../examples/transfer-list/colunas.example.tsx?raw";
import permissoes from "../../../examples/transfer-list/permissoes.example.tsx?raw";

const columns = [
  { id: "numero", label: "Número" },
  { id: "cliente", label: "Cliente" },
  { id: "data", label: "Data do pedido" },
  { id: "total", label: "Total" },
  { id: "entrega", label: "Previsão de entrega" },
  { id: "vendedor", label: "Vendedor" },
];

// A lista do quadro de Uso: os itens são fixos, os controles mudam o resto.
function ColunasDoPedido(props: Omit<TransferListProps, "items">) {
  return <TransferList {...props} items={columns} defaultValue={["numero", "cliente"]} />;
}

export default defineComponentDoc({
  name: "TransferList",
  slug: "transfer-list",
  category: "selecao",
  summary:
    "A lista de transferência: o que dá para escolher de um lado, o que foi escolhido do outro, e a pessoa move itens entre as duas.",
  thumbnail: (
    <div className="w-80">
      <TransferList
        items={columns.slice(0, 4)}
        defaultValue={["numero"]}
        className="[--transfer-list-height:8rem]"
      />
    </div>
  ),
  usage: {
    component: ColunasDoPedido,
    codeProps: { items: "{columns}", defaultValue: '{["numero", "cliente"]}' },
    controls: [
      { prop: "searchable", kind: "switch" },
      { prop: "reorderable", kind: "switch" },
      { prop: "readonly", kind: "switch" },
      { prop: "disabled", kind: "switch" },
    ],
  },
  api: ["TransferList"],
  anatomy: {
    parts: transferListParts,
    labels: {
      root: "Raiz",
      pane: "Cada lista",
      header: "Cabeçalho",
      title: "Título",
      count: "Contagem",
      search: "Faixa da busca",
      list: "Caixa que rola",
      item: "Linha",
      controls: "Botões de mover",
    },
    render: (classNames) => (
      <TransferList
        items={columns.slice(0, 4)}
        defaultValue={["numero"]}
        searchable
        classNames={classNames}
        className="[--transfer-list-height:9rem]"
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Itens e valor",
        text: "`items` são todos os itens, cada um com `id` e `label` (e `description`, `icon` e `disabled`, se houver). O valor são os ids escolhidos, na ordem da lista da direita: `defaultValue` para começar, ou `value` com `onValueChange` para controlar. Marca-se pela caixa de cada linha, ou pela do cabeçalho, que marca todas, e move-se pelos botões do meio; Enter ou duplo clique movem uma linha direto. `titles` troca os títulos, que são também o nome de cada lista para o leitor de tela. Com `reorderable`, a lista da direita ganha a alça de ordenar da `List`, e a ordem nova vai no valor.",
        example: exampleRef("transfer-list-colunas", { "colunas.tsx": colunas }),
      },
      {
        title: "Descrição, item travado e formulário",
        text: "`description` põe o texto de apoio sob o nome. O item com `disabled` fica onde está, sem marcar nem mover; com texto, ele é o motivo, mostrado na linha e lido pelo leitor de tela. `emptyText` troca o texto de cada lista vazia. Com `name`, a peça escreve um campo oculto por id escolhido, na ordem, e entra num formulário nativo sem mais nada.",
        example: exampleRef("transfer-list-permissoes", { "permissoes.tsx": permissoes }),
      },
      {
        title: "Lista longa: busca e limite",
        text: "`searchable` põe uma busca em cada lista, no nome e na descrição, sem diferenciar caixa nem acento. O que foi marcado e saiu da busca segue marcado, e a faixa da busca diz quantos estão fora dela. `max` limita os escolhidos: passado dele, o botão de mover fica bloqueado e diz o motivo. A altura das listas é a variável `--transfer-list-height` (padrão `16rem`), trocada no `className`.",
        example: exampleRef("transfer-list-busca", { "busca.tsx": busca }),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      {
        keys: ["Tab"],
        action:
          "Uma parada por lista (a linha em que o foco esteve), mais a caixa de marcar todos, a busca e os botões de mover.",
      },
      { keys: ["↑", "↓"], action: "Andam pelas linhas da lista." },
      { keys: ["Home", "End"], action: "Vão à primeira e à última linha." },
      { keys: ["Espaço"], action: "Marca e desmarca a linha." },
      { keys: ["Enter"], action: "Move a linha para a outra lista; o foco segue na vizinha." },
      { keys: ["Ctrl", "A"], action: "Marca ou desmarca todas as linhas à vista." },
      {
        keys: ["←", "→"],
        action: "Com `reorderable`, trocam entre a caixa e a alça de ordenar da linha.",
      },
    ],
    notes: [
      "Cada lista é um grupo com o título como nome; cada linha tem uma caixa de marcar com o nome do item e a descrição dele.",
      "Depois de mover, o leitor de tela ouve o que aconteceu (“2 itens movidos para Escolhidos”). Pelos botões, o foco fica no botão; pelo Enter, vai à linha vizinha da mesma lista ou, movida a última, acompanha o item.",
      "O botão de mover sem nada marcado, ou barrado pelo `max`, segue focável e diz o motivo.",
      "Sem largura para as duas listas lado a lado (640px de contêiner), elas empilham, e os botões viram uma fileira entre elas, com as setas para baixo e para cima.",
      "O item entra na lista de destino com a presença da `List`; no movimento reduzido, troca direto.",
    ],
  },
  related: ["List", "CheckboxField", "AutocompleteField", "DataTable"],
  whenToUse:
    "Use quando a pessoa monta um conjunto a partir de outro e precisa ver os dois ao mesmo tempo: as colunas de uma tabela, as permissões de um perfil, os produtos de uma promoção.\n\n- Para escolher poucos entre poucos (até uns sete), use o **CheckboxField** em grupo.\n- Para escolher numa lista longa sem ver os escolhidos lado a lado, use o **AutocompleteField** múltiplo.\n- Para só ordenar uma lista, use a **List** com `reorderable`.",
});
