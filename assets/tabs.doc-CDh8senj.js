import{n as e,t}from"./tabs-CdayN8Wy.js";import{r as n,t as r}from"./define-D4OSswxm.js";import{t as i}from"./pedido-DhgrlIGS.js";import{On as a}from"./base-ui-BfAuwm1M.js";var o=`import type { ReactNode } from "react";
import { SelectField, SwitchField, TextField, type TabConfig } from "@geminexus/reactify";
import { BellIcon, CreditCardIcon, StoreIcon, TruckIcon } from "lucide-react";

// Cada seção das configurações da loja, com o título e os campos dela.
function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h3 className="text-title">{title}</h3>
      {children}
    </section>
  );
}

export const storeTabs: TabConfig[] = [
  {
    value: "loja",
    label: "Loja",
    icon: <StoreIcon aria-hidden />,
    content: (
      <SettingsSection title="Dados da loja">
        <TextField label="Nome fantasia" defaultValue="Loja Aurora" />
        <TextField label="CNPJ" defaultValue="12.345.678/0001-90" />
      </SettingsSection>
    ),
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    content: (
      <SettingsSection title="Entrega">
        <SelectField
          label="Transportadora padrão"
          defaultValue="rota-sul"
          options={[
            { value: "rota-sul", label: "Rota Sul" },
            { value: "expresso-leste", label: "Expresso Leste" },
          ]}
        />
        <SwitchField label="Retirada na loja" defaultValue />
      </SettingsSection>
    ),
  },
  {
    value: "pagamento",
    label: "Pagamento",
    icon: <CreditCardIcon aria-hidden />,
    content: (
      <SettingsSection title="Pagamento">
        <SwitchField label="Aceitar Pix" defaultValue />
        <SwitchField label="Aceitar boleto" />
      </SettingsSection>
    ),
  },
  {
    value: "avisos",
    label: "Avisos",
    icon: <BellIcon aria-hidden />,
    count: 2,
    content: (
      <SettingsSection title="Avisos">
        <SwitchField label="E-mail a cada pedido novo" defaultValue />
        <SwitchField label="Resumo diário de estoque baixo" defaultValue />
      </SettingsSection>
    ),
  },
];
`,s=`import { Tabs } from "@geminexus/reactify";

export default function CountAndDisabled() {
  return (
    <Tabs
      label="Seções da tarefa"
      tabs={[
        {
          value: "detalhes",
          label: "Detalhes",
          content: <p className="pt-4 text-body">Revisar o contrato do fornecedor até sexta.</p>,
        },
        {
          value: "comentarios",
          label: "Comentários",
          count: 3,
          content: <p className="pt-4 text-body">3 comentários de Bruno, Carla e Diego.</p>,
        },
        { value: "anexos", label: "Anexos", disabled: "Disponível depois de salvar a tarefa" },
      ]}
    />
  );
}
`,c=`import { Button, Tabs } from "@geminexus/reactify";
import { useState } from "react";

import { orderTabs } from "./pedido";

export default function Controlled() {
  // #region controlado
  const [tab, setTab] = useState("resumo");
  // #endregion
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outlined" onClick={() => setTab("entrega")}>
          Rastrear entrega
        </Button>
        <span className="text-meta text-muted-foreground">
          Aba aberta: <code className="font-mono">{tab}</code>
        </span>
      </div>
      {/* #region tabs */}
      <Tabs label="Seções do pedido" tabs={orderTabs} value={tab} onValueChange={setTab} />
      {/* #endregion */}
    </div>
  );
}
`,l=`import {
  Breadcrumbs,
  KitProvider,
  Page,
  type LinkRenderer,
  type TabConfig,
} from "@geminexus/reactify";
import { FileTextIcon, PackageIcon, TruckIcon } from "lucide-react";
import { useCallback, useState } from "react";

// Um painel por rota: o conteúdo de cada seção do pedido.
const panels: Record<string, string> = {
  "/pedidos/4821": "Mercado Bom Preço · R$ 1.249,90 · pago no Pix em 03/12.",
  "/pedidos/4821/itens": "12 itens em 3 volumes, 18,4 kg no total.",
  "/pedidos/4821/entrega": "Transportadora Rota Sul · previsão para 09/12.",
};

// #region abas
const routeTabs: TabConfig[] = [
  // \`exact\`: o Resumo só casa /pedidos/4821, não as páginas dentro dele.
  {
    value: "resumo",
    label: "Resumo",
    icon: <FileTextIcon aria-hidden />,
    href: "/pedidos/4821",
    exact: true,
  },
  {
    value: "itens",
    label: "Itens",
    icon: <PackageIcon aria-hidden />,
    count: 12,
    href: "/pedidos/4821/itens",
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    href: "/pedidos/4821/entrega",
  },
];
// #endregion

export default function OrderDetail() {
  // A rota do app; no seu app, ela vem do router.
  const [path, setPath] = useState("/pedidos/4821/itens");
  const linkRenderer = useCallback<LinkRenderer>(
    (href, content, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setPath(href);
        }}
      >
        {content}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <Page
        breadcrumbs={
          <Breadcrumbs items={[{ label: "Pedidos", href: "/pedidos" }, { label: "#4821" }]} />
        }
        title="Pedido #4821"
        description="Mercado Bom Preço · Campinas, SP"
        tabs={{ label: "Seções do pedido", tabs: routeTabs }}
      >
        <p className="pt-4 text-body">{panels[path] ?? "Volte ao pedido pelas abas."}</p>
        <p className="pt-2 text-meta text-muted-foreground">
          Rota: <code className="font-mono">{path}</code>
        </p>
      </Page>
    </KitProvider>
  );
}
`,u=`import { Tabs } from "@geminexus/reactify";
import { StoreIcon, TruckIcon } from "lucide-react";

export default function FullWidth() {
  return (
    <div className="w-full max-w-md">
      <Tabs
        grow
        variant="pill"
        label="Modo de entrega"
        tabs={[
          {
            value: "entrega",
            label: "Entrega",
            icon: <TruckIcon aria-hidden />,
            content: <p className="pt-4 text-body">Chega em até 3 dias úteis · R$ 18,90.</p>,
          },
          {
            value: "retirada",
            label: "Retirada na loja",
            icon: <StoreIcon aria-hidden />,
            content: <p className="pt-4 text-body">Pronto em 2 horas na loja Centro · grátis.</p>,
          },
        ]}
      />
    </div>
  );
}
`,d=`import { Tabs, TextField } from "@geminexus/reactify";

export default function KeepMounted() {
  return (
    <div className="w-full max-w-md">
      <Tabs
        label="Cadastro do produto"
        tabs={[
          {
            value: "geral",
            label: "Geral",
            // Digite aqui, troque de aba e volte: o texto continua.
            content: (
              <div className="pt-4">
                <TextField label="Nome do produto" placeholder="Caneca esmaltada 350 ml" />
              </div>
            ),
          },
          {
            value: "preco",
            label: "Preço",
            content: (
              <div className="pt-4">
                <TextField label="Preço de venda" placeholder="R$ 49,90" />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
`,f=`import { Tabs } from "@geminexus/reactify";

const sections = [
  ["perfil", "Perfil"],
  ["enderecos", "Endereços"],
  ["pedidos", "Pedidos"],
  ["faturas", "Faturas"],
  ["devolucoes", "Devoluções"],
  ["contatos", "Contatos"],
  ["anotacoes", "Anotações"],
  ["historico", "Histórico"],
] as const;

export default function ManyTabs() {
  return (
    <div className="w-full max-w-lg">
      <Tabs
        label="Seções do cliente"
        tabs={sections.map(([value, label]) => ({
          value,
          label,
          content: <p className="pt-4 text-body text-muted-foreground">{label} de Ana Costa.</p>,
        }))}
      />
    </div>
  );
}
`,p=`import type { TabConfig } from "@geminexus/reactify";
import { FileTextIcon, MapPinIcon, PackageIcon, TruckIcon } from "lucide-react";

// Um painel curto de texto, com o respiro das abas.
function Panel({ children }: { children: string }) {
  return <p className="pt-4 text-body text-muted-foreground">{children}</p>;
}

// As seções do pedido #4821, cada uma com o painel dela.
export const orderTabs: TabConfig[] = [
  {
    value: "resumo",
    label: "Resumo",
    icon: <FileTextIcon aria-hidden />,
    content: <Panel>Mercado Bom Preço · R$ 1.249,90 · pago no Pix em 03/12.</Panel>,
  },
  {
    value: "itens",
    label: "Itens",
    icon: <PackageIcon aria-hidden />,
    count: 12,
    content: <Panel>12 itens em 3 volumes, 18,4 kg no total.</Panel>,
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    content: <Panel>Transportadora Rota Sul · previsão para 09/12.</Panel>,
  },
  {
    value: "endereco",
    label: "Endereço",
    icon: <MapPinIcon aria-hidden />,
    content: <Panel>Rua das Acácias, 128 · Centro · Campinas, SP.</Panel>,
  },
];
`,m=`import { Tabs } from "@geminexus/reactify";

import { storeTabs } from "./configuracoes";

export default function ByBreakpoint() {
  return (
    <div className="p-4">
      {/* #region direction */}
      <Tabs
        label="Configurações da loja"
        direction={{ base: "horizontal", lg: "vertical" }}
        tabs={storeTabs}
      />
      {/* #endregion */}
    </div>
  );
}
`,h=`import { Chip, Tabs } from "@geminexus/reactify";
import { RotateCcwIcon } from "lucide-react";

import { orderTabs } from "./pedido";

export default function WithBadge() {
  return (
    <Tabs
      label="Seções do pedido"
      tabs={[
        ...orderTabs.slice(0, 3),
        {
          value: "devolucoes",
          label: "Devoluções",
          icon: <RotateCcwIcon aria-hidden />,
          content: <p className="pt-4 text-body">Peça a devolução de um item em até 30 dias.</p>,
        },
      ]}
      // #region slot
      slots={{
        tab: ({ tab }, renderDefault) => (
          <>
            {renderDefault()}
            {tab.value === "devolucoes" && (
              <Chip variant="tonal" color="primary" density="compact">
                Novo
              </Chip>
            )}
          </>
        ),
      }}
      // #endregion
    />
  );
}
`,g=`import { Tabs } from "@geminexus/reactify";

import { orderTabs } from "./pedido";

export default function Variants() {
  return (
    <div className="flex w-full flex-col gap-8">
      <Tabs label="Seções do pedido" tabs={orderTabs} />
      <Tabs
        variant="pill"
        label="Visões das faturas"
        tabs={[
          { value: "abertas", label: "Em aberto", count: 23 },
          { value: "vencidas", label: "Vencidas", count: 4 },
          { value: "pagas", label: "Pagas", count: 312 },
          { value: "canceladas", label: "Canceladas" },
        ]}
      />
    </div>
  );
}
`,_=a();function v(e){return(0,_.jsx)(t,{...e,label:`Seções do pedido`,tabs:i,className:`w-full max-w-xl`})}var y=r({name:`Tabs`,slug:`tabs`,category:`navegacao`,summary:"Seções irmãs da mesma tela, uma de cada vez. Rola quando não cabe, guarda o que foi digitado no painel e segue a rota com `href`.",thumbnail:(0,_.jsx)(`div`,{className:`w-56`,children:(0,_.jsx)(t,{label:`Seções do pedido`,tabs:i.slice(0,2).map(({content:e,...t})=>t)})}),thumbnailScale:.8,usage:{component:v,codeProps:{label:`"Seções do pedido"`,tabs:`orderTabs`},controls:[{prop:`variant`,kind:`segment`,options:[`line`,`pill`],initial:`line`},{prop:`align`,kind:`segment`,options:[`start`,`center`,`end`],initial:`start`},{prop:`grow`,kind:`switch`}]},api:[`Tabs`],anatomy:{parts:e,labels:{listFrame:`Moldura da lista (com os botões de rolar)`,list:`Lista de abas`,tab:`Aba`,count:`Contagem`,panel:`Painel`,indicator:`Indicador da aba ativa`,scrollButton:`Botão de rolar (com estouro)`},render:e=>(0,_.jsx)(`div`,{className:`w-full max-w-[22rem]`,children:(0,_.jsx)(t,{label:`Seções do pedido`,tabs:i,classNames:e})})},guide:{props:[{title:`Variante`,text:"`line` (o padrão) marca a ativa com um fio embaixo, para as seções de uma tela. `pill` preenche a ativa, para filtros de uma lista ou um conjunto curto de visões.",example:n(`tabs-variantes`,{"variantes.tsx":g,"pedido.tsx":p},`wide`)},{title:`Largura toda`,text:"Com `grow`, as abas dividem a largura da lista; se estourar, cada uma volta ao tamanho do rótulo. Com `grow`, o `align` não tem efeito.",example:n(`tabs-largura-toda`,{"largura-toda.tsx":u})},{title:`Muitas abas`,text:`Quando as abas não cabem, em qualquer largura, a lista rola na horizontal: com o gesto e com os botões das pontas, cada um só enquanto há abas escondidas do lado dele. A aba ativa entra na vista rolando só a lista.`,example:n(`tabs-muitas-abas`,{"muitas-abas.tsx":f})},{title:`Contagem e aba desabilitada`,text:'`count` mostra o número ao lado do rótulo, em números tabulares, e entra no nome acessível ("Comentários, 3"). `disabled` aceita um texto, o motivo: a aba segue focável, mostra o motivo numa dica e é lida como "Indisponível: <motivo>", sem trocar no clique nem no Enter. Com `true`, fica fora do alcance.',example:n(`tabs-contagem-e-desabilitada`,{"contagem-e-desabilitada.tsx":s})},{title:`O painel guarda o que foi digitado`,text:'Com `keepMounted="visited"` (o padrão), o painel já aberto fica montado e escondido: digite o nome, troque de aba e volte. O painel nunca aberto não monta; `true` monta todos e `false`, só o ativo.',example:n(`tabs-manter-montado`,{"manter-montado.tsx":d})},{title:`Direção por breakpoint`,text:'Com `direction={{ base: "horizontal", lg: "vertical" }}`, a lista fica sobre o painel abaixo de 1024px (`lg`) e vai para a esquerda acima, com as setas de cima e de baixo. A vertical também volta à horizontal quando a raiz das Tabs mede menos de 768px (`md`). A troca é por JS, porque muda o `aria-orientation`: no servidor vale a `base`, e a lista muda na hidratação. Troque a largura na barra do quadro.',example:n(`tabs-por-breakpoint`,{"por-breakpoint.tsx":m,"configuracoes.tsx":o},{layout:`app`,height:`content`})}],events:[{title:`onValueChange`,text:"Recebe o `value` da aba escolhida. Com `value`, a tela guarda a aba e pode trocá-la de fora, como o botão Rastrear entrega:",example:n(`tabs-controlado`,{"controlado.tsx":c,"pedido.tsx":p},`wide`)}],slots:[{title:`Conteúdo da aba`,text:'O slot `tab` recebe `{ tab, active }` e o conteúdo padrão (ícone, rótulo e contagem), para embrulhá-lo: aqui, um selo "Novo". O texto do selo entra no nome acessível. Com `label` em nó, passe o `textValue` (o nome). Para atributos de cada aba (`data-testid`, `onPointerEnter`), use `itemProps`: o kit vence no que ele põe, a classe soma e os eventos encadeiam.',example:n(`tabs-selo`,{"selo.tsx":h,"pedido.tsx":p},`wide`)}],examples:[{title:`Detalhe do pedido com rota`,text:"Cada aba com `href` vira o link do app (o `linkRenderer`) e segue sendo uma aba. Com o `currentPath` do `KitProvider`, fica ativa a aba cujo `href` casa a rota, a de `href` mais longo; `exact` faz o Resumo casar só o caminho igual. Aqui as abas vão no `tabs` da `Page`, sob o cabeçalho.",example:n(`tabs-detalhe-do-pedido`,{"detalhe-do-pedido.tsx":l},{layout:`app`,height:`content`})}]},a11y:{keys:[{keys:[`Tab`],action:`Entra na lista pela aba ativa e sai para o painel.`},{keys:[`←`,`→`],action:`Na horizontal, passa de aba em aba e traz a aba para a vista.`},{keys:[`↑`,`↓`],action:`Na vertical, passa de aba em aba.`},{keys:[`Home`,`End`],action:`Vai à primeira ou à última aba.`}],notes:["A lista tem o papel `tablist` com o nome do `label`; cada aba é `tab`, com `aria-selected`, e o painel, `tabpanel`.","Aba com `href` segue com o papel de aba; o link vem do `linkRenderer`.",`Os botões de rolar ficam fora da ordem do Tab e têm nome ("Abas anteriores", "Próximas abas").`,`O ícone é decorativo; a contagem entra no nome da aba.`]},related:[`Page`,`Stepper`,`ButtonToggle`],whenToUse:`Use para seções irmãs da mesma entidade, que a pessoa alterna sem perder o contexto.

- Para etapas em sequência, use o **Stepper**.
- Para destinos diferentes do app, use a navegação principal (**Drawer**).
- Para trocar só a forma de ver os mesmos dados, use o **ButtonToggle**.`});export{y as default};