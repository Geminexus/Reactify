import{n as e,t}from"./chip-4CU719Up.js";import{xt as n}from"./i18n-ZHmQ7Wpb.js";import{t as r}from"./tag-CLV41MbO.js";import{t as i}from"./truck-D4GlXm5T.js";import{r as a,t as o}from"./define-CIHRzsRu.js";import{On as s}from"./base-ui-BfAuwm1M.js";var c=`import { Chip } from "@geminexus/reactify";
import { CircleCheckIcon, CircleXIcon, ClockIcon, TruckIcon } from "lucide-react";

export default function OrderStamps() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip variant="stamp" color="success" density="compact" prependIcon={<CircleCheckIcon />}>
        Pago
      </Chip>
      <Chip variant="stamp" color="warning" density="compact" prependIcon={<ClockIcon />}>
        Aguardando pagamento
      </Chip>
      {/* Em andamento: o ícone gira; com movimento reduzido, fica parado. */}
      <Chip variant="stamp" color="progress" density="compact" prependIcon={<TruckIcon />} loading>
        Em separação
      </Chip>
      <Chip variant="stamp" color="danger" density="compact" prependIcon={<CircleXIcon />}>
        Cancelado
      </Chip>
    </div>
  );
}
`,l=`import { Button, Chip } from "@geminexus/reactify";
import { RotateCcwIcon, TagIcon } from "lucide-react";
import { useState } from "react";

const initialTags = ["Cozinha", "Cerâmica", "Presente", "Vai ao micro-ondas"];

export default function ProductTags() {
  const [tags, setTags] = useState(initialTags);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <Chip
            key={tag}
            prependIcon={<TagIcon />}
            onClose={() => setTags((current) => current.filter((item) => item !== tag))}
            closeLabel={\`Remover a etiqueta \${tag}\`}
          >
            {tag}
          </Chip>
        ))}
        {tags.length === 0 && (
          <span className="text-meta text-muted-foreground">Nenhuma etiqueta no produto.</span>
        )}
      </div>
      <Button
        variant="text"
        size="sm"
        prependIcon={<RotateCcwIcon aria-hidden />}
        disabled={tags.length === initialTags.length ? "Nenhuma etiqueta foi removida." : undefined}
        onClick={() => setTags(initialTags)}
      >
        Restaurar etiquetas
      </Button>
    </div>
  );
}
`,u=`import { Chip } from "@geminexus/reactify";
import { useState } from "react";

const filters = [
  { id: "free-shipping", label: "Frete grátis" },
  { id: "pickup", label: "Retirada na loja" },
  { id: "in-stock", label: "Em estoque" },
  { id: "on-sale", label: "Em promoção" },
];

export default function ProductFilters() {
  const [active, setActive] = useState<string[]>(["in-stock"]);
  const toggle = (id: string) =>
    setActive((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label="Filtros de produtos"
    >
      {filters.map((filter) => (
        <Chip
          key={filter.id}
          variant="outlined"
          color="primary"
          selected={active.includes(filter.id)}
          onClick={() => toggle(filter.id)}
        >
          {filter.label}
        </Chip>
      ))}
    </div>
  );
}
`,d=`import { Chip } from "@geminexus/reactify";
import { ReceiptTextIcon, UsersIcon } from "lucide-react";

export default function ChipLinks() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip href="/clientes?segmento=atacado" prependIcon={<UsersIcon />}>
        Clientes do atacado
      </Chip>
      <Chip href="/faturas?situacao=vencida" color="danger" prependIcon={<ReceiptTextIcon />}>
        3 faturas vencidas
      </Chip>
      {/* Bloqueado, o link vira texto sem destino, com \`aria-disabled\`. */}
      <Chip href="/faturas?situacao=estornada" disabled prependIcon={<ReceiptTextIcon />}>
        Estornadas
      </Chip>
    </div>
  );
}
`,f=`import { Button, Chip, List, useFormat } from "@geminexus/reactify";
import { CircleCheckIcon, ClockIcon, FilterXIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

type Status = "paid" | "pending" | "shipping";

const statuses = {
  paid: { label: "Pago", color: "success", icon: <CircleCheckIcon /> },
  pending: { label: "Aguardando pagamento", color: "warning", icon: <ClockIcon /> },
  shipping: { label: "Em transporte", color: "progress", icon: <TruckIcon /> },
} as const;

const orders: { id: string; customer: string; total: number; status: Status }[] = [
  { id: "2026-0457", customer: "Mercado Central", total: 1_345.6, status: "paid" },
  { id: "2026-0458", customer: "Padaria Trigo Fino", total: 389.9, status: "pending" },
  { id: "2026-0459", customer: "Livraria do Bairro", total: 712.4, status: "shipping" },
  { id: "2026-0460", customer: "Empório Vida Plena", total: 2_104, status: "paid" },
  { id: "2026-0461", customer: "Casa Dois Irmãos", total: 158.3, status: "pending" },
];

export default function FilteredOrders() {
  const { formatNumber } = useFormat();
  const [active, setActive] = useState<Status[]>([]);
  const visible = active.length ? orders.filter((order) => active.includes(order.status)) : orders;
  const toggle = (status: Status) =>
    setActive((current) =>
      current.includes(status) ? current.filter((item) => item !== status) : [...current, status],
    );
  return (
    <div className="flex w-full flex-col gap-3">
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filtrar por situação"
      >
        {(Object.keys(statuses) as Status[]).map((status) => (
          <Chip
            key={status}
            variant="outlined"
            color={statuses[status].color}
            selected={active.includes(status)}
            onClick={() => toggle(status)}
          >
            {statuses[status].label}
          </Chip>
        ))}
        <Button
          variant="text"
          size="sm"
          prependIcon={<FilterXIcon aria-hidden />}
          disabled={active.length === 0 ? "Nenhum filtro aplicado." : undefined}
          onClick={() => setActive([])}
        >
          Limpar
        </Button>
      </div>
      <List
        label="Pedidos"
        divider="line"
        items={visible}
        render={(order) => ({
          id: order.id,
          title: \`Pedido \${order.id}\`,
          description: order.customer,
          details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
          status: (
            <Chip
              variant="stamp"
              density="compact"
              color={statuses[order.status].color}
              prependIcon={statuses[order.status].icon}
            >
              {statuses[order.status].label}
            </Chip>
          ),
        })}
      />
    </div>
  );
}
`,p=`import { Chip } from "@geminexus/reactify";
import { TagIcon } from "lucide-react";

export default function LongLabel() {
  return (
    // O quadro tracejado é a largura disponível.
    <div className="flex w-full max-w-72 flex-col items-start gap-2 border border-dashed border-border p-2">
      <Chip prependIcon={<TagIcon />}>Cozinha</Chip>
      <Chip prependIcon={<TagIcon />} onClose={() => {}}>
        Conciliação dos contratos de manutenção predial de março
      </Chip>
      <Chip variant="stamp" color="danger" density="compact">
        Cancelado: devolvido pelo cliente após a conferência
      </Chip>
    </div>
  );
}
`,m=`import { Chip } from "@geminexus/reactify";
import { useState } from "react";

const regions = ["Sul", "Sudeste", "Centro-Oeste", "Nordeste", "Norte"];

export default function Sizes() {
  const [region, setRegion] = useState("Sudeste");

  return (
    <div className="flex flex-col items-start gap-4">
      {/* \`lg\` tem a altura do Button \`lg\`: serve ao chip tocado no celular. */}
      <div className="flex flex-wrap gap-2">
        {regions.map((name) => (
          <Chip
            key={name}
            size="lg"
            variant="outlined"
            color="primary"
            selected={name === region}
            onClick={() => setRegion(name)}
          >
            {name}
          </Chip>
        ))}
      </div>
      {/* Etiqueta pequena: o carimbo compacto, em caixa alta. */}
      <Chip variant="stamp" color="neutral" density="compact">
        Ao vivo
      </Chip>
      {/* Grande no celular e do tamanho de hoje de \`md:\` em diante. */}
      <Chip size={{ base: "lg", md: "md" }} href="/pedidos/1042">
        Pedido 1042
      </Chip>
    </div>
  );
}
`,h=`import { Chip, type ChipVariant, type KitTone } from "@geminexus/reactify";

const variants: Exclude<ChipVariant, "plain">[] = ["tonal", "flat", "outlined", "text", "stamp"];
const tones: KitTone[] = ["neutral", "primary", "info", "progress", "success", "warning", "danger"];

export default function ChipVariants() {
  return (
    <div className="flex w-full flex-col gap-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-2">
          <code className="w-20 shrink-0 font-mono text-meta text-muted-foreground">{variant}</code>
          {tones.map((color) => (
            <Chip key={color} variant={variant} color={color}>
              {color}
            </Chip>
          ))}
        </div>
      ))}
    </div>
  );
}
`,g=s(),_=o({name:`Chip`,slug:`chip`,category:`contencao`,summary:`Rótulo curto num tom: atributo, etiqueta removível, filtro ligado ou o carimbo de estado de um pedido. O rótulo longo quebra, nunca corta.`,thumbnail:(0,g.jsxs)(`div`,{className:`flex w-80 flex-wrap items-center gap-2`,children:[(0,g.jsx)(t,{variant:`stamp`,color:`success`,density:`compact`,prependIcon:(0,g.jsx)(n,{}),children:`Pago`}),(0,g.jsx)(t,{variant:`outlined`,color:`primary`,selected:!0,onClick:()=>{},children:`Frete grátis`}),(0,g.jsx)(t,{prependIcon:(0,g.jsx)(r,{}),onClose:()=>{},children:`Cozinha`}),(0,g.jsx)(t,{variant:`tonal`,color:`progress`,prependIcon:(0,g.jsx)(i,{}),children:`Em transporte`})]}),thumbnailScale:.75,usage:{component:t,children:`Frete expresso`,controls:[{prop:`variant`,kind:`segment`,options:[`tonal`,`flat`,`outlined`,`text`,`stamp`],initial:`tonal`},{prop:`color`,kind:`color`,options:[`neutral`,`primary`,`success`,`warning`,`danger`],initial:`neutral`},{prop:`prependIcon`,kind:`switch`,initial:!0,on:{value:(0,g.jsx)(i,{"aria-hidden":!0}),code:`<TruckIcon aria-hidden />`}},{prop:`size`,kind:`segment`,options:[`md`,`lg`],initial:`md`},{prop:`loading`,kind:`switch`},{prop:`onClose`,kind:`switch`,label:`onClose (fechar)`,on:{value:()=>{},code:`() => removeFilter()`}}]},api:[`Chip`],anatomy:{parts:e,labels:{prependIcon:`Ícone do início`,appendIcon:`Ícone do fim`,label:`Rótulo`,close:`Botão de fechar`},render:e=>(0,g.jsx)(t,{variant:`outlined`,color:`primary`,prependIcon:(0,g.jsx)(i,{}),appendIcon:(0,g.jsx)(n,{}),onClose:()=>{},classNames:e,children:`Frete expresso`})},guide:{props:[{title:`Variante e cor`,text:'O padrão é `"tonal"`, e `stamp` é o carimbo de estado. A cor diz o papel: um tom do kit ou uma cor CSS livre, cujo contraste fica com quem a passa.',example:a(`chip-variantes`,{"variantes.tsx":h},`wide`)},{title:`Carimbo de estado`,text:'`variant="stamp"` com `density="compact"` é o estado de um pedido: tinta tonal, fio na cor e caixa alta. O ícone repete o estado sem depender da cor, e `loading` o faz girar.',example:a(`chip-carimbo`,{"carimbo.tsx":c})},{title:`Filtro`,text:"Com `onClick`, o chip vira botão; `selected` marca o filtro ligado com o ✓ e `aria-pressed`. Para um grupo de filtros com o estado pronto, use o `ChipGroup`.",example:a(`chip-filtro`,{"filtro.tsx":u})},{title:`Etiqueta removível`,text:"`onClose` mostra o botão de fechar, e quem usa tira o chip da lista. Dê a `closeLabel` o nome da etiqueta, para o leitor de tela saber qual sai.",example:a(`chip-etiquetas`,{"etiquetas.tsx":l})},{title:`Link e desabilitado`,text:"Com `href`, o chip é o link do app (o `linkRenderer` do `KitProvider`). `disabled` vale só no clicável: o botão fica bloqueado e o link vira texto sem destino.",example:a(`chip-link-e-desabilitado`,{"link-e-desabilitado.tsx":d})},{title:`Tamanho`,text:'`size="lg"` leva o chip à altura do `Button` `lg` (12 passos de espaçamento no celular, 51,2 px com a escala 1,0667 dele, acima dos 44 px de toque; 10 passos de `sm:` em diante, 40 px a partir de `md`), com o texto no meio: use no chip que se toca no celular. Aceita valor por breakpoint. A etiqueta pequena é o carimbo compacto.',example:a(`chip-tamanhos`,{"tamanhos.tsx":m})},{title:`Rótulo longo`,text:`Sem espaço, o rótulo quebra e a pílula vira cantos de cartão; o texto nunca é cortado, e os ícones ficam na primeira linha.`,example:a(`chip-texto-longo`,{"texto-longo.tsx":p})}],examples:[{title:`Pedidos filtrados por situação`,text:`Os chips de cima filtram a lista, e o carimbo de cada pedido mostra a situação no mesmo tom do filtro. Limpar diz por que está desabilitado quando não há filtro.`,example:a(`chip-pedidos-filtrados`,{"pedidos-filtrados.tsx":f},`wide`)}]},a11y:{keys:[{keys:[`Tab`],action:`Leva ao chip clicável ou ao botão de fechar.`},{keys:[`Enter`,`Espaço`],action:`Liga ou desliga o filtro; no fechar, remove o chip.`}],notes:[`O chip estático não é parada de Tab: só o fechar é interativo.`,'O filtro anuncia ligado ou desligado pelo `aria-pressed`; o fechar se chama "Remover" (ou a `closeLabel`).',`Os ícones são decorativos e ficam fora do nome acessível.`,"A raiz leva `ref` e as props nativas, e expõe `data-variant` e `data-color` (o estilo e o papel em vigor).",`No celular, a área de toque do fechar vai a 44px sem mudar o tamanho do chip.`]},related:[`ChipGroup`,`Button`],whenToUse:`Use para atributos, etiquetas, filtros aplicados e o estado de um registro.

- Para um grupo de filtros, use o **ChipGroup**.
- Para uma ação de verdade (enviar, salvar), use o **Button**.
- Para contagem, use texto tabular ou a **Metric**.`});export{_ as default};