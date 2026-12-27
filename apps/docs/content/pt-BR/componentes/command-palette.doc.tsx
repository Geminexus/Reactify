import { Button, CommandPalette, type CommandPaletteProps } from "@geminexus/reactify";
import { PrinterIcon, SearchIcon, SendIcon, ShoppingCartIcon } from "lucide-react";
import type { ReactNode } from "react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import buscaGlobal from "../../../examples/command-palette/busca-global.example.tsx?raw";
import buscaNoServidor from "../../../examples/command-palette/busca-no-servidor.example.tsx?raw";
import clientes from "../../../examples/command-palette/clientes.ts?raw";
import { commands } from "../../../examples/command-palette/comandos";
import commandsSource from "../../../examples/command-palette/comandos.tsx?raw";
import descricaoEMotivo from "../../../examples/command-palette/descricao-e-motivo.example.tsx?raw";
import porBotao from "../../../examples/command-palette/por-botao.example.tsx?raw";
import recentes from "../../../examples/command-palette/recentes.example.tsx?raw";

// A miniatura desenha a paleta parada, sem diálogo nem campo de verdade: o
// cartão do catálogo já é um link, e a paleta viva abriria um diálogo modal.
function LinhaDaMiniatura({
  icon,
  label,
  keys,
  active = false,
}: {
  icon: ReactNode;
  label: string;
  keys?: string[];
  active?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-ui ${active ? "bg-accent text-foreground" : "text-muted-foreground"}`}
    >
      <span className="[&_svg]:size-4">{icon}</span>
      <span className="flex-1">{label}</span>
      {keys?.map((key) => (
        <kbd key={key} className="rounded-xs border border-border px-1 font-mono text-meta">
          {key}
        </kbd>
      ))}
    </div>
  );
}

// O Uso abre a paleta pelo botão; o atalho fica com a busca do site.
function PaletaDoUso(props: Pick<CommandPaletteProps, "closeOnSelect" | "loading">) {
  return (
    <CommandPalette
      {...props}
      groups={commands}
      shortcut={false}
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<SearchIcon aria-hidden />}>
          Buscar ação
        </Button>
      }
    />
  );
}

export default defineComponentDoc({
  name: "CommandPalette",
  slug: "command-palette",
  category: "navegacao",
  summary:
    "Busca e executa ações de qualquer ponto do app, com Ctrl+K (⌘K). Filtra por rótulo e sinônimos, mostra os recentes e busca no servidor.",
  thumbnail: (
    <div className="flex w-80 flex-col gap-1 rounded-lg border border-border bg-popover p-2 shadow-lg">
      <div className="flex items-center gap-2 rounded-sm border border-input px-2.5 py-2 text-ui text-muted-foreground">
        <SearchIcon aria-hidden className="size-4" />
        Buscar ação…
      </div>
      <p className="px-2.5 pt-1 text-caption uppercase text-muted-foreground">Pedidos</p>
      <LinhaDaMiniatura
        active
        icon={<ShoppingCartIcon aria-hidden />}
        label="Criar pedido"
        keys={["Ctrl", "Shift", "N"]}
      />
      <LinhaDaMiniatura icon={<SendIcon aria-hidden />} label="Despachar pedidos" />
      <LinhaDaMiniatura
        icon={<PrinterIcon aria-hidden />}
        label="Imprimir etiquetas"
        keys={["Ctrl", "P"]}
      />
    </div>
  ),
  thumbnailScale: 0.6,
  usage: {
    component: PaletaDoUso,
    codeProps: {
      groups: "commands",
      trigger: '<Button variant="outlined" color="neutral">Buscar ação</Button>',
    },
    controls: [
      { prop: "closeOnSelect", kind: "switch", initial: true },
      { prop: "loading", kind: "switch" },
    ],
  },
  api: ["CommandPalette"],
  guide: {
    props: [
      {
        title: "Abrir por botão",
        text: "O `trigger` abre a paleta, e o foco volta a ele ao fechar. A paleta guarda o próprio estado (aberta e busca): o app não precisa de `useState`. O atalho Ctrl+K (⌘K) vem ligado; aqui ele fica com a busca do site (`shortcut={false}`).",
        example: exampleRef("command-palette-por-botao", {
          "por-botao.tsx": porBotao,
          "comandos.tsx": commandsSource,
        }),
      },
      {
        title: "Descrição, sinônimos e motivo",
        text: 'Cada comando é uma `ActionConfig`. `description` é a segunda linha e entra na busca; `keywords` são sinônimos nunca mostrados ("apagar" acha Excluir). O `disabled` com texto mostra o motivo no lugar da descrição, e o `confirm` pergunta antes de rodar. O `onSelect` que devolve uma promessa deixa o comando em andamento até ela terminar e, se rejeitar, o kit avisa o erro (`successMessage` avisa o fim bom). O `destructive` pinta o comando no tom de erro e o leva para o fim do grupo (e dos Recentes). Com o `label` em nó, o `textValue` é o texto da busca e o nome do comando; o título do grupo também aceita nó. `itemProps` põe eventos e `data-*` em cada comando, `slotProps.listItem` ajusta o conteúdo dele, `slots.item` o troca (com `renderDefault`), e props nativas e `ref` vão ao quadro do diálogo. Busque "boleto" ou "apagar".',
        example: exampleRef("command-palette-descricao-e-motivo", {
          "descricao-e-motivo.tsx": descricaoEMotivo,
        }),
      },
      {
        title: "Recentes",
        text: "`recent` recebe os ids do mais novo ao mais antigo: eles vão ao grupo Recentes, no topo, e saem do grupo de origem. Execute um comando e abra de novo.",
        example: exampleRef("command-palette-recentes", {
          "recentes.tsx": recentes,
          "comandos.tsx": commandsSource,
        }),
      },
    ],
    events: [
      {
        title: "onSearchChange e busca no servidor",
        text: "Com `filter={false}`, a paleta mostra os grupos como vieram, e o app busca a cada tecla no `onSearchChange`. `loading` troca a lista por um esqueleto que anuncia Carregando, e o “nenhuma ação encontrada” espera. Busque “sao paulo”.",
        example: exampleRef("command-palette-busca-no-servidor", {
          "busca-no-servidor.tsx": buscaNoServidor,
          "clientes.ts": clientes,
        }),
      },
    ],
    examples: [
      {
        title: "Busca global do app",
        text: "A paleta na barra do app, com o atalho ligado: clique no quadro e aperte Ctrl+K. O grupo Ir para leva às páginas por `href`, pelo `linkRenderer` do `KitProvider`, e a página aberta sai da lista (`show`).",
        example: exampleRef(
          "command-palette-busca-global",
          { "busca-global.tsx": buscaGlobal, "comandos.tsx": commandsSource },
          { layout: "app", height: "content" },
        ),
      },
    ],
  },
  a11y: {
    keys: [
      {
        keys: ["Ctrl", "K"],
        action: "Abre e fecha a paleta (⌘K no Mac), também num campo de texto.",
      },
      { keys: ["↑", "↓"], action: "Passa de comando em comando." },
      { keys: ["Enter"], action: "Executa o comando ativo e fecha a paleta." },
      { keys: ["Esc"], action: "Fecha a paleta; o foco volta para onde estava." },
    ],
    notes: [
      "A paleta é um diálogo modal; a busca é um `combobox` ligado à lista de opções.",
      "O comando desabilitado com motivo lê o motivo como descrição.",
      "O carregando é anunciado (“Carregando”).",
      "No celular, a caixa fica no alto da tela, longe do teclado virtual.",
    ],
  },
  related: ["ActionMenu", "Dialog"],
  whenToUse:
    "Use para dar acesso rápido a ações e páginas de um app com muitas telas.\n\n- Para as ações de um item, use o **ActionMenu**.\n- A paleta não substitui a navegação visível: ela é um atalho.",
});
