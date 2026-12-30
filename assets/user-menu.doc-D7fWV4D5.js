import{n as e,r as t,t as n}from"./user-menu-XgBbFouO.js";import{t as r}from"./settings-BfOw3uS3.js";import{V as i}from"./i18n-By0H2G2G.js";import{r as a,t as o}from"./define-C6gg7Qwt.js";import{Nn as s}from"./base-ui-DhyQ_J3G.js";var c=`import { toast, type ActionConfig } from "@geminexus/reactify";
import { CreditCardIcon, LifeBuoyIcon, LogOutIcon, SettingsIcon, UserIcon } from "lucide-react";

export const account = {
  name: "Renata Souza",
  email: "renata@lojaaurora.com.br",
};

// As ações da conta, na forma de toda ação do kit: \`href\` vira link, a
// destrutiva vai para o fim e \`confirm\` pergunta antes de sair.
export const accountActions: ActionConfig[] = [
  { id: "profile", label: "Meu perfil", icon: <UserIcon aria-hidden />, href: "#perfil" },
  {
    id: "settings",
    label: "Configurações",
    icon: <SettingsIcon aria-hidden />,
    href: "#configuracoes",
  },
  {
    id: "billing",
    label: "Assinatura",
    icon: <CreditCardIcon aria-hidden />,
    disabled: "Só o dono da conta altera a assinatura.",
    onSelect: () => {},
  },
  { id: "help", label: "Central de ajuda", icon: <LifeBuoyIcon aria-hidden />, href: "#ajuda" },
  {
    id: "sign-out",
    label: "Sair",
    icon: <LogOutIcon aria-hidden />,
    destructive: true,
    confirm: { title: "Sair da conta?", description: "Você volta para a tela de entrar." },
    onSelect: () => {
      toast("Você saiu da conta");
    },
  },
];
`,l=`import { AppBar, Badge, Button, UserMenu } from "@geminexus/reactify";
import { BellIcon, StoreIcon } from "lucide-react";

import { account, accountActions } from "./conta";

export default function AccountInAppBar() {
  return (
    // A altura deixa o menu aberto caber inteiro no quadro do exemplo.
    <div className="min-h-96 w-full">
      <div className="overflow-hidden rounded-lg border border-border">
        <AppBar
          brand={
            <>
              <StoreIcon aria-hidden className="size-5 text-primary" />
              Loja Aurora
            </>
          }
          actions={
            <>
              <Badge
                content={3}
                offset={6}
                label={{ one: "# aviso novo", other: "# avisos novos" }}
              >
                <Button size="icon" variant="text" color="neutral" aria-label="Avisos">
                  <BellIcon aria-hidden />
                </Button>
              </Badge>
              {/* O avatar abre o menu da conta: a pessoa no topo e as ações embaixo. */}
              <UserMenu name={account.name} email={account.email} actions={accountActions} />
            </>
          }
        />
      </div>
    </div>
  );
}
`,u=`import {
  AppBar,
  AppShell,
  Drawer,
  KitProvider,
  Page,
  UserMenu,
  type LinkRenderer,
  type NavConfig,
} from "@geminexus/reactify";
import { HouseIcon, PackageIcon, StoreIcon, UsersIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { account, accountActions } from "./conta";

const navigation: NavConfig = [
  {
    id: "store",
    items: [
      { id: "home", label: "Início", icon: <HouseIcon aria-hidden />, href: "/inicio" },
      { id: "orders", label: "Pedidos", icon: <PackageIcon aria-hidden />, href: "/pedidos" },
      { id: "customers", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
    ],
  },
];

export default function AccountInDrawerFooter() {
  // No app de verdade, o caminho vem do router; aqui, um estado faz o papel dele.
  const [path, setPath] = useState("/pedidos");
  const linkRenderer = useCallback<LinkRenderer>(
    (href, content, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          if (href.startsWith("/")) setPath(href);
        }}
      >
        {content}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <AppShell
        nav={navigation}
        appBar={<AppBar title="Loja Aurora" />}
        start={
          <Drawer
            mode="rail"
            header={({ collapsed }) => (
              <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
                <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
                {collapsed ? <span className="sr-only">Loja Aurora</span> : "Loja Aurora"}
              </span>
            )}
            // #region rodape
            // No pé da barra lateral, a pessoa inteira é o gatilho; no rail
            // recolhido, \`collapsed\` deixa só o avatar. O menu abre para cima.
            footer={({ collapsed }) => (
              <UserMenu
                trigger="person"
                collapsed={collapsed}
                size="sm"
                name={account.name}
                email={account.email}
                actions={accountActions}
              />
            )}
            // #endregion
          />
        }
      >
        <Page title="Pedidos">
          <p className="text-body text-muted-foreground">
            Passe o mouse (ou o foco) na barra lateral: ela expande e o pé mostra o nome e o e-mail.
            Clique na conta para abrir o menu.
          </p>
        </Page>
      </AppShell>
    </KitProvider>
  );
}
`,d=`import { UserMenu, toast } from "@geminexus/reactify";
import { CheckIcon, PlusIcon, StoreIcon } from "lucide-react";
import { useState } from "react";

import { account, accountActions } from "./conta";

const stores = [
  { id: "aurora", name: "Loja Aurora" },
  { id: "serra", name: "Empório Serra Azul" },
  { id: "vila", name: "Mercearia Vila Rica" },
];

export default function SwitchStore() {
  const [current, setCurrent] = useState("aurora");
  const store = stores.find((item) => item.id === current)?.name ?? "";
  return (
    // A altura deixa o menu aberto caber inteiro no quadro do exemplo.
    <div className="flex min-h-96 w-full items-start justify-center">
      <UserMenu
        name={account.name}
        // A linha de apoio no lugar do e-mail: a loja em que a pessoa está.
        description={store}
        trigger="person"
        className="max-w-64"
        // Aqui o menu abre para baixo: o exemplo não está no rodapé de uma barra.
        slotProps={{ popup: { side: "bottom", align: "start" } }}
        sections={[
          {
            id: "stores",
            label: "Lojas",
            actions: [
              ...stores.map((item) => ({
                id: \`store-\${item.id}\`,
                label: item.name,
                // A loja em uso leva o ✓; as outras, o ícone de loja.
                icon: item.id === current ? <CheckIcon aria-hidden /> : <StoreIcon aria-hidden />,
                onSelect: () => {
                  setCurrent(item.id);
                  toast(\`Agora você está em \${item.name}\`);
                },
              })),
              {
                id: "new-store",
                label: "Nova loja",
                icon: <PlusIcon aria-hidden />,
                href: "#nova-loja",
              },
            ],
          },
        ]}
        actions={accountActions.filter((action) => ["profile", "sign-out"].includes(action.id))}
      />
    </div>
  );
}
`,f=`import { Chip, Progress, UserMenu, useTheme } from "@geminexus/reactify";
import { MoonIcon, SunIcon } from "lucide-react";

import { account, accountActions } from "./conta";

export default function PlanAndTheme() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    // A altura deixa o menu aberto caber inteiro no quadro do exemplo.
    <div className="flex min-h-96 w-full items-start justify-center">
      <UserMenu
        name={account.name}
        email={account.email}
        color="primary"
        // Aqui o menu abre alinhado ao início: o exemplo fica no meio da tela.
        slotProps={{ popup: { align: "start" } }}
        sections={[
          {
            id: "appearance",
            actions: [
              {
                id: "theme",
                // O tema é uma ação como as outras: as setas chegam a ela.
                label: dark ? "Usar tema claro" : "Usar tema escuro",
                icon: dark ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />,
                onSelect: () => setTheme(dark ? "light" : "dark"),
              },
            ],
          },
        ]}
        actions={accountActions}
      >
        {/* O \`children\` fica entre a pessoa e as ações: o plano e o uso do mês.
          Não é item de menu; o que a pessoa aciona vai nas ações. */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-meta text-muted-foreground">Plano</span>
            <Chip variant="tonal" color="primary">
              Profissional
            </Chip>
          </div>
          <Progress value={62} label="Pedidos do mês" />
        </div>
      </UserMenu>
    </div>
  );
}
`,p=s(),m=[{id:`profile`,label:`Meu perfil`,icon:(0,p.jsx)(i,{"aria-hidden":!0}),href:`#perfil`},{id:`settings`,label:`Configurações`,icon:(0,p.jsx)(r,{"aria-hidden":!0}),href:`#configuracoes`},{id:`sign-out`,label:`Sair`,icon:(0,p.jsx)(t,{"aria-hidden":!0}),destructive:!0,onSelect:()=>{}}];function h(e){return(0,p.jsx)(`div`,{className:`flex w-64 justify-center`,children:(0,p.jsx)(n,{...e,name:`Renata Souza`,email:`renata@lojaaurora.com.br`,actions:m,slotProps:{popup:{side:`bottom`}}})})}var g=o({name:`UserMenu`,slug:`user-menu`,category:`casca`,summary:`O menu da conta: o avatar (ou a pessoa inteira) abre a pessoa, as ações da conta e o sair. Para o canto da AppBar e o pé da barra lateral.`,thumbnail:(0,p.jsx)(n,{trigger:`person`,name:`Renata Souza`,email:`renata@lojaaurora.com.br`,actions:m,className:`w-56`}),usage:{component:h,codeProps:{name:`"Renata Souza"`,email:`"renata@lojaaurora.com.br"`,actions:`actions`},controls:[{prop:`trigger`,kind:`segment`,options:[`avatar`,`person`]},{prop:`size`,kind:`segment`,options:[`sm`,`md`]},{prop:`color`,kind:`color`,options:[`neutral`,`primary`,`success`,`warning`,`danger`],initial:`neutral`},{prop:`collapsed`,kind:`switch`}]},api:[`UserMenu`],anatomy:{parts:e,labels:{popup:`Caixa do menu`,header:`Pessoa (cabeçalho)`,content:`Conteúdo próprio (children)`,sectionLabel:`Título da seção`,item:`Item`,icon:`Ícone do item`,reason:`Motivo do item desabilitado`,separator:`Fio entre os grupos`},render:e=>(0,p.jsx)(n,{name:`Renata Souza`,email:`renata@lojaaurora.com.br`,actions:m,classNames:e})},guide:{props:[{title:`Na barra do topo`,text:'O padrão: o avatar nas `actions` da `AppBar`. O menu abre com a pessoa no topo e as `actions` embaixo, na forma de toda ação do kit (`ActionConfig`): `href` vira link de verdade, `disabled` em texto mostra o motivo, `confirm` pergunta antes, `dialog` abre o diálogo do kit e o `onSelect` assíncrono deixa o item em andamento. A `destructive` (sair) vai para o fim, separada. O nome acessível do gatilho sai das mensagens ("Conta de Renata Souza"); `label` o troca.',example:a(`user-menu-na-barra`,{"na-barra.tsx":l,"conta.tsx":c})},{title:`A pessoa inteira no gatilho`,text:'`trigger="person"` mostra avatar, nome e linha de apoio na largura do contêiner, com a seta de abrir: é a forma do pé da barra lateral, e o menu abre para cima (`slotProps.popup` troca o lado e o alinhamento). `description` põe outra linha de apoio no lugar do e-mail. `sections` são grupos de ações antes das `actions`, com título opcional: aqui, as lojas para trocar, com o ✓ na que está em uso.',example:a(`user-menu-organizacoes`,{"organizacoes.tsx":d,"conta.tsx":c})},{title:`Conteúdo próprio e tema`,text:"O `children` fica entre a pessoa e as ações: o plano, o uso do mês. Ele não é item de menu, e as setas pulam por ele; o que a pessoa aciona vai em `actions` ou `sections`. A troca de tema, por isso, entra como uma ação que lê o `useTheme()`.",example:a(`user-menu-plano-e-tema`,{"plano-e-tema.tsx":f,"conta.tsx":c})}],examples:[{title:`No pé da barra lateral, com rail`,text:"O `footer` da `Drawer` recebe `{ collapsed }`: repasse-o ao `UserMenu` e, no rail recolhido, o gatilho fica só com o avatar; expandido, mostra o nome e o e-mail. Passe o mouse na barra lateral e abra a conta.",example:a(`user-menu-no-rodape`,{"no-rodape.tsx":u,"conta.tsx":c},`app`)}]},a11y:{keys:[{keys:[`Enter`,`Espaço`],action:`No gatilho, abre o menu; no item, roda a ação.`},{keys:[`↑`,`↓`],action:`Anda pelos itens, pulando o cabeçalho e o conteúdo próprio.`},{keys:[`Esc`],action:`Fecha o menu e devolve o foco ao gatilho.`}],notes:[`O gatilho é um botão com o nome da conta (“Conta de Renata Souza”), o estado de aberto e o papel de menu. O alvo de toque tem 44px mesmo com o avatar de 32px.`,`Cada seção com título é um grupo nomeado por ele; o item desabilitado com motivo o traz na descrição acessível.`,`A confirmação e o diálogo de uma ação abrem depois de o menu fechar, e o foco volta ao gatilho ao fim.`]},related:[`Person`,`ActionMenu`,`AppBar`,`Drawer`],whenToUse:"Use para a conta de quem está logado: o canto da `AppBar` ou o pé da barra lateral, com perfil, configurações, troca de organização e sair.\n\n- Ações de um item qualquer (uma linha, um cartão): use o **ActionMenu**.\n- Só mostrar uma pessoa, sem menu: use a **Person**.\n- A navegação do app não vai aqui: ela é da `Drawer` e da `BottomNav`."});export{g as default};