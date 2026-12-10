import { Chip, chipParts } from "@geminexus/reactify";
import { CircleCheckIcon, TagIcon, TruckIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import carimbo from "../../../examples/chip/carimbo.example.tsx?raw";
import etiquetas from "../../../examples/chip/etiquetas.example.tsx?raw";
import filtro from "../../../examples/chip/filtro.example.tsx?raw";
import linkEDesabilitado from "../../../examples/chip/link-e-desabilitado.example.tsx?raw";
import pedidosFiltrados from "../../../examples/chip/pedidos-filtrados.example.tsx?raw";
import textoLongo from "../../../examples/chip/texto-longo.example.tsx?raw";
import tamanhos from "../../../examples/chip/tamanhos.example.tsx?raw";
import variantes from "../../../examples/chip/variantes.example.tsx?raw";

export default defineComponentDoc({
  name: "Chip",
  slug: "chip",
  category: "contencao",
  summary:
    "Rótulo curto num tom: atributo, etiqueta removível, filtro ligado ou o carimbo de estado de um pedido. O rótulo longo quebra, nunca corta.",
  thumbnail: (
    <div className="flex w-80 flex-wrap items-center gap-2">
      <Chip variant="stamp" color="success" density="compact" prependIcon={<CircleCheckIcon />}>
        Pago
      </Chip>
      <Chip variant="outlined" color="primary" selected onClick={() => {}}>
        Frete grátis
      </Chip>
      <Chip prependIcon={<TagIcon />} onClose={() => {}}>
        Cozinha
      </Chip>
      <Chip variant="tonal" color="progress" prependIcon={<TruckIcon />}>
        Em transporte
      </Chip>
    </div>
  ),
  thumbnailScale: 0.75,
  usage: {
    component: Chip,
    children: "Frete expresso",
    controls: [
      {
        prop: "variant",
        kind: "segment",
        options: ["tonal", "flat", "outlined", "text", "stamp"],
        initial: "tonal",
      },
      {
        prop: "color",
        kind: "color",
        options: ["neutral", "primary", "success", "warning", "danger"],
        initial: "neutral",
      },
      {
        prop: "prependIcon",
        kind: "switch",
        initial: true,
        on: { value: <TruckIcon aria-hidden />, code: "<TruckIcon aria-hidden />" },
      },
      { prop: "size", kind: "segment", options: ["md", "lg"], initial: "md" },
      { prop: "loading", kind: "switch" },
      {
        prop: "onClose",
        kind: "switch",
        label: "onClose (fechar)",
        on: { value: () => {}, code: "() => removeFilter()" },
      },
    ],
  },
  api: ["Chip"],
  anatomy: {
    parts: chipParts,
    labels: {
      prependIcon: "Ícone do início",
      appendIcon: "Ícone do fim",
      label: "Rótulo",
      close: "Botão de fechar",
    },
    render: (classNames) => (
      <Chip
        variant="outlined"
        color="primary"
        prependIcon={<TruckIcon />}
        appendIcon={<CircleCheckIcon />}
        onClose={() => {}}
        classNames={classNames}
      >
        Frete expresso
      </Chip>
    ),
  },
  guide: {
    props: [
      {
        title: "Variante e cor",
        text: 'O padrão é <ApiDefault of="Chip.variant" />, e `stamp` é o carimbo de estado. A cor diz o papel: um tom do kit ou uma cor CSS livre, cujo contraste fica com quem a passa.',
        example: exampleRef("chip-variantes", { "variantes.tsx": variantes }, "wide"),
      },
      {
        title: "Carimbo de estado",
        text: '`variant="stamp"` com `density="compact"` é o estado de um pedido: tinta tonal, fio na cor e caixa alta. O ícone repete o estado sem depender da cor, e `loading` o faz girar.',
        example: exampleRef("chip-carimbo", { "carimbo.tsx": carimbo }),
      },
      {
        title: "Filtro",
        text: "Com `onClick`, o chip vira botão; `selected` marca o filtro ligado com o ✓ e `aria-pressed`. Para um grupo de filtros com o estado pronto, use o `ChipGroup`.",
        example: exampleRef("chip-filtro", { "filtro.tsx": filtro }),
      },
      {
        title: "Etiqueta removível",
        text: "`onClose` mostra o botão de fechar, e quem usa tira o chip da lista. Dê a `closeLabel` o nome da etiqueta, para o leitor de tela saber qual sai.",
        example: exampleRef("chip-etiquetas", { "etiquetas.tsx": etiquetas }),
      },
      {
        title: "Link e desabilitado",
        text: "Com `href`, o chip é o link do app (o `linkRenderer` do `KitProvider`). `disabled` vale só no clicável: o botão fica bloqueado e o link vira texto sem destino.",
        example: exampleRef("chip-link-e-desabilitado", {
          "link-e-desabilitado.tsx": linkEDesabilitado,
        }),
      },
      {
        title: "Tamanho",
        text: '`size="lg"` leva o chip à altura do `Button` `lg` (12 passos de espaçamento no celular, 51,2 px com a escala 1,0667 dele, acima dos 44 px de toque; 10 passos de `sm:` em diante, 40 px a partir de `md`), com o texto no meio: use no chip que se toca no celular. Aceita valor por breakpoint. A etiqueta pequena é o carimbo compacto.',
        example: exampleRef("chip-tamanhos", { "tamanhos.tsx": tamanhos }),
      },
      {
        title: "Rótulo longo",
        text: "Sem espaço, o rótulo quebra e a pílula vira cantos de cartão; o texto nunca é cortado, e os ícones ficam na primeira linha.",
        example: exampleRef("chip-texto-longo", { "texto-longo.tsx": textoLongo }),
      },
    ],
    examples: [
      {
        title: "Pedidos filtrados por situação",
        text: "Os chips de cima filtram a lista, e o carimbo de cada pedido mostra a situação no mesmo tom do filtro. Limpar diz por que está desabilitado quando não há filtro.",
        example: exampleRef(
          "chip-pedidos-filtrados",
          { "pedidos-filtrados.tsx": pedidosFiltrados },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Tab"], action: "Leva ao chip clicável ou ao botão de fechar." },
      { keys: ["Enter", "Espaço"], action: "Liga ou desliga o filtro; no fechar, remove o chip." },
    ],
    notes: [
      "O chip estático não é parada de Tab: só o fechar é interativo.",
      'O filtro anuncia ligado ou desligado pelo `aria-pressed`; o fechar se chama "Remover" (ou a `closeLabel`).',
      "Os ícones são decorativos e ficam fora do nome acessível.",
      "A raiz leva `ref` e as props nativas, e expõe `data-variant` e `data-color` (o estilo e o papel em vigor).",
      "No celular, a área de toque do fechar vai a 44px sem mudar o tamanho do chip.",
    ],
  },
  related: ["ChipGroup", "Button"],
  whenToUse:
    "Use para atributos, etiquetas, filtros aplicados e o estado de um registro.\n\n- Para um grupo de filtros, use o **ChipGroup**.\n- Para uma ação de verdade (enviar, salvar), use o **Button**.\n- Para contagem, use texto tabular ou a **Metric**.",
});
