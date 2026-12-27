import {
  UserMenu,
  userMenuParts,
  type ActionConfig,
  type UserMenuProps,
} from "@geminexus/reactify";
import { LogOutIcon, SettingsIcon, UserIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import conta from "../../../examples/user-menu/conta.tsx?raw";
import naBarra from "../../../examples/user-menu/na-barra.example.tsx?raw";
import noRodape from "../../../examples/user-menu/no-rodape.example.tsx?raw";
import organizacoes from "../../../examples/user-menu/organizacoes.example.tsx?raw";
import planoETema from "../../../examples/user-menu/plano-e-tema.example.tsx?raw";

const actions: ActionConfig[] = [
  { id: "profile", label: "Meu perfil", icon: <UserIcon aria-hidden />, href: "#perfil" },
  {
    id: "settings",
    label: "Configurações",
    icon: <SettingsIcon aria-hidden />,
    href: "#configuracoes",
  },
  {
    id: "sign-out",
    label: "Sair",
    icon: <LogOutIcon aria-hidden />,
    destructive: true,
    onSelect: () => {},
  },
];

// O Uso desenha o menu da mesma conta; o código traz as props fixas e as dos controles.
function MenuDoUso(props: Omit<UserMenuProps, "name" | "email" | "actions">) {
  return (
    <div className="flex w-64 justify-center">
      <UserMenu
        {...props}
        name="Renata Souza"
        email="renata@lojaaurora.com.br"
        actions={actions}
        // No quadro do Uso, o menu abre para baixo nas duas formas.
        slotProps={{ popup: { side: "bottom" } }}
      />
    </div>
  );
}

export default defineComponentDoc({
  name: "UserMenu",
  slug: "user-menu",
  category: "casca",
  summary:
    "O menu da conta: o avatar (ou a pessoa inteira) abre a pessoa, as ações da conta e o sair. Para o canto da AppBar e o pé da barra lateral.",
  thumbnail: (
    <UserMenu
      trigger="person"
      name="Renata Souza"
      email="renata@lojaaurora.com.br"
      actions={actions}
      className="w-56"
    />
  ),
  usage: {
    component: MenuDoUso,
    codeProps: {
      name: '"Renata Souza"',
      email: '"renata@lojaaurora.com.br"',
      actions: "actions",
    },
    controls: [
      { prop: "trigger", kind: "segment", options: ["avatar", "person"] },
      { prop: "size", kind: "segment", options: ["sm", "md"] },
      {
        prop: "color",
        kind: "color",
        options: ["neutral", "primary", "success", "warning", "danger"],
        initial: "neutral",
      },
      { prop: "collapsed", kind: "switch" },
    ],
  },
  api: ["UserMenu"],
  anatomy: {
    parts: userMenuParts,
    labels: {
      popup: "Caixa do menu",
      header: "Pessoa (cabeçalho)",
      content: "Conteúdo próprio (children)",
      sectionLabel: "Título da seção",
      item: "Item",
      icon: "Ícone do item",
      reason: "Motivo do item desabilitado",
      separator: "Fio entre os grupos",
    },
    render: (classNames) => (
      <UserMenu
        name="Renata Souza"
        email="renata@lojaaurora.com.br"
        actions={actions}
        classNames={classNames}
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Na barra do topo",
        text: 'O padrão: o avatar nas `actions` da `AppBar`. O menu abre com a pessoa no topo e as `actions` embaixo, na forma de toda ação do kit (`ActionConfig`): `href` vira link de verdade, `disabled` em texto mostra o motivo, `confirm` pergunta antes, `dialog` abre o diálogo do kit e o `onSelect` assíncrono deixa o item em andamento. A `destructive` (sair) vai para o fim, separada. O nome acessível do gatilho sai das mensagens ("Conta de Renata Souza"); `label` o troca.',
        example: exampleRef("user-menu-na-barra", {
          "na-barra.tsx": naBarra,
          "conta.tsx": conta,
        }),
      },
      {
        title: "A pessoa inteira no gatilho",
        text: '`trigger="person"` mostra avatar, nome e linha de apoio na largura do contêiner, com a seta de abrir: é a forma do pé da barra lateral, e o menu abre para cima (`slotProps.popup` troca o lado e o alinhamento). `description` põe outra linha de apoio no lugar do e-mail. `sections` são grupos de ações antes das `actions`, com título opcional: aqui, as lojas para trocar, com o ✓ na que está em uso.',
        example: exampleRef("user-menu-organizacoes", {
          "organizacoes.tsx": organizacoes,
          "conta.tsx": conta,
        }),
      },
      {
        title: "Conteúdo próprio e tema",
        text: "O `children` fica entre a pessoa e as ações: o plano, o uso do mês. Ele não é item de menu, e as setas pulam por ele; o que a pessoa aciona vai em `actions` ou `sections`. A troca de tema, por isso, entra como uma ação que lê o `useTheme()`.",
        example: exampleRef("user-menu-plano-e-tema", {
          "plano-e-tema.tsx": planoETema,
          "conta.tsx": conta,
        }),
      },
    ],
    examples: [
      {
        title: "No pé da barra lateral, com rail",
        text: "O `footer` da `Drawer` recebe `{ collapsed }`: repasse-o ao `UserMenu` e, no rail recolhido, o gatilho fica só com o avatar; expandido, mostra o nome e o e-mail. Passe o mouse na barra lateral e abra a conta.",
        example: exampleRef(
          "user-menu-no-rodape",
          { "no-rodape.tsx": noRodape, "conta.tsx": conta },
          "app",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Enter", "Espaço"], action: "No gatilho, abre o menu; no item, roda a ação." },
      { keys: ["↑", "↓"], action: "Anda pelos itens, pulando o cabeçalho e o conteúdo próprio." },
      { keys: ["Esc"], action: "Fecha o menu e devolve o foco ao gatilho." },
    ],
    notes: [
      "O gatilho é um botão com o nome da conta (“Conta de Renata Souza”), o estado de aberto e o papel de menu. O alvo de toque tem 44px mesmo com o avatar de 32px.",
      "Cada seção com título é um grupo nomeado por ele; o item desabilitado com motivo o traz na descrição acessível.",
      "A confirmação e o diálogo de uma ação abrem depois de o menu fechar, e o foco volta ao gatilho ao fim.",
    ],
  },
  related: ["Person", "ActionMenu", "AppBar", "Drawer"],
  whenToUse:
    "Use para a conta de quem está logado: o canto da `AppBar` ou o pé da barra lateral, com perfil, configurações, troca de organização e sair.\n\n- Ações de um item qualquer (uma linha, um cartão): use o **ActionMenu**.\n- Só mostrar uma pessoa, sem menu: use a **Person**.\n- A navegação do app não vai aqui: ela é da `Drawer` e da `BottomNav`.",
});
