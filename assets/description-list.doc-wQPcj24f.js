import{n as e,t}from"./description-list-BtkbJWPI.js";import{Dt as n}from"./i18n-ZHmQ7Wpb.js";import{r,t as i}from"./define-D4OSswxm.js";import{On as a}from"./base-ui-BfAuwm1M.js";var o=`import { Card, DescriptionList } from "@geminexus/reactify";
import { MailIcon, MapPinIcon, PhoneIcon, UserIcon } from "lucide-react";

export default function CustomerSheet() {
  return (
    <Card className="w-full" title="Cliente" subtitle="Desde março de 2024">
      {/* #region colunas */}
      <DescriptionList
        layout="stacked"
        columns={{ base: 1, sm: 2, lg: 3 }}
        items={[
          { label: "Nome", value: "Mariana Albuquerque", icon: <UserIcon aria-hidden /> },
          {
            label: "E-mail",
            value: "mariana.albuquerque@exemplo.com",
            icon: <MailIcon aria-hidden />,
          },
          { label: "Telefone", value: "(11) 98765-4321", icon: <PhoneIcon aria-hidden /> },
          {
            label: "Endereço de entrega",
            value:
              "Rua das Laranjeiras, 1.280, apto. 42, Jardim Botânico, São Paulo, SP, 01452-000",
            icon: <MapPinIcon aria-hidden />,
            fullWidth: true,
          },
        ]}
      />
      {/* #endregion */}
    </Card>
  );
}
`,s=`import { Card, DescriptionList, KitDefaults, useFormat } from "@geminexus/reactify";

export default function Customization() {
  const { formatNumber } = useFormat();
  return (
    <Card className="w-full max-w-xl" title="Resumo do pedido">
      {/* #region customizacao */}
      <KitDefaults
        value={{
          DescriptionList: { density: "compact", classNames: { value: "text-right tabular-nums" } },
        }}
      >
        <DescriptionList
          items={[
            { label: "Produtos (3)", value: formatNumber("currency", 164.9) },
            { label: "Frete", value: formatNumber("currency", 17.5) },
            {
              id: "total",
              label: "Total",
              value: formatNumber("currency", 182.4),
              className: "border-t border-border",
            },
          ]}
          slots={{
            value: ({ item }, renderDefault) =>
              item.id === "total" ? <strong>{renderDefault()}</strong> : renderDefault(),
          }}
        />
      </KitDefaults>
      {/* #endregion */}
    </Card>
  );
}
`,c=`import { Button, Card, DescriptionList } from "@geminexus/reactify";
import { useState } from "react";

const invoice = [
  { label: "Fatura", value: "FAT-2026-0193" },
  { label: "Vencimento", value: "20/12/2026" },
  { label: "Forma de pagamento", value: "Boleto" },
];

export default function States() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
      <Card
        title="Fatura"
        headerActions={
          <Button
            variant="text"
            size="sm"
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1500);
            }}
          >
            Atualizar
          </Button>
        }
      >
        {/* #region carregando */}
        <DescriptionList items={invoice} loading={loading} />
        {/* #endregion */}
      </Card>
      <Card title="Dados fiscais">
        {/* #region vazio */}
        <DescriptionList
          items={[]}
          empty={<p className="text-meta text-muted-foreground">Nenhum dado fiscal cadastrado.</p>}
        />
        {/* #endregion */}
      </Card>
    </div>
  );
}
`,l=`import { Card, DescriptionList, Stack } from "@geminexus/reactify";

const delivery = [
  { label: "Transportadora", value: "Rápido Sul Logística" },
  { label: "Código de rastreio", value: "BR482193057SP" },
  { label: "Saída do estoque", value: "Centro de distribuição de Campinas" },
  { label: "Volumes", value: "3 caixas, 12,4 kg" },
];

export default function LayoutByWidth() {
  return (
    <Stack gap="md" className="w-full">
      {/* O mesmo layout nos dois cartões: o estreito empilha, o largo põe lado a lado. */}
      <Card className="w-full max-w-xs" title="Entrega" subtitle="Cartão estreito">
        <DescriptionList layout={{ base: "stacked", sm: "inline" }} items={delivery} />
      </Card>
      <Card className="w-full" title="Entrega" subtitle="Cartão largo">
        {/* #region layout */}
        <DescriptionList layout={{ base: "stacked", sm: "inline" }} items={delivery} />
        {/* #endregion */}
      </Card>
    </Stack>
  );
}
`,u=`import { Card, Chip, DescriptionList, useFormat } from "@geminexus/reactify";

export default function OrderDetails() {
  const { formatNumber, formatDate } = useFormat();
  return (
    <Card className="w-full max-w-xl" title="Pedido #4821" subtitle="Feito pelo site">
      {/* #region pedido */}
      <DescriptionList
        items={[
          { label: "Cliente", value: "Ana Souza" },
          {
            label: "Situação",
            value: (
              <Chip variant="tonal" color="success">
                Pago
              </Chip>
            ),
          },
          { label: "Entrega prevista", value: formatDate(new Date(2026, 11, 14), "date") },
          { label: "Cupom", value: undefined },
          { label: "Total", value: formatNumber("currency", 182.4) },
        ]}
      />
      {/* #endregion */}
    </Card>
  );
}
`,d=a(),f=[{label:`Cliente`,value:`Ana Souza`},{label:`Entrega prevista`,value:`14/12/2026`,icon:(0,d.jsx)(n,{"aria-hidden":!0})},{label:`Cupom`,value:void 0},{label:`Total`,value:`R$ 182,40`}];function p(e){return(0,d.jsx)(t,{...e,className:`max-w-xl`,items:f})}var m=i({name:`DescriptionList`,slug:`description-list`,category:`dados`,summary:`Pares de rótulo e valor em texto, como os dados de um pedido ou de um cliente, em linha ou empilhados pela largura da própria lista.`,thumbnail:(0,d.jsx)(t,{className:`w-72 rounded-lg border border-border bg-card p-4`,items:f}),thumbnailScale:.85,usage:{component:p,codeProps:{items:`[{ label: "Cliente", value: "Ana Souza" }, { label: "Total", value: "R$ 182,40" }]`},controls:[{prop:`layout`,kind:`segment`,options:[`inline`,`stacked`],initial:`inline`},{prop:`columns`,kind:`switch`,on:{value:2,code:`2`}},{prop:`loading`,kind:`switch`}]},api:[`DescriptionList`],anatomy:{parts:e,labels:{list:`Lista (a grade)`,item:`Par`,label:`Rótulo`,value:`Valor`,icon:`Ícone do rótulo`},render:e=>(0,d.jsx)(t,{items:f,classNames:e})},guide:{props:[{title:`Colunas e par na linha inteira`,text:"`columns` põe os pares em até 4 colunas, por breakpoint da largura da própria lista. `stacked` põe o rótulo acima do valor, que cabe melhor em colunas. O item com `fullWidth` ocupa a linha inteira (endereço, observação), e o `icon` vai antes do rótulo.",example:r(`description-list-colunas`,{"colunas.tsx":o},`wide`)},{title:`Layout pela largura`,text:'O `layout` aceita valor por breakpoint, medido na largura da própria lista e não na da tela: com `{ base: "stacked", sm: "inline" }`, a lista empilha num cartão estreito e põe lado a lado num largo, na mesma tela. O layout em vigor sai em `data-layout`.',example:r(`description-list-layout-por-largura`,{"layout-por-largura.tsx":l},`wide`)},{title:`Carregando e vazio`,text:"`loading` troca os valores por esqueleto e mantém os rótulos; sem `items`, desenha três pares de esqueleto. Sem pares, a lista mostra o `empty`. Clique em Atualizar.",example:r(`description-list-estados`,{"estados.tsx":c},`wide`)},{title:`Customização`,text:"Um par só, pelo `className` do item; todos, pelas `classNames` e pela `density`, na instância ou no `KitDefaults` (chave `DescriptionList`). Os slots `label` e `value` recebem o `item` e o `index` e embrulham o padrão com `renderDefault`: aqui, o total em negrito.",example:r(`description-list-customizacao`,{"customizacao.tsx":s},`wide`)}],examples:[{title:`Dados de um pedido`,text:"Cada item é um par `{ label, value }`, e os dois aceitam um nó: um `Chip` de situação, um link, um valor formatado pelo `useFormat`. Valor vazio (`undefined`, `null` ou texto vazio) aparece como — e é lido como sem valor; o 0 é valor.",example:r(`description-list-pedido`,{"pedido.tsx":u},`wide`)}]},a11y:{notes:["A lista é uma lista de definição (`dl`): cada rótulo é o termo (`dt`) e cada valor, a definição (`dd`).",`Valor vazio aparece como — e é lido como sem valor.`,"O carregando anuncia Carregando uma vez e marca a lista como ocupada (`aria-busy`); os rótulos seguem legíveis.","Par sem `label` gera aviso em dev: o valor ficaria sem nome no leitor de tela."]},related:[`Metric`,`Card`],whenToUse:`Use para os dados de um registro em texto: os dados de um pedido, de um cliente, de uma fatura.

- Para um número em destaque, com variação, use a **Metric**.
- Para vários registros com as mesmas colunas, use a **DataTable** ou a **List**.`});export{m as default};