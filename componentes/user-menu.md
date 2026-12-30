# UserMenu

O menu da conta: o avatar (ou a pessoa inteira) abre a pessoa, as ações da conta e o sair. Para o canto da AppBar e o pé da barra lateral.

```tsx
import { UserMenu } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `name` (obrigatória) | `string` | — | Nome da pessoa: as iniciais do avatar, o cabeçalho do menu e o nome acessível do gatilho. |
| `email` | `string` | — | E-mail da conta: a linha de apoio do cabeçalho e do gatilho `person`. |
| `description` | `ReactNode` | — | A linha de apoio no lugar do e-mail (o cargo, a organização atual). |
| `src` | `string` | — | URL da foto. Sem ela, as iniciais do `name`. |
| `color` | `KitColor` | `"neutral"` | Tom do fundo das iniciais. Padrão: `"neutral"`. |
| `actions` (obrigatória) | `ReadonlyArray<ActionConfig>` | — | As ações da conta, na forma de toda ação do kit (`ActionConfig`): `href` vira link, `confirm` pergunta, `dialog` abre o diálogo, `onSelect` assíncrono fica em andamento. As `destructive` (sair da conta) vão para o fim, separadas. |
| `sections` | `ReadonlyArray<UserMenuSection>` | — | Grupos de ações antes das `actions`, cada um com título opcional: as organizações para trocar, os atalhos de ajuda. @example sections={[{ id: "orgs", label: "Organizações", actions: orgs.map(toAction) }]} |
| `children` | `ReactNode` | — | Conteúdo próprio entre o cabeçalho e as ações: o plano da conta, o uso do mês. Não é item de menu: as setas pulam por ele, então ação que a pessoa precisa alcançar vai em `actions` ou `sections`. |
| `trigger` | `UserMenuTrigger` | `"avatar"` | A forma do gatilho. `avatar` (padrão): só o avatar, para o canto da `AppBar`. `person`: avatar, nome e linha de apoio na largura do contêiner, para o rodapé da barra lateral. |
| `collapsed` | `boolean` | `false` | Com `trigger="person"`, recolhe o gatilho para só o avatar: o rail recolhido da `Drawer` (`footer={({ collapsed }) => <UserMenu collapsed={collapsed} … />}`). |
| `size` | `"sm" \| "md"` | `"md"` | Lado do avatar do gatilho: `sm` 32px ou `md` 40px. O alvo de toque fica em 44px nos dois. |
| `label` | `string` | — | Nome acessível do gatilho. No avatar, o padrão é o `accountOf` das mensagens ("Conta de Renata Souza"). No `trigger="person"`, o nome à vista já nomeia o botão, e o `label` passa por cima dele: inclua o nome da pessoa no texto. |
| `open` | `boolean` | — | Menu aberto (controlado). Sem ele, o menu guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão: `false`. |
| `itemProps` | `ActionItemPropsFn` | — | Props do elemento de cada item (`ActionItemPropsFn`), como no `ActionMenu`. |
| `className` | `string` | — | Classes do gatilho. |
| `classNames` | `ClassNames<UserMenuPart>` | — | Classes por parte (`userMenuParts`); somam às do kit e às dos padrões. |
| `slots` | `Slots<{ header: UserMenuHeaderVars; }>` | — | Conteúdo das partes. `header` em função recebe `{ name, description }` e o padrão (`renderDefault`); `null` tira o cabeçalho. |
| `slotProps` | `SlotProps<UserMenuSlotProps>` | — | Props das subpeças (`UserMenuSlotProps`): `popup`, `avatar` e `header`. |
| `ref` | `Ref<HTMLButtonElement>` | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (o gatilho, um item escolhido, Esc, clique fora). |

### Slots

- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<UserMenuHeaderVars>`

### Partes

- `className`
  - `data-trigger` (`"avatar" | "person"`): A forma do gatilho em vigor (`trigger`; `avatar` também com `collapsed`).
  - `data-popup-open`: O menu está aberto (vem do Base UI).
- `classNames.popup`
- `classNames.header`
- `classNames.content`
- `classNames.sectionLabel`
- `classNames.item`
  - `data-variant` (`"default" | "destructive"`): `destructive`: a ação apaga ou interrompe (sair da conta); `default`: as demais.
  - `data-disabled`: A ação não roda: `disabled` (com ou sem motivo) ou `loading`.
- `classNames.icon`
- `classNames.reason`
- `classNames.separator`

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ActionItemPropsFn](https://geminexus.github.io/Reactify/api/tipos/ActionItemPropsFn.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [UserMenuHeaderVars](https://geminexus.github.io/Reactify/api/tipos/UserMenuHeaderVars.md), [UserMenuPart](https://geminexus.github.io/Reactify/api/tipos/UserMenuPart.md), [UserMenuSection](https://geminexus.github.io/Reactify/api/tipos/UserMenuSection.md), [UserMenuSlotProps](https://geminexus.github.io/Reactify/api/tipos/UserMenuSlotProps.md), [UserMenuTrigger](https://geminexus.github.io/Reactify/api/tipos/UserMenuTrigger.md).

## Anatomia

- `className`: Raiz
- `classNames.popup`: Caixa do menu
- `classNames.header`: Pessoa (cabeçalho)
- `classNames.content`: Conteúdo próprio (children)
- `classNames.sectionLabel`: Título da seção
- `classNames.item`: Item
- `classNames.icon`: Ícone do item
- `classNames.reason`: Motivo do item desabilitado
- `classNames.separator`: Fio entre os grupos

## Guia

### Props

#### Na barra do topo

O padrão: o avatar nas `actions` da `AppBar`. O menu abre com a pessoa no topo e as `actions` embaixo, na forma de toda ação do kit (`ActionConfig`): `href` vira link de verdade, `disabled` em texto mostra o motivo, `confirm` pergunta antes, `dialog` abre o diálogo do kit e o `onSelect` assíncrono deixa o item em andamento. A `destructive` (sair) vai para o fim, separada. O nome acessível do gatilho sai das mensagens ("Conta de Renata Souza"); `label` o troca.

```tsx title="na-barra.tsx"
import { AppBar, Badge, Button, UserMenu } from "@geminexus/reactify";
import { BellIcon, StoreIcon } from "lucide-react";

import { account, accountActions } from "./conta";

function AccountInAppBar() {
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
```

```tsx title="conta.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import { CreditCardIcon, LifeBuoyIcon, LogOutIcon, SettingsIcon, UserIcon } from "lucide-react";

export const account = {
  name: "Renata Souza",
  email: "renata@lojaaurora.com.br",
};

// As ações da conta, na forma de toda ação do kit: `href` vira link, a
// destrutiva vai para o fim e `confirm` pergunta antes de sair.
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
```

#### A pessoa inteira no gatilho

`trigger="person"` mostra avatar, nome e linha de apoio na largura do contêiner, com a seta de abrir: é a forma do pé da barra lateral, e o menu abre para cima (`slotProps.popup` troca o lado e o alinhamento). `description` põe outra linha de apoio no lugar do e-mail. `sections` são grupos de ações antes das `actions`, com título opcional: aqui, as lojas para trocar, com o ✓ na que está em uso.

```tsx title="organizacoes.tsx"
import { UserMenu, toast } from "@geminexus/reactify";
import { CheckIcon, PlusIcon, StoreIcon } from "lucide-react";
import { useState } from "react";

import { account, accountActions } from "./conta";

const stores = [
  { id: "aurora", name: "Loja Aurora" },
  { id: "serra", name: "Empório Serra Azul" },
  { id: "vila", name: "Mercearia Vila Rica" },
];

function SwitchStore() {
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
                id: `store-${item.id}`,
                label: item.name,
                // A loja em uso leva o ✓; as outras, o ícone de loja.
                icon: item.id === current ? <CheckIcon aria-hidden /> : <StoreIcon aria-hidden />,
                onSelect: () => {
                  setCurrent(item.id);
                  toast(`Agora você está em ${item.name}`);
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
```

```tsx title="conta.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import { CreditCardIcon, LifeBuoyIcon, LogOutIcon, SettingsIcon, UserIcon } from "lucide-react";

export const account = {
  name: "Renata Souza",
  email: "renata@lojaaurora.com.br",
};

// As ações da conta, na forma de toda ação do kit: `href` vira link, a
// destrutiva vai para o fim e `confirm` pergunta antes de sair.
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
```

#### Conteúdo próprio e tema

O `children` fica entre a pessoa e as ações: o plano, o uso do mês. Ele não é item de menu, e as setas pulam por ele; o que a pessoa aciona vai em `actions` ou `sections`. A troca de tema, por isso, entra como uma ação que lê o `useTheme()`.

```tsx title="plano-e-tema.tsx"
import { Chip, Progress, UserMenu, useTheme } from "@geminexus/reactify";
import { MoonIcon, SunIcon } from "lucide-react";

import { account, accountActions } from "./conta";

function PlanAndTheme() {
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
        {/* O `children` fica entre a pessoa e as ações: o plano e o uso do mês.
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
```

```tsx title="conta.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import { CreditCardIcon, LifeBuoyIcon, LogOutIcon, SettingsIcon, UserIcon } from "lucide-react";

export const account = {
  name: "Renata Souza",
  email: "renata@lojaaurora.com.br",
};

// As ações da conta, na forma de toda ação do kit: `href` vira link, a
// destrutiva vai para o fim e `confirm` pergunta antes de sair.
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
```

### Exemplos

#### No pé da barra lateral, com rail

O `footer` da `Drawer` recebe `{ collapsed }`: repasse-o ao `UserMenu` e, no rail recolhido, o gatilho fica só com o avatar; expandido, mostra o nome e o e-mail. Passe o mouse na barra lateral e abra a conta.

```tsx title="no-rodape.tsx"
import {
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

function AccountInDrawerFooter() {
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
            // No pé da barra lateral, a pessoa inteira é o gatilho; no rail
            // recolhido, `collapsed` deixa só o avatar. O menu abre para cima.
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
```

```tsx title="conta.tsx"
import { toast, type ActionConfig } from "@geminexus/reactify";
import { CreditCardIcon, LifeBuoyIcon, LogOutIcon, SettingsIcon, UserIcon } from "lucide-react";

export const account = {
  name: "Renata Souza",
  email: "renata@lojaaurora.com.br",
};

// As ações da conta, na forma de toda ação do kit: `href` vira link, a
// destrutiva vai para o fim e `confirm` pergunta antes de sair.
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
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Enter` `Espaço` | No gatilho, abre o menu; no item, roda a ação. |
| `↑` `↓` | Anda pelos itens, pulando o cabeçalho e o conteúdo próprio. |
| `Esc` | Fecha o menu e devolve o foco ao gatilho. |

- O gatilho é um botão com o nome da conta (“Conta de Renata Souza”), o estado de aberto e o papel de menu. O alvo de toque tem 44px mesmo com o avatar de 32px.
- Cada seção com título é um grupo nomeado por ele; o item desabilitado com motivo o traz na descrição acessível.
- A confirmação e o diálogo de uma ação abrem depois de o menu fechar, e o foco volta ao gatilho ao fim.

## Quando usar e quando não usar

Use para a conta de quem está logado: o canto da `AppBar` ou o pé da barra lateral, com perfil, configurações, troca de organização e sair.

- Ações de um item qualquer (uma linha, um cartão): use o **ActionMenu**.
- Só mostrar uma pessoa, sem menu: use a **Person**.
- A navegação do app não vai aqui: ela é da `Drawer` e da `BottomNav`.

## Veja também

- [Person](https://geminexus.github.io/Reactify/componentes/person.md)
- [ActionMenu](https://geminexus.github.io/Reactify/componentes/action-menu.md)
- [AppBar](https://geminexus.github.io/Reactify/componentes/app-bar.md)
- [Drawer](https://geminexus.github.io/Reactify/componentes/drawer.md)
