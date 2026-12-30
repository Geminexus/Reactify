import{n as e,r as t,t as n}from"./accordion-YjMfGluY.js";import{t as r}from"./chip-CztsuKVE.js";import{t as i}from"./truck-jzjsi2RI.js";import{r as a,t as o}from"./define-C6gg7Qwt.js";import{Nn as s}from"./base-ui-DhyQ_J3G.js";var c=`import { Accordion, Chip } from "@geminexus/reactify";
import { CreditCardIcon, PackageIcon, TruckIcon } from "lucide-react";

export default function RichHeader() {
  return (
    <div className="w-full max-w-xl">
      <Accordion
        variant="outlined"
        defaultValue="entrega"
        items={[
          {
            id: "itens",
            title: "Itens do pedido",
            description: "3 produtos, 1 volume",
            prependIcon: <PackageIcon aria-hidden />,
            // O selo fica dentro do botão do cabeçalho: nada clicável aqui.
            append: (
              <Chip variant="tonal" color="success" density="compact">
                Separado
              </Chip>
            ),
            content: "Luminária de mesa, cabo de 2 m e lâmpada de 9 W, embalados juntos.",
          },
          {
            id: "entrega",
            title: "Entrega",
            description: "Transportadora Rota Sul, previsão para sexta-feira",
            prependIcon: <TruckIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="progress" density="compact">
                Em transporte
              </Chip>
            ),
            content:
              "Saiu do centro de distribuição de Curitiba na terça-feira. O código de rastreio foi enviado por e-mail.",
          },
          {
            id: "pagamento",
            title: "Pagamento",
            description: "Cartão de crédito, em 3 parcelas sem juros",
            prependIcon: <CreditCardIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="warning" density="compact">
                Em análise
              </Chip>
            ),
            content:
              "A operadora costuma confirmar em até 1 hora. Você recebe um aviso quando aprovar.",
          },
        ]}
      />
    </div>
  );
}
`,l=`import { Accordion, AccordionItem, Alert, Button, Chip } from "@geminexus/reactify";
import { useState } from "react";

const steps = [
  {
    id: "endereco",
    title: "Endereço de entrega",
    summary: "Rua das Acácias, 120, Curitiba",
    text: "Quem recebe precisa apresentar um documento com foto.",
    action: "Usar este endereço",
  },
  {
    id: "frete",
    title: "Frete",
    summary: "Entrega padrão, até 5 dias úteis",
    text: "A entrega expressa chega em 2 dias úteis, por um valor a mais.",
    action: "Manter entrega padrão",
  },
  {
    id: "pagamento",
    title: "Pagamento",
    summary: "Pix, com 5% de desconto",
    text: "O código Pix vale por 30 minutos depois de fechar o pedido.",
    action: "Pagar com Pix",
  },
];

export default function CheckoutSteps() {
  const [open, setOpen] = useState<string | null>("endereco");
  const [done, setDone] = useState<string[]>([]);
  const finished = done.length === steps.length;

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Accordion variant="outlined" value={open} onValueChange={setOpen}>
        {steps.map((step, index) => (
          <AccordionItem
            key={step.id}
            id={step.id}
            title={\`\${index + 1}. \${step.title}\`}
            description={step.summary}
            append={
              done.includes(step.id) ? (
                <Chip variant="tonal" color="success" density="compact">
                  Concluído
                </Chip>
              ) : undefined
            }
          >
            {({ close }) => (
              <div className="flex flex-col items-start gap-3">
                <p>{step.text}</p>
                <Button
                  variant="flat"
                  color="primary"
                  size="sm"
                  onClick={() => {
                    setDone((current) => [...new Set([...current, step.id])]);
                    // Concluir abre a próxima etapa; a última só fecha.
                    const next = steps[index + 1];
                    if (next) setOpen(next.id);
                    else close();
                  }}
                >
                  {step.action}
                </Button>
              </div>
            )}
          </AccordionItem>
        ))}
      </Accordion>
      {finished && (
        <Alert tone="success" title="Tudo certo">
          As três etapas estão concluídas. Abra uma delas para rever.
        </Alert>
      )}
    </div>
  );
}
`,u=`import { Accordion, Button, Chip } from "@geminexus/reactify";
import { BellIcon, CreditCardIcon, ReceiptTextIcon, TruckIcon } from "lucide-react";

export default function StoreSettings() {
  return (
    <div className="w-full max-w-2xl">
      <Accordion
        multiple
        separated
        variant="outlined"
        defaultValue={["fiscal"]}
        items={[
          {
            id: "pagamentos",
            title: "Pagamentos",
            description: "Pix, boleto e cartão em até 6 parcelas",
            prependIcon: <CreditCardIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="success" density="compact">
                Ativo
              </Chip>
            ),
            content: (
              <p>
                Os repasses caem na conta da loja em 2 dias úteis. O parcelamento sem juros vale
                para compras acima de R$ 120.
              </p>
            ),
          },
          {
            id: "fiscal",
            title: "Nota fiscal",
            description: "Certificado digital vence em 12 dias",
            prependIcon: <ReceiptTextIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="warning" density="compact">
                Atenção
              </Chip>
            ),
            content: (
              <div className="flex flex-col items-start gap-3">
                <p>
                  Sem um certificado válido, a loja não emite nota e os pedidos ficam parados no
                  faturamento.
                </p>
                <Button size="sm" variant="flat" color="primary">
                  Renovar certificado
                </Button>
              </div>
            ),
          },
          {
            id: "entregas",
            title: "Entregas",
            description: "2 transportadoras, retirada na loja desligada",
            prependIcon: <TruckIcon aria-hidden />,
            append: (
              <Chip variant="tonal" color="success" density="compact">
                Ativo
              </Chip>
            ),
            content: (
              <p>
                Rota Sul atende o Sul e o Sudeste; Expresso Norte, as demais regiões. O prazo
                mostrado no carrinho soma 1 dia de separação.
              </p>
            ),
          },
          {
            id: "avisos",
            title: "Avisos ao cliente",
            description: "Disponível no plano Loja Completa",
            prependIcon: <BellIcon aria-hidden />,
            disabled: true,
            content: "E-mail e mensagem a cada mudança de status do pedido.",
          },
        ]}
      />
    </div>
  );
}
`,d=`import { Accordion, Button } from "@geminexus/reactify";
import { useState } from "react";

const sections = [
  { id: "resumo", title: "Resumo", content: "Pedido #4821, 14 itens, entrega em Curitiba." },
  { id: "historico", title: "Histórico", content: "Criado na segunda-feira, pago na terça-feira." },
  { id: "observacoes", title: "Observações", content: "Entregar na portaria, das 9h às 18h." },
];

export default function ControlledAccordion() {
  // \`null\`: tudo fechado.
  const [open, setOpen] = useState<string | null>("resumo");
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setOpen("observacoes")}>
          Abrir observações
        </Button>
        <Button size="sm" variant="text" onClick={() => setOpen(null)}>
          Fechar tudo
        </Button>
      </div>
      <Accordion items={sections} variant="outlined" value={open} onValueChange={setOpen} />
    </div>
  );
}
`,f=`import { Accordion, Button } from "@geminexus/reactify";
import { MessageCircleIcon } from "lucide-react";

import { questions } from "./perguntas";

export default function StoreFaq() {
  return (
    <section className="flex w-full max-w-2xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-heading text-foreground">Perguntas frequentes</h2>
        <p className="text-ui text-muted-foreground">
          Entrega, trocas e pagamento. Não achou a resposta? Fale com a gente.
        </p>
      </header>
      {/* Os títulos da página são \`h2\`: as perguntas ficam um nível abaixo, em \`h3\` (o padrão). */}
      <Accordion
        defaultValue="prazo"
        items={questions.map((question) => ({
          id: question.id,
          title: question.title,
          content: question.answer,
        }))}
      />
      <div>
        <Button prependIcon={<MessageCircleIcon aria-hidden />}>Falar com o atendimento</Button>
      </div>
    </section>
  );
}
`,p=`import { Accordion, AccordionItem, Button } from "@geminexus/reactify";
import { MapPinIcon, TruckIcon } from "lucide-react";

export default function ItemsAsChildren() {
  return (
    <div className="w-full max-w-xl">
      <Accordion variant="outlined" defaultValue="endereco">
        <AccordionItem
          id="endereco"
          title="Endereço de entrega"
          description="Rua das Acácias, 120, Curitiba"
          prependIcon={<MapPinIcon aria-hidden />}
        >
          {({ close }) => (
            <div className="flex flex-col items-start gap-3">
              <p>Quem recebe precisa apresentar um documento com foto.</p>
              <Button variant="flat" color="primary" size="sm" onClick={close}>
                Confirmar endereço
              </Button>
            </div>
          )}
        </AccordionItem>
        <AccordionItem
          id="frete"
          title="Frete"
          description="Entrega padrão, até 5 dias úteis"
          prependIcon={<TruckIcon aria-hidden />}
        >
          A entrega expressa chega em 2 dias úteis, por um valor a mais.
        </AccordionItem>
      </Accordion>
    </div>
  );
}
`,m=`import { Accordion } from "@geminexus/reactify";

export default function MultipleOpen() {
  return (
    <div className="w-full max-w-xl">
      {/* Com \`multiple\`, \`defaultValue\` e \`value\` são listas de \`id\`. */}
      <Accordion
        multiple
        variant="outlined"
        defaultValue={["dimensoes", "garantia"]}
        items={[
          {
            id: "dimensoes",
            title: "Dimensões e peso",
            content: "42 × 18 × 18 cm, 1,3 kg. A embalagem tem 48 × 24 × 24 cm.",
          },
          {
            id: "materiais",
            title: "Materiais",
            content: "Base de alumínio escovado, cúpula de linho e cabo de tecido com 2 m.",
          },
          {
            id: "garantia",
            title: "Garantia",
            content: "12 meses contra defeito de fabricação, com troca na loja ou pelo correio.",
          },
        ]}
      />
    </div>
  );
}
`,h=`export interface Question {
  id: string;
  title: string;
  answer: string;
}

export const questions: Question[] = [
  {
    id: "prazo",
    title: "Qual o prazo de entrega?",
    answer:
      "Pedidos pagos até as 14h saem no mesmo dia. Capitais recebem em até 3 dias úteis; as demais cidades, em até 7. O prazo exato aparece no carrinho, antes do pagamento.",
  },
  {
    id: "frete",
    title: "Quando o frete é grátis?",
    answer:
      "Em compras acima de R$ 199 para as regiões Sul e Sudeste. Nas demais, o desconto no frete aparece no carrinho.",
  },
  {
    id: "troca",
    title: "Como peço uma troca ou devolução?",
    answer:
      "Abra o pedido em Meus pedidos e escolha Trocar item, em até 30 dias depois da entrega. A primeira troca tem frete grátis, e o reembolso sai em até 5 dias úteis depois que o produto chega ao nosso estoque.",
  },
  {
    id: "pagamento",
    title: "Quais formas de pagamento a loja aceita?",
    answer: "Pix, boleto e cartão de crédito em até 6 parcelas sem juros.",
  },
  {
    id: "nota",
    title: "Onde encontro a nota fiscal?",
    answer:
      "A nota vai para o seu e-mail quando o pedido é faturado e fica disponível na página do pedido.",
  },
];
`,g=`import { Accordion, type AccordionItemConfig } from "@geminexus/reactify";

const categories: AccordionItemConfig[] = [
  {
    id: "iluminacao",
    title: "Iluminação",
    content: "Luminárias, lâmpadas, fitas de LED e pendentes.",
  },
  { id: "cozinha", title: "Cozinha", content: "Panelas, utensílios, potes e organizadores." },
  { id: "escritorio", title: "Escritório", content: "Cadeiras, mesas, suportes e papelaria." },
];

export default function ChevronAndDensity() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-8">
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">Seta no começo</p>
        <Accordion items={categories} chevron="start" defaultValue="cozinha" />
      </section>
      <section className="flex min-w-0 flex-col gap-3">
        <p className="text-meta font-semibold text-muted-foreground">Seta no começo, compacto</p>
        <Accordion items={categories} chevron="start" density="compact" defaultValue="cozinha" />
      </section>
    </div>
  );
}
`,_=`import { Accordion, type AccordionItemConfig } from "@geminexus/reactify";

const items: AccordionItemConfig[] = [
  {
    id: "prazo",
    title: "Qual o prazo de entrega?",
    content: "Capitais recebem em até 3 dias úteis; as demais cidades, em até 7.",
  },
  {
    id: "troca",
    title: "Como peço uma troca?",
    content: "Pela página do pedido, em até 30 dias depois da entrega.",
  },
  {
    id: "nota",
    title: "Onde encontro a nota fiscal?",
    content: "No e-mail de faturamento e na página do pedido.",
  },
];

const variants = ["plain", "outlined", "tonal"] as const;

export default function AccordionVariants() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-x-8 gap-y-10">
      {variants.map((variant) => (
        <section key={variant} className="flex min-w-0 flex-col gap-3">
          <p className="text-meta font-semibold text-muted-foreground">{variant}</p>
          <Accordion items={items} variant={variant} defaultValue="troca" />
        </section>
      ))}
      {variants.map((variant) => (
        <section key={variant} className="flex min-w-0 flex-col gap-3">
          <p className="text-meta font-semibold text-muted-foreground">{variant}, separated</p>
          <Accordion items={items} variant={variant} separated defaultValue="troca" />
        </section>
      ))}
    </div>
  );
}
`,v=s(),y=[{id:`prazo`,title:`Qual o prazo de entrega?`,content:`Capitais recebem em até 3 dias úteis; as demais cidades, em até 7.`},{id:`troca`,title:`Como peço uma troca?`,content:`Pela página do pedido, em até 30 dias depois da entrega.`},{id:`nota`,title:`Onde encontro a nota fiscal?`,content:`No e-mail de faturamento e na página do pedido.`}];function b({multiple:e,...t}){return(0,v.jsx)(`div`,{className:`w-full max-w-md`,children:e?(0,v.jsx)(n,{...t,multiple:!0,items:y}):(0,v.jsx)(n,{...t,items:y})})}var x=o({name:`Accordion`,slug:`accordion`,category:`contencao`,summary:`Seções que abrem e fecham no lugar, uma embaixo da outra: perguntas frequentes, grupos de configuração, detalhes de uma etapa.`,thumbnail:(0,v.jsx)(`div`,{className:`w-80`,children:(0,v.jsx)(n,{variant:`outlined`,defaultValue:`prazo`,items:y})}),thumbnailScale:.7,usage:{component:b,codeProps:{items:`perguntas`},controls:[{prop:`variant`,kind:`segment`,options:[`plain`,`outlined`,`tonal`]},{prop:`separated`,kind:`switch`},{prop:`multiple`,kind:`switch`},{prop:`chevron`,kind:`segment`,options:[`end`,`start`],initial:`end`}]},api:[`Accordion`,`AccordionItem`],anatomy:{parts:t,labels:{root:`Raiz`,item:`Item`,header:`Título (h2 a h6)`,trigger:`Botão do cabeçalho`,icon:`Ícone`,text:`Coluna de texto`,title:`Título`,description:`Descrição`,append:`Conteúdo depois do título`,chevron:`Seta`,panel:`Painel que abre`,content:`Conteúdo`},render:t=>(0,v.jsx)(`div`,{className:`w-96 max-w-full`,children:(0,v.jsx)(n,{variant:`outlined`,defaultValue:`entrega`,classNames:t,children:(0,v.jsx)(e,{id:`entrega`,title:`Entrega`,description:`Previsão para sexta-feira`,prependIcon:(0,v.jsx)(i,{"aria-hidden":!0}),append:(0,v.jsx)(r,{variant:`tonal`,color:`progress`,density:`compact`,children:`Em transporte`}),children:`Saiu do centro de distribuição na terça-feira.`})})})},members:[{name:`AccordionItem`,text:"O item escrito como filho, no lugar de `items`: `id`, `title` e o conteúdo em `children`, com as mesmas `description`, `prependIcon`, `append` e `disabled`. Em função, o conteúdo recebe `{ open, close, toggle }` e age no próprio item. Só funciona dentro de um `Accordion`.",example:a(`accordion-item`,{"item.tsx":p})}],guide:{props:[{title:`Estilo e itens separados`,text:'`variant` é `"plain"`, `"outlined"`, `"tonal"` (padrão `"plain"`): só os fios entre os itens, uma moldura ou um fundo suave. Com `separated`, cada item vira um bloco próprio, com espaço entre eles.',example:a(`accordion-variantes`,{"variantes.tsx":_},`wide`)},{title:`Vários abertos`,text:"Por padrão, abrir um item fecha o outro. Com `multiple`, ficam vários abertos, e `value`, `defaultValue` e `onValueChange` passam a trabalhar com a lista de `id`.",example:a(`accordion-multiplo`,{"multiplo.tsx":m})},{title:`Ícone, descrição e selo`,text:"Cada item aceita `prependIcon`, uma `description` sempre à vista e `append`, o conteúdo entre o título e a seta (um `Chip` de status, uma contagem). O `append` fica dentro do botão do cabeçalho: nada clicável ali.",example:a(`accordion-cabecalho`,{"cabecalho.tsx":c})},{title:`Seta e densidade`,text:'`chevron="start"` leva a seta para antes do título, e o conteúdo alinha com ele; serve à lista que parece árvore. `density` muda a altura do cabeçalho; sem ela, vale a densidade da subárvore.',example:a(`accordion-seta-e-densidade`,{"seta-e-densidade.tsx":g},`wide`)},{title:`Controlado`,text:"`value` com `onValueChange` deixa o app abrir e fechar de fora; `null` é tudo fechado. Sem controlar, `defaultValue` diz o que abre de início.",example:a(`accordion-controlado`,{"controlado.tsx":d})}],examples:[{title:`Perguntas frequentes da loja`,text:"A forma mais comum: as perguntas em `items`, no estilo `plain`, com a primeira aberta. O título da seção é um `h2`, e as perguntas saem em `h3` (o `headingLevel` padrão, `3`).",example:a(`accordion-faq-da-loja`,{"faq-da-loja.tsx":f,"perguntas.ts":h})},{title:`Configurações em grupos, com status`,text:"Cada grupo de configuração é um bloco (`separated`, `outlined`), com o status no `append` e o resumo na `description`: dá para ler a situação da loja sem abrir nada. O grupo que o plano não cobre fica `disabled`.",example:a(`accordion-configuracoes`,{"configuracoes.tsx":u})},{title:`Etapas que fecham ao concluir`,text:"O botão de dentro do painel conclui a etapa e abre a próxima, pelo `value` controlado; na última, o `close` do conteúdo em função fecha o item. O selo Concluído aparece no `append`.",example:a(`accordion-checkout`,{"checkout.tsx":l})}]},a11y:{keys:[{keys:[`Tab`],action:`Passa por cada cabeçalho, na ordem da tela.`},{keys:[`Enter`,`Espaço`],action:`Abre ou fecha o item do cabeçalho em foco.`}],notes:["Cada cabeçalho é um botão dentro de um título (`headingLevel`), com `aria-expanded`; o painel aberto é uma região com o nome do cabeçalho.","Escolha o `headingLevel` pela página: um nível abaixo do título da seção em que o acordeão está.","O item `disabled` não abre nem fecha. A `description` e o `append` entram no nome do botão: mantenha os dois curtos.","Fechado, o conteúdo sai do DOM; `keepMounted` o mantém (para a busca da página ou o estado de um formulário)."]},agent:{usage:`<Accordion
  items={[
    { id: "prazo", title: "Qual o prazo de entrega?", content: "Até 5 dias úteis." },
    { id: "troca", title: "Como peço uma troca?", content: "Pelo pedido, em até 30 dias." },
  ]}
/>`},related:[`Tabs`,`Stepper`,`Card`],whenToUse:`Use para conteúdo que a pessoa abre um trecho por vez: perguntas frequentes, grupos de configuração, detalhes de cada etapa.

- Para trocar de visão sem empilhar, use as **Tabs**.
- Para um texto longo com Ler mais, use o **ExpandableText**.
- Para etapas em ordem com avanço e validação, use o **Stepper**.
- Não esconda no acordeão o que quase todo mundo precisa ler: deixe à vista.`});export{x as default};