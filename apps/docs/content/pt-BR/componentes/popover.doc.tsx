import { Button, CheckboxField, Popover, type PopoverProps } from "@geminexus/reactify";
import { FilterIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import contatoNoHover from "../../../examples/popover/contato-no-hover.example.tsx?raw";
import cabecalhoProprio from "../../../examples/popover/cabecalho-proprio.example.tsx?raw";
import corDaEtiqueta from "../../../examples/popover/cor-da-etiqueta.example.tsx?raw";
import entregasDoPedido from "../../../examples/popover/entregas-do-pedido.example.tsx?raw";
import filtroDePedidos from "../../../examples/popover/filtro-de-pedidos.example.tsx?raw";

const statuses = [
  { value: "pending", label: "Aguardando pagamento" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
];

// O Uso abre o filtro pelo botão; o código traz as props fixas e as dos controles.
function OrderFilter(props: Pick<PopoverProps, "side" | "align" | "openOnHover">) {
  return (
    <Popover
      {...props}
      title="Filtrar pedidos"
      description="Mostra só os pedidos nos estados marcados."
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<FilterIcon aria-hidden />}>
          Filtrar
        </Button>
      }
    >
      {({ close }) => (
        <div className="flex flex-col gap-3">
          <CheckboxField
            label="Estado do pedido"
            options={statuses}
            defaultValue={["pending", "picking"]}
          />
          <Button variant="flat" color="primary" size="sm" className="self-end" onClick={close}>
            Aplicar
          </Button>
        </div>
      )}
    </Popover>
  );
}

export default defineComponentDoc({
  name: "Popover",
  slug: "popover",
  category: "contencao",
  summary:
    "Painel flutuante ancorado a um botão, para filtros, ajustes rápidos e um resumo de contexto. Guarda o próprio estado, e o conteúdo fecha o painel por `{ close }`.",
  // O painel abre num portal, que a miniatura estática não desenha: o botão e
  // o painel ficam à mão, um sob o outro.
  thumbnail: (
    <div className="flex flex-col items-start gap-1">
      <Button variant="outlined" color="neutral" prependIcon={<FilterIcon aria-hidden />}>
        Filtrar
      </Button>
      <div className="flex w-72 flex-col gap-3 rounded-lg bg-popover p-4 text-popover-foreground shadow-md ring-1 ring-foreground/10">
        <div className="flex flex-col gap-0.5">
          <p className="text-ui font-medium">Filtrar pedidos</p>
          <p className="text-meta text-muted-foreground">Mostra só os estados marcados.</p>
        </div>
        <CheckboxField
          label="Estado do pedido"
          options={statuses}
          defaultValue={["pending", "picking"]}
        />
      </div>
    </div>
  ),
  thumbnailScale: 0.45,
  usage: {
    component: OrderFilter,
    codeProps: {
      title: '"Filtrar pedidos"',
      description: '"Mostra só os pedidos nos estados marcados."',
      trigger: '<Button variant="outlined" color="neutral">Filtrar</Button>',
    },
    children:
      '{({ close }) => <><CheckboxField label="Estado do pedido" options={statuses} /><Button onClick={close}>Aplicar</Button></>}',
    controls: [
      {
        prop: "side",
        kind: "segment",
        options: ["top", "right", "bottom", "left"],
        initial: "bottom",
      },
      { prop: "align", kind: "segment", options: ["start", "center", "end"], initial: "start" },
      { prop: "openOnHover", kind: "switch" },
    ],
  },
  api: ["Popover"],
  guide: {
    props: [
      {
        title: "Fechar por dentro",
        text: "Em função, `children` recebe `{ close }`: o Aplicar troca o filtro da lista e fecha o painel, sem estado de aberto no app. O rascunho do painel só vale no Aplicar.",
        example: exampleRef(
          "popover-filtro-de-pedidos",
          { "filtro-de-pedidos.tsx": filtroDePedidos },
          "wide",
        ),
      },
      {
        title: "Sem título",
        text: "Quando o conteúdo se explica (uma paleta de cores), o painel fica sem cabeçalho, e o `label` dá o nome lido pelo leitor de tela. Sem `title` nem `label`, o kit avisa em desenvolvimento.",
        example: exampleRef("popover-cor-da-etiqueta", { "cor-da-etiqueta.tsx": corDaEtiqueta }),
      },
      {
        title: "Cabeçalho próprio",
        text: "`slots.header` troca o conteúdo do cabeçalho e recebe `renderTitle`, `renderDescription` e `renderDefault`, para reaproveitar as peças do kit. O slot desenha o cabeçalho mesmo sem `title`; aí o nome vem do `label` (sem os dois, o kit avisa em desenvolvimento).",
        example: exampleRef("popover-cabecalho-proprio", {
          "cabecalho-proprio.tsx": cabecalhoProprio,
        }),
      },
      {
        title: "Abrir no hover",
        text: "`openOnHover` abre o resumo do cliente ao passar o mouse no nome, com o atraso do `Tooltip`; o clique continua abrindo, e no toque só ele vale.",
        example: exampleRef("popover-contato-no-hover", { "contato-no-hover.tsx": contatoNoHover }),
      },
      {
        title: "Largura",
        text: "A largura vai no `className` (`w-96`), para o conteúdo que pede mais espaço; em tela estreita, o painel não passa da largura da tela. As props nativas (`id`, `data-*`) e a `ref` também vão no painel. Aqui o exemplo abre já aberto (`defaultOpen`).",
        example: exampleRef(
          "popover-entregas-do-pedido",
          { "entregas-do-pedido.tsx": entregasDoPedido },
          { layout: "app", height: "content" },
        ),
      },
    ],
    examples: [],
  },
  a11y: {
    keys: [
      { keys: ["Enter", "Espaço"], action: "No botão, abre o painel e leva o foco para dentro." },
      { keys: ["Tab"], action: "Percorre o conteúdo do painel." },
      { keys: ["Esc"], action: "Fecha o painel e devolve o foco ao botão." },
    ],
    notes: [
      "O painel tem o papel `dialog`, com o `title` (ou o `label`) como nome e a `description` como descrição.",
      "O botão anuncia que abre um painel e se ele está aberto (`aria-expanded`).",
      "Para só um texto de ajuda, use o **Tooltip**; o Popover é para conteúdo que se usa.",
    ],
  },
  related: ["Tooltip", "Dialog"],
  whenToUse:
    "Use para controles pequenos que não merecem uma página (filtros, uma cor, um ajuste) ou para um resumo de contexto sem sair da tela.\n\n- Para só um texto de ajuda, use o **Tooltip**.\n- Para uma tarefa com várias etapas ou que pede foco, use o **Dialog**.\n- Para uma lista de ações, use o **ActionMenu**.",
});
