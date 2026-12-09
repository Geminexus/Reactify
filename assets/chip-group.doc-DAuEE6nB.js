import{n as e,t}from"./chip-group-CB0zaMGK.js";import{r as n,t as r}from"./define-144l1Jj-.js";import{n as i}from"./pedidos-DM9EwIJ2.js";import{bn as a}from"./base-ui-D1DvZW_E.js";var o=`import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";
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
`,s=`import { ChipGroup } from "@geminexus/reactify";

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
`,c=`import { ChipGroup, List, useFormat } from "@geminexus/reactify";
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
`,l=`import type { ChipGroupItem } from "@geminexus/reactify";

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
`,u=`import { ChipGroup, type ChipGroupItem } from "@geminexus/reactify";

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
`,d=a();function f(e){return(0,d.jsx)(t,{...e,label:`Status do pedido`,items:i,defaultValue:[`separacao`],className:`max-w-md`})}var p=r({name:`ChipGroup`,slug:`chip-group`,category:`selecao`,summary:`Chips que marcam: filtros de status, categorias, tamanhos. Um ou vários, com o ✓ no filtro, e quebram de linha quando não cabem.`,thumbnail:(0,d.jsx)(t,{label:`Status do pedido`,items:i.slice(1,4),defaultValue:[`separacao`,`transito`],multiple:!0,filter:!0}),thumbnailScale:.6,usage:{component:f,codeProps:{label:`"Status do pedido"`,items:`statusDoPedido`,defaultValue:`["separacao"]`},controls:[{prop:`filter`,kind:`switch`,initial:!0},{prop:`multiple`,kind:`switch`,initial:!0},{prop:`mandatory`,kind:`switch`},{prop:`variant`,kind:`segment`,options:[`outlined`,`tonal`,`text`]},{prop:`color`,kind:`color`,options:[`primary`,`neutral`,`success`],initial:`primary`},{prop:`density`,kind:`segment`,options:[`compact`,`default`,`comfortable`]},{prop:`disabled`,kind:`switch`}]},api:[`ChipGroup`],anatomy:{parts:e,labels:{chip:`Chip`},render:e=>(0,d.jsx)(t,{label:`Status do pedido`,items:i.slice(1,4),defaultValue:[`transito`],multiple:!0,filter:!0,classNames:e})},guide:{props:[{title:`Filtro com vários`,text:"Com `filter`, o chip marcado ganha o ✓ antes do rótulo; com `multiple`, cada chip liga e desliga sozinho. O marcado fica `tonal` no `color`; o solto, no `variant`, em neutro.",example:n(`chip-group-filtro-de-status`,{"filtro-de-status.tsx":s,"pedidos.ts":l})},{title:`Um por vez, com motivo`,text:"Sem `multiple`, marcar um desmarca o outro; `mandatory` não deixa desmarcar o último. O chip com texto em `disabled` segue nas setas e mostra o motivo no mouse, no foco e no toque.",example:n(`chip-group-tamanho`,{"tamanho.tsx":u})},{title:`Muitos chips`,text:`Os chips quebram de linha quando não cabem, em qualquer largura: nenhum fica escondido nem cortado.`,example:n(`chip-group-categorias`,{"categorias.tsx":o})}],examples:[{title:`Filtrar os pedidos`,text:"O `onValueChange` recebe a lista dos valores marcados. Com `value`, a tela guarda os status e filtra a `List`; sem nenhum marcado, mostra todos os pedidos.",example:n(`chip-group-lista-filtrada`,{"lista-filtrada.tsx":c,"pedidos.ts":l},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Entra no grupo e sai dele: uma parada só.`},{keys:[`←`,`→`],action:`Passa de chip em chip, inclusive o bloqueado com motivo.`},{keys:[`Enter`,`Espaço`],action:`Marca ou desmarca o chip em foco.`}],notes:["O grupo tem o papel `group` com o nome do `label`; cada chip é um botão com `aria-pressed`.","O ✓ do filtro é decorativo: o estado sai do `aria-pressed`.",`O motivo do chip bloqueado é a descrição acessível.`]},related:[`ButtonToggle`,`TableFilters`],whenToUse:`Use para filtrar uma lista por categorias ou para escolher entre opções curtas que podem ser muitas.

- Para poucas opções que trocam a forma de ver a tela, use o **ButtonToggle**.
- Para os filtros de uma tabela, com busca e campos, use o **TableFilters**.`});export{p as default};