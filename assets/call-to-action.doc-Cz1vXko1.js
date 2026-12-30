import{n as e,t}from"./call-to-action-TRWEJfAF.js";import{r as n,t as r}from"./define-C6gg7Qwt.js";import{Nn as i}from"./base-ui-DhyQ_J3G.js";var a=`import { CallToAction } from "@geminexus/reactify";

export default function CenteredCall() {
  return (
    // #region chamada
    <CallToAction
      eyebrow="Comece hoje"
      title="Pronto para fechar o mês mais cedo?"
      description="Crie a conta em dois minutos e importe o catálogo da sua loja hoje."
      actions={[
        { label: "Começar grátis", href: "/cadastro" },
        { label: "Falar com vendas", href: "/contato" },
      ]}
      note="14 dias grátis. Sem cartão de crédito."
    />
    // #endregion
  );
}
`,o=`import { Button, CallToAction, TextField, toast } from "@geminexus/reactify";
import { useState } from "react";

export default function EmailCall() {
  const [email, setEmail] = useState<string>();
  return (
    <CallToAction
      title="Receba o guia de fechamento de caixa"
      description="Um e-mail por semana com um passo do fechamento, do estoque às faturas."
      note="Sem propaganda. Saia quando quiser."
    >
      {/* O \`children\` recebe o formulário no lugar das ações. */}
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!email) return;
          toast.success("Guia a caminho", { description: \`Enviamos para \${email}.\` });
          setEmail(undefined);
        }}
      >
        <TextField
          label="Seu e-mail"
          placeholder="voce@loja.com.br"
          inputType="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />
        <Button type="submit" variant="flat" color="primary">
          Quero o guia
        </Button>
      </form>
    </CallToAction>
  );
}
`,s=`import { ButtonToggle, CallToAction, type CallToActionProps } from "@geminexus/reactify";
import { useState } from "react";

type Color = NonNullable<CallToActionProps["color"]>;

export default function CallColors() {
  const [color, setColor] = useState<Color>("primary");
  return (
    <div className="flex w-full flex-col gap-2 pt-4">
      <ButtonToggle
        label="Cor da superfície"
        mandatory
        className="self-center"
        value={[color]}
        onValueChange={([value]) => setColor(value as Color)}
        items={[
          { value: "neutral", label: "neutral" },
          { value: "primary", label: "primary" },
          { value: "inverse", label: "inverse" },
        ]}
      />
      {/* Na \`primary\`, o texto e os botões usam o par de contraste da marca:
          o botão em destaque fica claro, com o texto na cor dela. */}
      <CallToAction
        color={color}
        title="Leve a sua loja para o Balcão"
        description="Mais de 2 mil lojas fecham o caixa por aqui todo dia."
        actions={[
          { label: "Criar a conta", href: "/cadastro" },
          { label: "Ver os planos", href: "/precos" },
        ]}
      />
    </div>
  );
}
`,c=`import { CallToAction } from "@geminexus/reactify";

import { MonthPanel } from "./painel";

export default function SplitCall() {
  return (
    // Com \`media\`, o texto e as ações ficam de um lado e a peça, do outro.
    <CallToAction
      layout="split"
      eyebrow="Financeiro"
      title="O fechamento do mês em uma tarde"
      description="As faturas se conciliam sozinhas com os pedidos: você só confere as exceções."
      actions={[
        { label: "Experimentar", href: "/cadastro" },
        { label: "Como funciona", href: "/recursos/faturas" },
      ]}
      media={<MonthPanel />}
    />
  );
}
`,l=`import { CallToAction } from "@geminexus/reactify";

export default function BandCall() {
  return (
    // \`plain\` tira o painel: a faixa vai de ponta a ponta, aqui no tema
    // escuro (\`inverse\`) e com as ações do outro lado do texto.
    <CallToAction
      variant="plain"
      color="inverse"
      layout="split"
      backdrop="dots"
      title="Fale com quem já usa"
      description="Marque uma conversa de 20 minutos com um lojista da sua região."
      actions={[
        { label: "Marcar a conversa", href: "/contato" },
        { label: "Ler os casos", href: "/clientes" },
      ]}
    />
  );
}
`,u=`import { Card, Metric } from "@geminexus/reactify";

/** A "captura" ao lado da chamada: uma peça viva, que segue o tema. */
export function MonthPanel() {
  return (
    <Card variant="outlined" title="Fechamento de dezembro" className="w-full text-start shadow-lg">
      <div className="flex flex-col gap-5">
        <Metric
          size="lg"
          label="Faturado no mês"
          value={48290}
          format="currency"
          delta={{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }}
        />
        <Metric label="Faturas conciliadas" value={312} format="integer" />
      </div>
    </Card>
  );
}
`,d=i(),f=[{label:`Começar grátis`,href:`/cadastro`},{label:`Falar com vendas`,href:`/contato`}];function p(e){return(0,d.jsx)(t,{...e,headingLevel:3,classNames:{panel:`py-10`},title:`Pronto para fechar o mês mais cedo?`,description:`Crie a conta em dois minutos e importe o catálogo hoje.`,actions:f})}var m=r({name:`CallToAction`,slug:`call-to-action`,category:`apresentacao`,summary:`A faixa de chamada no fim da página: o convite, uma frase e as ações, num painel destacado ou de ponta a ponta, centrada ou dividida com uma imagem.`,thumbnail:(0,d.jsx)(t,{headingLevel:3,color:`primary`,className:`w-[36rem]`,classNames:{panel:`py-10`},title:`Pronto para fechar o mês mais cedo?`,description:`Crie a conta em dois minutos.`,actions:f}),thumbnailScale:.45,usage:{component:p,codeProps:{title:`"Pronto para fechar o mês mais cedo?"`,description:`"Crie a conta em dois minutos e importe o catálogo hoje."`,actions:`[{ label: "Começar grátis", href: "/cadastro" }, { label: "Falar com vendas", href: "/contato" }]`},controls:[{prop:`layout`,kind:`segment`,options:[`centered`,`split`]},{prop:`variant`,kind:`segment`,options:[`card`,`plain`]},{prop:`color`,kind:`segment`,options:[`neutral`,`primary`,`inverse`]},{prop:`backdrop`,kind:`segment`,options:[`none`,`grid`,`dots`,`glow`]}]},api:[`CallToAction`],anatomy:{parts:e,labels:{root:`Raiz (section)`,container:`Contêiner de largura`,panel:`Painel`,backdrop:`Desenho de fundo`,body:`Coluna de texto`,eyebrow:`Rótulo`,title:`Título`,description:`Descrição`,actions:`Ações`,action:`Botão de ação`,content:`Conteúdo próprio (children)`,note:`Nota`,media:`Mídia`},render:e=>(0,d.jsx)(t,{headingLevel:3,layout:`split`,backdrop:`dots`,classNames:{...e,panel:`py-10 ${e.panel??``}`},eyebrow:`Comece hoje`,title:`Pronto para começar?`,description:`Crie a conta em dois minutos.`,actions:f,note:`Sem cartão de crédito.`,media:(0,d.jsx)(`div`,{className:`h-32 rounded-lg bg-muted`}),children:(0,d.jsx)(`span`,{className:`text-meta text-muted-foreground`,children:`Mais de 2 mil lojas.`})})},guide:{props:[{title:`Centrada, com as ações do kit`,text:"`actions` recebe uma lista de `ActionConfig`, a mesma forma da barra e do menu: a primeira sai em destaque e as outras, em contorno. Com `href`, a ação é um link de verdade; com `onSelect` que devolve promessa, o botão fica em andamento sozinho. Se preferir desenhar os botões, `actions` também aceita um nó. `eyebrow` e `note` são as linhas pequenas de cima e de baixo.",example:n(`call-to-action-centrada`,{"centrada.tsx":a},{layout:`app`,height:`content`})},{title:`Cor da superfície`,text:'`color` é `"neutral"`, `"primary"`, `"inverse"` (padrão `"neutral"`). `neutral` é o tonal neutro do tema. Na `primary`, a faixa usa a cor da marca e o conteúdo troca os papéis de cor por ela: o texto e o contorno usam a cor de contraste, e o botão em destaque fica claro com o texto na cor da marca, sempre no par AA do tema. `inverse` põe a faixa no tema escuro, qualquer que seja o da página.',example:n(`call-to-action-cores`,{"cores.tsx":s},{layout:`app`,height:`content`})},{title:`Dividida, com imagem`,text:'`layout="split"` põe o texto de um lado e a `media` do outro; sem `media`, são as ações que vão para o outro lado. Abaixo do breakpoint `md` do contêiner (768px), tudo empilha na ordem de leitura: veja no Celular, pela barra do exemplo.',example:n(`call-to-action-dividida`,{"dividida.tsx":c,"painel.tsx":u},{layout:`app`,height:`content`})},{title:`Faixa de ponta a ponta e desenho de fundo`,text:'`variant` é `"card"`, `"plain"` (padrão `"card"`): `card` é o painel de cantos arredondados dentro das calhas da página; `plain` tira o painel, e a cor pinta a faixa inteira (no `neutral`, fica sem fundo). `backdrop` é o mesmo desenho do `Hero`: `"none"`, `"grid"`, `"dots"`, `"glow"`, decorativo e só com tokens.',example:n(`call-to-action-faixa`,{"faixa.tsx":l},{layout:`app`,height:`content`})}],examples:[{title:`Com campo de e-mail`,text:"O `children` recebe o formulário no lugar das ações (ou depois delas): um campo e um botão numa linha. O rótulo do campo continua à vista; a `note` tira a última objeção.",example:n(`call-to-action-com-email`,{"com-email.tsx":o},{layout:`app`,height:`content`})}]},a11y:{notes:["A raiz é uma `section` nomeada pelo título, que é um `h2` por padrão (`headingLevel`, padrão `2`).","Na cor `primary` e na `inverse`, texto, contorno e botões usam os pares de contraste do tema: nada depende de classe do app para passar AA.","O desenho de fundo é decorativo (`aria-hidden`) e não recebe clique.",`A ordem de leitura é a da tela: rótulo, título, descrição, ações, conteúdo, nota e mídia.`]},related:[`Hero`,`Section`,`Footer`],whenToUse:`Use uma vez por página, perto do fim, para repetir o convite principal.

- Para abrir a página, use o **Hero**.
- Para uma faixa de conteúdo com título e grade (recursos, preços), use a **Section**.
- Para um aviso dentro do app, com uma ação, use o **Alert**.`});export{m as default};