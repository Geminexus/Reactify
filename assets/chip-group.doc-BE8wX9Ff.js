import{n as e,t}from"./chip-group-Cx8vqp4q.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{n as i}from"./pedidos-DM9EwIJ2.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";

const cores: ChipGroupItem[] = [
  { value: "grafite", label: "Grafite", color: "#374151" },
  { value: "areia", label: "Areia", color: "#d6c7a1" },
  { value: "oceano", label: "Oceano", color: "#1d4ed8" },
  { value: "musgo", label: "Musgo", color: "#3f6212" },
  { value: "marca", label: "Cor da marca", color: "primary" },
];

const hex: Record<string, string> = {
  grafite: "#374151",
  areia: "#d6c7a1",
  oceano: "#1d4ed8",
  musgo: "#3f6212",
  marca: "var(--primary)",
};

export default function AmostraDeCor() {
  return (
    <div className="flex flex-col gap-6">
      {/* O \`color\` do item desenha o ponto na cor exata, também no marcado. */}
      <ChipGroup label="Cor da caneca" items={cores} mandatory defaultValue={["oceano"]} />
      {/* \`slots.chip\` troca o chip inteiro: a amostra redonda leva as \`props\`
          do botão e segue marcando, com as setas e o nome da cor. O marcado é
          o anel duplo colado; o foco, o contorno mais afastado. */}
      <ChipGroup
        label="Cor da tampa"
        items={cores}
        mandatory
        defaultValue={["grafite"]}
        slots={{
          chip: ({ item, props }) => (
            <button
              {...props}
              type="button"
              className="size-9 rounded-full ring-1 ring-foreground/30 ring-inset aria-pressed:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-ring"
              style={{ background: hex[item.value] }}
            />
          ),
        }}
      />
    </div>
  );
}
`,s=`import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";
import {
  AppleIcon,
  BeefIcon,
  CakeSliceIcon,
  CoffeeIcon,
  CupSodaIcon,
  MilkIcon,
  SandwichIcon,
  SprayCanIcon,
  WheatIcon,
} from "lucide-react";

const categorias: ChipGroupItem[] = [
  { value: "mercearia", label: "Mercearia", icon: <WheatIcon aria-hidden /> },
  { value: "hortifruti", label: "Hortifrúti", icon: <AppleIcon aria-hidden /> },
  { value: "acougue", label: "Açougue", icon: <BeefIcon aria-hidden /> },
  { value: "laticinios", label: "Laticínios e frios", icon: <MilkIcon aria-hidden /> },
  { value: "padaria", label: "Padaria", icon: <SandwichIcon aria-hidden /> },
  { value: "confeitaria", label: "Confeitaria", icon: <CakeSliceIcon aria-hidden /> },
  { value: "bebidas", label: "Bebidas", icon: <CupSodaIcon aria-hidden /> },
  { value: "cafes", label: "Cafés e chás", icon: <CoffeeIcon aria-hidden /> },
  { value: "limpeza", label: "Limpeza", icon: <SprayCanIcon aria-hidden /> },
];

export default function CategoriasDoEstoque() {
  return (
    // Os chips quebram de linha quando não cabem: nenhum fica escondido.
    <ChipGroup
      className="max-w-xl"
      label="Categorias do estoque"
      items={categorias}
      defaultValue={["mercearia", "bebidas"]}
      multiple
      filter
    />
  );
}
`,c=`import { ChipGroup } from "@geminexus/reactify";

import { statusDoPedido } from "./pedidos";

export default function FiltroDeStatus() {
  return (
    // \`filter\` põe o ✓ no marcado; \`multiple\` deixa marcar vários status.
    <ChipGroup
      label="Status do pedido"
      items={statusDoPedido}
      defaultValue={["separacao", "transito"]}
      multiple
      filter
    />
  );
}
`,l=`import { ChipGroup, List, useFormat } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";
import { useState } from "react";

import { pedidos, statusDoPedido } from "./pedidos";

export default function PedidosPorStatus() {
  const [status, setStatus] = useState<string[]>(["separacao", "transito"]);
  const { formatCount } = useFormat();
  // Sem status marcado, a lista mostra todos.
  const visiveis = status.length
    ? pedidos.filter((pedido) => status.includes(pedido.status))
    : pedidos;
  const rotulo = (valor: string) => statusDoPedido.find((item) => item.value === valor)?.label;
  return (
    <div className="flex w-full flex-col gap-3">
      <ChipGroup
        label="Filtrar por status"
        items={statusDoPedido}
        value={status}
        onValueChange={setStatus}
        multiple
        filter
      />
      <p className="m-0 text-meta text-muted-foreground" aria-live="polite">
        <span className="tabular-nums">{formatCount(visiveis.length)}</span> de{" "}
        <span className="tabular-nums">{formatCount(pedidos.length)}</span> pedidos
      </p>
      <List
        label="Pedidos"
        layout="media"
        divider="line"
        items={visiveis}
        render={(pedido) => ({
          id: pedido.codigo,
          title: pedido.cliente,
          description: \`\${pedido.codigo} · \${rotulo(pedido.status)}\`,
          media: <PackageIcon aria-hidden />,
          details: <span className="tabular-nums">{pedido.itens} itens</span>,
        })}
      />
    </div>
  );
}
`,u=`import type { ChipGroupItem } from "@geminexus/reactify";

export type Status = "aguardando" | "separacao" | "transito" | "entregue" | "cancelado";

export const statusDoPedido: ChipGroupItem[] = [
  { value: "aguardando", label: "Aguardando pagamento" },
  { value: "separacao", label: "Em separação" },
  { value: "transito", label: "Em trânsito" },
  { value: "entregue", label: "Entregue" },
  { value: "cancelado", label: "Cancelado" },
];

export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  status: Status;
}

export const pedidos: Pedido[] = [
  { codigo: "PED-1042", cliente: "Padaria Estrela", itens: 12, status: "separacao" },
  { codigo: "PED-1043", cliente: "Mercado Bom Preço", itens: 48, status: "transito" },
  { codigo: "PED-1044", cliente: "Farmácia Vida Nova", itens: 6, status: "aguardando" },
  { codigo: "PED-1045", cliente: "Empório Serra", itens: 9, status: "entregue" },
  { codigo: "PED-1046", cliente: "Açougue Boi de Ouro", itens: 3, status: "cancelado" },
  { codigo: "PED-1047", cliente: "Hortifruti da Praça", itens: 21, status: "transito" },
  { codigo: "PED-1048", cliente: "Livraria Página Um", itens: 14, status: "separacao" },
];
`,d=`import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";

const tamanhos: ChipGroupItem[] = [
  { value: "p", label: "P" },
  { value: "m", label: "M" },
  { value: "g", label: "G" },
  { value: "gg", label: "GG", disabled: "Sem estoque; chega dia 15." },
];

export default function TamanhoDaCamiseta() {
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 font-semibold">Camiseta básica algodão · azul-marinho</p>
      {/* Um tamanho por vez, e sempre um marcado; o GG diz por que está bloqueado. */}
      <ChipGroup
        label="Tamanho"
        items={tamanhos}
        defaultValue={["m"]}
        mandatory
        variant="outlined"
      />
    </div>
  );
}
`,f=a();function p(e){return(0,f.jsx)(t,{...e,label:`Status do pedido`,items:i,defaultValue:[`separacao`],className:`max-w-md`})}var m=r({name:`ChipGroup`,slug:`chip-group`,category:`selecao`,summary:`Chips que marcam: filtros de status, categorias, tamanhos. Um ou vários, com o ✓ no filtro, e quebram de linha quando não cabem.`,thumbnail:(0,f.jsx)(t,{label:`Status do pedido`,items:i.slice(1,4),defaultValue:[`separacao`,`transito`],multiple:!0,filter:!0}),thumbnailScale:.6,usage:{component:p,codeProps:{label:`"Status do pedido"`,items:`statusDoPedido`,defaultValue:`["separacao"]`},controls:[{prop:`filter`,kind:`switch`,initial:!0},{prop:`multiple`,kind:`switch`,initial:!0},{prop:`mandatory`,kind:`switch`},{prop:`variant`,kind:`segment`,options:[`outlined`,`tonal`,`text`]},{prop:`color`,kind:`color`,options:[`primary`,`neutral`,`success`],initial:`primary`},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`]},{prop:`size`,kind:`segment`,options:[`md`,`lg`],initial:`md`},{prop:`disabled`,kind:`switch`}]},api:[`ChipGroup`],anatomy:{parts:e,labels:{chip:`Chip`},render:e=>(0,f.jsx)(t,{label:`Status do pedido`,items:i.slice(1,4),defaultValue:[`transito`],multiple:!0,filter:!0,classNames:e})},guide:{props:[{title:`Filtro com vários`,text:"Com `filter`, o chip marcado ganha o ✓ antes do rótulo; com `multiple`, cada chip liga e desliga sozinho. O marcado fica `tonal` no `color`; o solto, no `variant`, em neutro.",example:n(`chip-group-filtro-de-status`,{"filtro-de-status.tsx":c,"pedidos.ts":u})},{title:`Um por vez, com motivo`,text:"Sem `multiple`, marcar um desmarca o outro; `mandatory` não deixa desmarcar o último. Para a escolha de um só, o helper `useSingleValue(valor, setValor)` devolve o `value` e o `onValueChange` prontos para espalhar: o app guarda um valor simples, sem lista. O chip com texto em `disabled` segue nas setas e mostra o motivo no mouse, no foco e no toque.",example:n(`chip-group-tamanho`,{"tamanho.tsx":d})},{title:`Muitos chips`,text:"Os chips quebram de linha quando não cabem, em qualquer largura: nenhum fica escondido nem cortado. O `label` aceita nó (um contador ao lado do nome) com `textValue` como nome acessível; `itemProps` põe eventos e `data-*` em cada botão e `slotProps.chip` ajusta o `Chip` de dentro.",example:n(`chip-group-categorias`,{"categorias.tsx":s})},{title:`Amostra de cor`,text:"O `color` do item desenha um ponto na cor exata antes do rótulo: o sólido do tom ou a cor livre. `slots.chip` troca o chip inteiro: com `renderDefault`, embrulha o do kit; sem ele, o desenho do app espalha as `props` do botão e segue marcando, com as setas e o nome do chip.",example:n(`chip-group-amostra-de-cor`,{"amostra-de-cor.tsx":o})}],examples:[{title:`Filtrar os pedidos`,text:"O `onValueChange` recebe a lista dos valores marcados. Com `value`, a tela guarda os status e filtra a `List`; sem nenhum marcado, mostra todos os pedidos.",example:n(`chip-group-lista-filtrada`,{"lista-filtrada.tsx":l,"pedidos.ts":u},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Entra no grupo e sai dele: uma parada só.`},{keys:[`←`,`→`],action:`Passa de chip em chip, inclusive o bloqueado com motivo.`},{keys:[`Enter`,`Espaço`],action:`Marca ou desmarca o chip em foco.`}],notes:["O grupo tem o papel `group` com o nome do `label`; cada chip é um botão com `aria-pressed`.","O ✓ do filtro é decorativo: o estado sai do `aria-pressed`.",`O motivo do chip bloqueado é a descrição acessível.`]},related:[`ButtonToggle`,`TableFilters`],whenToUse:`Use para filtrar uma lista por categorias ou para escolher entre opções curtas que podem ser muitas.

- Para poucas opções que trocam a forma de ver a tela, use o **ButtonToggle**.
- Para os filtros de uma tabela, com busca e campos, use o **TableFilters**.`});export{m as default};