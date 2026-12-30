import{t as e}from"./button-CXMxEZHT.js";import{n as t,t as n}from"./divider-CIo0pZdF.js";import{r,t as i}from"./define-C6gg7Qwt.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o=`import { Button, Divider } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, PrinterIcon, Trash2Icon } from "lucide-react";

export default function ActionGroups() {
  return (
    <div
      role="toolbar"
      aria-label="Ações do pedido"
      className="flex items-center gap-1 rounded-lg border border-border bg-card p-1.5"
    >
      <Button variant="text" size="icon" aria-label="Imprimir etiqueta">
        <PrinterIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Baixar nota fiscal">
        <DownloadIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Duplicar pedido">
        <CopyIcon aria-hidden />
      </Button>
      {/* O fio separa o grupo que destrói; \`my-1.5\` o deixa mais curto que a barra. */}
      <Divider orientation="vertical" spacing="sm" className="my-1.5" />
      <Button variant="text" color="destructive" size="icon" aria-label="Excluir pedido">
        <Trash2Icon aria-hidden />
      </Button>
    </div>
  );
}
`,s=`import { Divider } from "@geminexus/reactify";

export default function DecorativeDivider() {
  return (
    <figure className="flex w-full max-w-sm flex-col items-center gap-4 text-center">
      <blockquote className="text-body">
        “Chegou antes do prazo e muito bem embalado. Já fiz o segundo pedido.”
      </blockquote>
      {/* Só enfeite entre a citação e quem a disse: fora do leitor de tela. */}
      <Divider decorative className="w-12" />
      <figcaption className="text-meta text-muted-foreground">
        Ana Souza, cliente desde 2024
      </figcaption>
    </figure>
  );
}
`,c=`import { Divider } from "@geminexus/reactify";

export default function VerticalDivider() {
  return (
    <div className="flex flex-wrap items-center text-ui">
      <span>
        <span className="font-medium tabular-nums">128</span> pedidos
      </span>
      {/* Em pé, o fio estica até a altura da linha; \`spacing\` vira espaço dos lados. */}
      <Divider orientation="vertical" spacing="md" />
      <span>
        <span className="font-medium tabular-nums">12</span> em separação
      </span>
      <Divider orientation="vertical" spacing="md" />
      <span>
        <span className="font-medium tabular-nums">3</span> atrasados
      </span>
    </div>
  );
}
`,l=`import { Button, Card, Divider, Stack, TextField } from "@geminexus/reactify";
import { Building2Icon } from "lucide-react";

export default function SignInOptions() {
  return (
    <Card
      title="Entrar na loja"
      subtitle="Use a conta da empresa ou o seu e-mail."
      className="w-full max-w-sm"
    >
      <Stack gap="md">
        <Button block prependIcon={<Building2Icon aria-hidden />}>
          Entrar com a conta da empresa
        </Button>
        {/* O "ou" separa os dois caminhos sem dar mais peso a nenhum. */}
        <Divider label="ou" />
        <TextField label="E-mail" inputType="email" placeholder="voce@empresa.com.br" />
        <Button variant="flat" color="primary" block>
          Receber o link de acesso
        </Button>
      </Stack>
    </Card>
  );
}
`,u=`import { Card, Divider } from "@geminexus/reactify";

const days = [
  {
    label: "Hoje",
    events: [
      { id: "e1", time: "14:20", text: "Pedido #4827 saiu para entrega" },
      { id: "e2", time: "09:05", text: "Fatura F-2310 paga por Empório Vida Plena" },
    ],
  },
  {
    label: "Ontem",
    events: [
      { id: "e3", time: "17:42", text: "Estoque de canecas reposto: 240 unidades" },
      { id: "e4", time: "11:30", text: "Pedido #4821 separado no Depósito Sul" },
      { id: "e5", time: "08:15", text: "Cliente Livraria do Bairro cadastrado" },
    ],
  },
];

export default function FeedByDay() {
  return (
    <Card title="Atividade da loja" className="w-full max-w-md">
      <div className="flex flex-col gap-3">
        {days.map((day) => (
          <section key={day.label} className="flex flex-col gap-3">
            {/* A data abre o grupo, no começo do fio. */}
            <Divider label={day.label} labelPosition="start" />
            <ul className="flex flex-col gap-2.5">
              {day.events.map((event) => (
                <li key={event.id} className="flex items-baseline gap-3 text-ui">
                  <span className="w-10 shrink-0 text-meta text-muted-foreground tabular-nums">
                    {event.time}
                  </span>
                  <span className="min-w-0 font-normal break-words">{event.text}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Card>
  );
}
`,d=`import { Card, Divider, useFormat } from "@geminexus/reactify";

const items = [
  { id: "i1", name: "Luminária de mesa", quantity: 1, price: 189.9 },
  { id: "i2", name: "Lâmpada de 9 W", quantity: 2, price: 14.5 },
  { id: "i3", name: "Cabo de 2 m", quantity: 1, price: 32 },
];
const shipping = 18.6;

export default function OrderSummary() {
  const { formatNumber } = useFormat();
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  return (
    <Card title="Resumo do pedido" className="w-full max-w-sm">
      <div className="flex flex-col gap-3 text-ui">
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-baseline justify-between gap-4">
              <span className="min-w-0 break-words">
                <span className="text-muted-foreground tabular-nums">{item.quantity}×</span>{" "}
                {item.name}
              </span>
              <span className="shrink-0 tabular-nums">
                {formatNumber("currency", item.quantity * item.price)}
              </span>
            </li>
          ))}
        </ul>
        <Divider />
        <div className="flex items-baseline justify-between gap-4 text-muted-foreground">
          <span>Frete</span>
          <span className="tabular-nums">{formatNumber("currency", shipping)}</span>
        </div>
        {/* O tracejado lembra o recibo e separa o total do resto. */}
        <Divider line="dashed" />
        <div className="flex items-baseline justify-between gap-4 font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{formatNumber("currency", subtotal + shipping)}</span>
        </div>
      </div>
    </Card>
  );
}
`,f=`import { Chip, Divider } from "@geminexus/reactify";

export default function LabelPositions() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Divider label="Começo" labelPosition="start" />
      <Divider label="Centro" />
      <Divider label="Fim" labelPosition="end" />
      {/* O rótulo aceita qualquer nó: aqui, um selo. */}
      <Divider
        label={
          <Chip variant="tonal" color="primary" density="compact">
            3 pedidos novos
          </Chip>
        }
      />
    </div>
  );
}
`,p=`import { Divider } from "@geminexus/reactify";

export default function LineAndSpacing() {
  return (
    <div className="w-full max-w-md text-ui">
      <p>Pedido #4827 pago na terça-feira, pelo cartão de crédito.</p>
      {/* Sem \`gap\` no contêiner, o \`spacing\` dá o espaço dos dois lados. */}
      <Divider spacing="md" />
      <p>Separado no Depósito Sul e coletado pela transportadora Rota Sul.</p>
      <Divider line="dashed" spacing="md" />
      <p className="text-muted-foreground">Entrega prevista para sexta-feira.</p>
    </div>
  );
}
`,m=a();function h(e){return(0,m.jsxs)(`div`,{className:`w-full max-w-sm text-ui`,children:[(0,m.jsx)(`p`,{children:`Pedido #4827 pago na terça-feira.`}),(0,m.jsx)(n,{...e}),(0,m.jsx)(`p`,{className:`text-muted-foreground`,children:`Entrega prevista para sexta-feira.`})]})}var g=i({name:`Divider`,slug:`divider`,category:`dados`,summary:`Fio que separa blocos de conteúdo, deitado ou em pé, com um rótulo opcional no meio: o “ou” entre dois caminhos, a data de um grupo.`,thumbnail:(0,m.jsxs)(`div`,{className:`flex w-64 flex-col gap-3`,children:[(0,m.jsx)(e,{block:!0,children:`Entrar com a conta da empresa`}),(0,m.jsx)(n,{label:`ou`}),(0,m.jsx)(e,{variant:`flat`,color:`primary`,block:!0,children:`Entrar com e-mail`})]}),thumbnailScale:.8,usage:{component:h,controls:[{prop:`label`,kind:`switch`,initial:!0,on:{value:`Entrega`,code:`"Entrega"`}},{prop:`labelPosition`,kind:`segment`,options:[`start`,`center`,`end`]},{prop:`line`,kind:`segment`,options:[`solid`,`dashed`]},{prop:`spacing`,kind:`segment`,options:[`none`,`sm`,`md`,`lg`],initial:`md`}]},api:[`Divider`],anatomy:{parts:t,labels:{root:`Raiz`,line:`Fio (cada trecho)`,label:`Rótulo`},render:e=>(0,m.jsx)(n,{label:`Hoje`,classNames:e,className:`w-72`})},guide:{props:[{title:`Rótulo e posição`,text:'`label` põe um texto, ou qualquer nó, no meio do fio. `labelPosition` é `"start"`, `"center"`, `"end"` (padrão `"center"`): no começo, o fio segue só depois do rótulo; no fim, só antes.',example:r(`divider-rotulo`,{"rotulo.tsx":f})},{title:`Traço e espaço`,text:'`line` é `"solid"`, `"dashed"`. `spacing` (`"none"`, `"sm"`, `"md"`, `"lg"`, padrão `"none"`) dá o espaço antes e depois do fio; num contêiner com `gap` (uma `Stack`, um `flex`), deixe o padrão, que o `gap` já separa.',example:r(`divider-traco-e-espaco`,{"traco-e-espaco.tsx":p})},{title:`Em pé`,text:'`orientation="vertical"` separa itens de uma mesma linha. O fio estica até a altura da linha (o pai é um `flex`), e o `spacing` passa a valer dos lados. Em pé não há rótulo: o `label` vale só no fio deitado.',example:r(`divider-em-pe`,{"em-pe.tsx":c})},{title:`Só enfeite`,text:"Por padrão, o fio é um separador de verdade. Quando ele só enfeita, `decorative` o tira da árvore de acessibilidade.",example:r(`divider-decorativo`,{"decorativo.tsx":s})}],examples:[{title:`“Ou” entre duas formas de entrar`,text:"Dois caminhos com o mesmo peso, e o “ou” no meio. Dentro da `Stack`, o fio não leva `spacing`.",example:r(`divider-entrar`,{"entrar.tsx":l})},{title:`Datas num feed`,text:'Cada dia abre com o rótulo no começo do fio (`labelPosition="start"`), e o olho acha o grupo sem ler as horas.',example:r(`divider-feed-por-dia`,{"feed-por-dia.tsx":u})},{title:`Grupos numa barra de ações`,text:`O fio em pé separa as ações comuns da que destrói. Uma classe de margem vertical na raiz o deixa mais curto que a barra.`,example:r(`divider-barra-de-acoes`,{"barra-de-acoes.tsx":o})},{title:`Resumo de pedido`,text:`O fio contínuo fecha a lista de itens; o tracejado, como no recibo, destaca o total.`,example:r(`divider-resumo-do-pedido`,{"resumo-do-pedido.tsx":d})}]},a11y:{notes:["O fio tem o papel `separator`, com `aria-orientation` igual a `orientation`: o leitor de tela anuncia a divisão.","Com `decorative`, o papel é `none` e o fio some da árvore de acessibilidade. Use quando a separação já está dita de outro jeito (um título, uma lista) ou é só enfeite.",`Não dá foco nem responde ao teclado: é um separador parado, não a alça de um painel que redimensiona.`,`Rótulo que é título de um grupo (a data de um feed) pede também uma estrutura que o leitor de tela percorra: uma seção ou uma lista por grupo.`]},agent:{usage:`<Divider label="ou" />`},related:[`Stack`,`Card`,`List`],whenToUse:`Use para separar blocos que o espaço em branco sozinho não separa: dois caminhos (“ou”), grupos por data, o total de um resumo, grupos de ações numa barra.

- Antes do fio, tente o espaço: \`gap\` maior na **Stack** costuma bastar.
- Entre os itens de uma lista, use o \`divider\` da **List**.
- Para seções com título, use o **Card** ou um título; o fio com rótulo não é um título.`});export{g as default};