import{n as e,t}from"./button-toggle-CHnHzqo5.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{n as i}from"./periodos-CV5nM3N_.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`import { ButtonToggle, List, Stack, useSingleValue } from "@geminexus/reactify";
import { LayoutGridIcon, ListIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

import { entregas } from "./entregas";

const visualizacoes = [
  { value: "lista", label: "Ver em lista", icon: <ListIcon aria-hidden /> },
  { value: "cartoes", label: "Ver em cartões", icon: <LayoutGridIcon aria-hidden /> },
];

export default function EntregasDoDia() {
  // Um valor só no estado; o \`useSingleValue\` faz a ponte com a lista do grupo.
  const [visualizacao, setVisualizacao] = useState("lista");
  const selecao = useSingleValue(visualizacao, (valor) => setVisualizacao(valor ?? "lista"));
  const emCartoes = visualizacao === "cartoes";
  return (
    <Stack gap="sm" className="w-full">
      <Stack direction="horizontal" justify="between" align="center" wrap={false}>
        <p className="m-0 font-semibold">Entregas de hoje</p>
        <ButtonToggle
          label="Visualização das entregas"
          items={visualizacoes}
          {...selecao}
          mandatory
          iconOnly
        />
      </Stack>
      {/* Em cartões, a grade passa a duas colunas quando a lista tem 640px. */}
      <List
        label="Entregas de hoje"
        layout={emCartoes ? "grid" : "media"}
        columns={emCartoes ? { base: 1, sm: 2 } : undefined}
        divider="line"
        items={entregas}
        render={(entrega) => ({
          id: entrega.codigo,
          title: entrega.cliente,
          description: \`\${entrega.bairro} · \${entrega.janela}\`,
          media: <TruckIcon aria-hidden />,
          details: <span className="tabular-nums">{entrega.volumes} volumes</span>,
        })}
      />
    </Stack>
  );
}
`,s=`export interface Entrega {
  codigo: string;
  cliente: string;
  bairro: string;
  janela: string;
  volumes: number;
}

export const entregas: Entrega[] = [
  { codigo: "8812", cliente: "Padaria Estrela", bairro: "Centro", janela: "9h–10h", volumes: 14 },
  {
    codigo: "8813",
    cliente: "Mercado Bom Preço",
    bairro: "Savassi",
    janela: "10h–11h",
    volumes: 32,
  },
  {
    codigo: "8814",
    cliente: "Farmácia Vida Nova",
    bairro: "Funcionários",
    janela: "11h–12h",
    volumes: 6,
  },
  { codigo: "8815", cliente: "Empório Serra", bairro: "Lourdes", janela: "14h–15h", volumes: 9 },
];
`,c=`import { ButtonToggle, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { faturamento, periodos } from "./periodos";

export default function FaturamentoPorPeriodo() {
  const [periodo, setPeriodo] = useState(["30"]);
  const { formatNumber, formatCount } = useFormat();
  const resumo = faturamento[periodo[0]];
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="m-0 font-semibold">Faturamento</p>
        <ButtonToggle
          label="Período do faturamento"
          variant="tonal"
          density="compact"
          items={periodos}
          value={periodo}
          onValueChange={setPeriodo}
          mandatory
        />
      </div>
      <p className="m-0 text-display tabular-nums">{formatNumber("currency", resumo.total)}</p>
      <p className="m-0 text-meta text-muted-foreground">
        <span className="tabular-nums">{formatCount(resumo.pedidos)}</span> pedidos nos últimos{" "}
        {periodos.find((item) => item.value === periodo[0])?.label}
      </p>
    </div>
  );
}
`,l=`import { ButtonToggle, type ButtonToggleItem } from "@geminexus/reactify";
import { CalendarClockIcon, StoreIcon, TruckIcon } from "lucide-react";

const formas: ButtonToggleItem[] = [
  { value: "casa", label: "Entrega em casa", icon: <TruckIcon aria-hidden /> },
  { value: "agendada", label: "Entrega agendada", icon: <CalendarClockIcon aria-hidden /> },
  { value: "retirada", label: "Retirada na loja", icon: <StoreIcon aria-hidden /> },
];

export default function FormaDeEntrega() {
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="m-0 font-semibold">Como o cliente recebe o pedido?</p>
      <ButtonToggle label="Forma de entrega" items={formas} defaultValue={["retirada"]} mandatory />
    </div>
  );
}
`,u=`import { ButtonToggle, type ButtonToggleItem } from "@geminexus/reactify";
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
} from "lucide-react";

const estilos: ButtonToggleItem[] = [
  { value: "negrito", label: "Negrito", icon: <BoldIcon aria-hidden /> },
  { value: "italico", label: "Itálico", icon: <ItalicIcon aria-hidden /> },
  { value: "sublinhado", label: "Sublinhado", icon: <UnderlineIcon aria-hidden /> },
];

const alinhamentos: ButtonToggleItem[] = [
  { value: "esquerda", label: "Alinhar à esquerda", icon: <AlignLeftIcon aria-hidden /> },
  { value: "centro", label: "Centralizar", icon: <AlignCenterIcon aria-hidden /> },
  { value: "direita", label: "Alinhar à direita", icon: <AlignRightIcon aria-hidden /> },
];

export default function DescricaoDoProduto() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Cada estilo liga e desliga sozinho. */}
      <ButtonToggle
        label="Estilo do texto"
        items={estilos}
        defaultValue={["negrito"]}
        multiple
        iconOnly
      />
      {/* Um alinhamento por vez, e sempre um marcado. */}
      <ButtonToggle
        label="Alinhamento do texto"
        items={alinhamentos}
        defaultValue={["esquerda"]}
        mandatory
        iconOnly
      />
    </div>
  );
}
`,d=`import { ButtonToggle } from "@geminexus/reactify";

import { periodos } from "./periodos";

// Três períodos: o bloqueado fica à vista até no celular.
const opcoes = periodos.filter((periodo) => periodo.value !== "90");

export default function PeriodoDoRelatorio() {
  return (
    // "12 meses" segue nas setas e no Tab do grupo; o motivo abre no foco e no toque.
    <ButtonToggle
      label="Período do relatório"
      variant="tonal"
      items={opcoes}
      defaultValue={["30"]}
      mandatory
    />
  );
}
`,f=`import type { ButtonToggleItem } from "@geminexus/reactify";

export const periodos: ButtonToggleItem[] = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
  { value: "365", label: "12 meses", disabled: "Disponível no plano anual." },
];

/** Faturamento de cada período, em reais. */
export const faturamento: Record<string, { total: number; pedidos: number }> = {
  "7": { total: 18_420.5, pedidos: 64 },
  "30": { total: 81_937.2, pedidos: 287 },
  "90": { total: 236_110.9, pedidos: 842 },
};
`,p=`import { ButtonToggle, type ButtonToggleItem } from "@geminexus/reactify";
import { PackageIcon, ReceiptTextIcon, TruckIcon } from "lucide-react";

const status: ButtonToggleItem[] = [
  { value: "separacao", label: "Em separação", icon: <PackageIcon aria-hidden /> },
  { value: "transito", label: "Em trânsito", icon: <TruckIcon aria-hidden /> },
  { value: "faturadas", label: "Faturadas", icon: <ReceiptTextIcon aria-hidden /> },
];

export default function StatusDasEntregas() {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-3 p-4">
      <p className="m-0 font-semibold">Entregas de hoje</p>
      {/* Abaixo de 768px, só os ícones; o \`label\` de cada item vira o nome e a dica. */}
      <ButtonToggle
        label="Status das entregas"
        items={status}
        defaultValue={["transito"]}
        mandatory
        iconOnly={{ mobile: true }}
      />
    </div>
  );
}
`,m=`import { ButtonToggle } from "@geminexus/reactify";

import { periodos } from "./periodos";

export default function Variantes() {
  return (
    // \`min-w-0 max-w-full\`: a coluna não cresce além do quadro, e o trilho rola no celular.
    <div className="flex min-w-0 max-w-full flex-col items-start gap-4">
      <ButtonToggle label="Período (outlined)" items={periodos} defaultValue={["30"]} mandatory />
      <ButtonToggle
        label="Período (tonal)"
        variant="tonal"
        items={periodos}
        defaultValue={["30"]}
        mandatory
      />
      <ButtonToggle
        label="Período (text)"
        variant="text"
        items={periodos}
        defaultValue={["30"]}
        mandatory
      />
    </div>
  );
}
`,h=a();function g(e){return(0,h.jsx)(t,{...e,label:`Período do relatório`,items:i,defaultValue:[`30`]})}var _=r({name:`ButtonToggle`,slug:`button-toggle`,category:`selecao`,summary:`Botões que ficam marcados: a forma de ver uma lista, o período de um relatório, o estilo do texto. Um ou vários, com o motivo do item bloqueado.`,thumbnail:(0,h.jsx)(t,{label:`Período do relatório`,items:i.slice(0,3),defaultValue:[`30`],mandatory:!0}),thumbnailScale:.8,usage:{component:g,codeProps:{label:`"Período do relatório"`,items:`periodos`,defaultValue:`["30"]`},controls:[{prop:`variant`,kind:`segment`,options:[`outlined`,`tonal`,`text`],initial:`outlined`},{prop:`color`,kind:`color`,options:[`primary`,`neutral`,`success`],initial:`primary`},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`]},{prop:`mandatory`,kind:`switch`,initial:!0},{prop:`multiple`,kind:`switch`},{prop:`disabled`,kind:`switch`}]},api:[`ButtonToggle`],anatomy:{parts:e,labels:{track:`Trilho que rola`,item:`Item`,indicator:`Marca deslizante`,icon:`Ícone do item`},render:e=>(0,h.jsx)(`div`,{className:`w-48 max-w-full`,children:(0,h.jsx)(t,{label:`Período do relatório`,variant:`tonal`,items:i.slice(0,3),defaultValue:[`30`],mandatory:!0,classNames:e})})},guide:{props:[{title:`Variante`,text:'O padrão, `"outlined"`, junta os itens num fio só; `tonal` põe o marcado em relevo sobre um trilho, para a barra de filtros, e a marca desliza até o item escolhido (no movimento reduzido, troca de uma vez; `classNames.indicator` a estiliza); `text` deixa só os botões.',example:n(`button-toggle-variantes`,{"variantes.tsx":m,"periodos.ts":f})},{title:`Um, vários ou sempre um`,text:"Sem `multiple`, marcar um desmarca o outro; com ele, cada item liga e desliga sozinho. `mandatory` não deixa desmarcar o último: o alinhamento sempre tem um valor. Para a escolha de um só, o helper `useSingleValue(valor, setValor)` devolve o `value` e o `onValueChange` prontos para espalhar na peça: o app guarda um valor simples, sem lista nem `valor[0]`.",example:n(`button-toggle-formatacao`,{"formatacao.tsx":u})},{title:`Só ícone por breakpoint`,text:"`iconOnly={{ mobile: true }}` mostra só os ícones abaixo de 768px (`md`) e os rótulos acima; `itemProps` põe eventos e `data-*` no botão de cada item. O texto do `label` de cada item vira o nome acessível e a dica (com um nó no `label`, passe o `textValue`). A troca é por JS: no servidor vale a `base`, e os rótulos mudam na hidratação. Troque a largura na barra do quadro.",example:n(`button-toggle-status-por-breakpoint`,{"status-por-breakpoint.tsx":p},{layout:`app`,height:`content`,width:`mobile`})},{title:`Item desabilitado com motivo`,text:'Com texto em `disabled`, o item segue nas setas e mostra o motivo no mouse, no foco e no toque; a descrição acessível diz "Indisponível" e o motivo.',example:n(`button-toggle-periodo-com-motivo`,{"periodo-com-motivo.tsx":d,"periodos.ts":f})},{title:`Quando os itens não cabem`,text:"O grupo nunca corta um item em silêncio: sem largura, ele rola na horizontal e esmaece a ponta que esconde itens (`data-scroll-start` e `data-scroll-end`). O item marcado entra à vista ao abrir. Veja no Celular.",example:n(`button-toggle-forma-de-entrega`,{"forma-de-entrega.tsx":l},`wide`)}],events:[{title:`onValueChange`,text:"Recebe a lista dos valores marcados (com um só, a lista de um). Com `value`, a tela guarda o período e troca o total:",example:n(`button-toggle-faturamento-por-periodo`,{"faturamento-por-periodo.tsx":c,"periodos.ts":f})}],examples:[{title:`Alternar a visualização`,text:"Com `mandatory` e `iconOnly`, troca entre lista e cartões; cada item tem a dica com o rótulo. A `List` troca o `layout`; em cartões, `columns` dá duas colunas a partir de 640px de lista (`sm`).",example:n(`button-toggle-alternar-visualizacao`,{"alternar-visualizacao.tsx":o,"entregas.ts":s},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Entra no grupo pelo item marcado e sai dele.`},{keys:[`←`,`→`],action:`Passa de item em item, inclusive o bloqueado com motivo.`},{keys:[`Enter`,`Espaço`],action:`Marca ou desmarca o item em foco.`}],notes:["O grupo tem o papel `group` com o nome do `label`; cada item é um botão com `aria-pressed`.","Só ícone, o `label` do item é o nome acessível e a dica; o ícone vai com `aria-hidden`.","O item com motivo não usa `aria-disabled` (o grupo o pularia): o motivo é a descrição acessível.",`No celular, cada item tem 44px de altura (alvo de toque).`]},related:[`ChipGroup`,`Tabs`,`Button`],whenToUse:`Use para escolher entre poucas opções que mudam a tela na hora e ficam marcadas.

- Para filtros em quantidade, que quebram de linha, use o **ChipGroup**.
- Para seções de conteúdo diferentes, use as **Tabs**.
- Para uma escolha dentro de um formulário, use os campos de escolha.`});export{_ as default};