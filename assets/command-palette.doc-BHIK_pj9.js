import{t as e}from"./button-CXMxEZHT.js";import{t}from"./command-palette-GeJFgpZv.js";import{t as n}from"./printer-BNYrezyu.js";import{q as r}from"./i18n-By0H2G2G.js";import{t as i}from"./send-CDvCZq3u.js";import{t as a}from"./shopping-cart-TQcOZMhC.js";import{r as o,t as s}from"./define-C6gg7Qwt.js";import{t as c}from"./comandos-CmXDS_w1.js";import{Nn as l}from"./base-ui-DhyQ_J3G.js";var u=`import {
  AppBar,
  Button,
  CommandPalette,
  KitProvider,
  Page,
  type CommandGroupConfig,
  type LinkRenderer,
} from "@geminexus/reactify";
import {
  FileTextIcon,
  HouseIcon,
  PackageIcon,
  SearchIcon,
  StoreIcon,
  TruckIcon,
} from "lucide-react";
import { useCallback, useState } from "react";

import { commands } from "./comandos";

const pages = [
  { href: "/inicio", title: "Início", icon: <HouseIcon aria-hidden /> },
  { href: "/pedidos", title: "Pedidos", icon: <PackageIcon aria-hidden /> },
  { href: "/entregas", title: "Entregas", icon: <TruckIcon aria-hidden /> },
  { href: "/faturas", title: "Faturas", icon: <FileTextIcon aria-hidden /> },
];

export default function GlobalSearch() {
  // A rota do app; no seu app, ela vem do router.
  const [path, setPath] = useState("/pedidos");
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
  // #region grupos
  const goTo: CommandGroupConfig = {
    id: "ir-para",
    label: "Ir para",
    items: pages.map((page) => ({
      id: page.href,
      label: page.title,
      icon: page.icon,
      href: page.href,
      // A página aberta sai da lista: não há para onde ir.
      show: page.href !== path,
    })),
  };
  // #endregion
  const current = pages.find((page) => page.href === path);
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <div className="flex h-full flex-col">
        <AppBar
          brand={
            <span className="flex items-center gap-2 text-ui font-semibold">
              <StoreIcon aria-hidden className="size-5 text-primary" />
              Loja Aurora
            </span>
          }
          actions={
            // #region palette
            <CommandPalette
              groups={[goTo, ...commands]}
              trigger={
                <Button variant="outlined" color="neutral" prependIcon={<SearchIcon aria-hidden />}>
                  Buscar
                </Button>
              }
            />
            // #endregion
          }
        />
        <Page
          title={current?.title}
          description="Ctrl+K (⌘K no Mac) abre a busca de qualquer ponto."
        >
          <p className="text-meta text-muted-foreground">
            Rota: <code className="font-mono">{path}</code>
          </p>
        </Page>
      </div>
    </KitProvider>
  );
}
`,d=`import { Button, CommandPalette, toast } from "@geminexus/reactify";
import { UserIcon } from "lucide-react";
import { useRef, useState } from "react";

import { searchCustomers, customers } from "./clientes";

export default function ServerSearch() {
  const [matches, setMatches] = useState(customers);
  const [searching, setSearching] = useState(false);
  // Só a última busca vale: a resposta de uma busca antiga é ignorada.
  const latest = useRef("");
  // #region servidor
  const search = async (query: string) => {
    latest.current = query;
    setSearching(true);
    const result = await searchCustomers(query);
    if (latest.current !== query) return;
    setMatches(result);
    setSearching(false);
  };
  // #endregion
  return (
    <CommandPalette
      shortcut={false}
      placeholder="Buscar cliente…"
      trigger={<Button variant="outlined">Buscar cliente</Button>}
      // #region props
      filter={false}
      loading={searching}
      onSearchChange={search}
      // #endregion
      groups={[
        {
          id: "clientes",
          label: "Clientes",
          items: matches.map((customer) => ({
            id: customer.id,
            label: customer.name,
            description: customer.city,
            icon: <UserIcon aria-hidden />,
            onSelect: () => toast(\`Ficha de \${customer.name}\`),
          })),
        },
      ]}
    />
  );
}
`,f=`// Os clientes da loja, como o servidor os devolveria.
export const customers = [
  { id: "ana", name: "Ana Beatriz Costa", city: "Campinas, SP" },
  { id: "bruno", name: "Bruno Almeida", city: "Belo Horizonte, MG" },
  { id: "carla", name: "Carla Mendes Ribeiro", city: "Recife, PE" },
  { id: "diego", name: "Diego Fernandes", city: "Porto Alegre, RS" },
  { id: "elisa", name: "Elisa Nogueira", city: "Curitiba, PR" },
  { id: "fabio", name: "Fábio Souza", city: "Salvador, BA" },
  { id: "mariana", name: "Mariana Araújo", city: "São Paulo, SP" },
];

/** Sem caixa nem acento, como o banco de verdade faria. */
const normalized = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\\p{Diacritic}/gu, "")
    .toLowerCase();

/** A busca no "servidor": leva 600 ms e devolve os clientes que casam. */
export function searchCustomers(query: string) {
  return new Promise<typeof customers>((resolve) =>
    setTimeout(
      () =>
        resolve(
          customers.filter((customer) =>
            normalized(\`\${customer.name} \${customer.city}\`).includes(normalized(query.trim())),
          ),
        ),
      600,
    ),
  );
}
`,p=`import { toast, type CommandGroupConfig } from "@geminexus/reactify";
import {
  FilePlusIcon,
  PrinterIcon,
  SendIcon,
  SettingsIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";

// Os comandos da loja, em grupos. O atalho só aparece: quem o escuta é o app.
export const commands: CommandGroupConfig[] = [
  {
    id: "pedidos",
    label: "Pedidos",
    items: [
      {
        id: "criar-pedido",
        label: "Criar pedido",
        icon: <ShoppingCartIcon aria-hidden />,
        shortcut: ["Ctrl", "Shift", "N"],
        keywords: ["novo", "adicionar"],
        onSelect: () => toast("Pedido #4822 criado como rascunho"),
      },
      {
        id: "despachar",
        label: "Despachar pedidos separados",
        icon: <SendIcon aria-hidden />,
        onSelect: () => toast.success("6 pedidos despachados"),
      },
      {
        id: "imprimir",
        label: "Imprimir etiquetas",
        icon: <PrinterIcon aria-hidden />,
        shortcut: ["Ctrl", "P"],
        onSelect: () => toast("Etiquetas enviadas à impressora"),
      },
    ],
  },
  {
    id: "loja",
    label: "Loja",
    items: [
      {
        id: "importar",
        label: "Importar produtos",
        icon: <FilePlusIcon aria-hidden />,
        keywords: ["planilha", "csv", "upload"],
        onSelect: () => toast("Escolha a planilha de produtos"),
      },
      {
        id: "equipe",
        label: "Gerenciar equipe",
        icon: <UsersIcon aria-hidden />,
        onSelect: () => toast("Equipe: 4 pessoas"),
      },
      {
        id: "configuracoes",
        label: "Abrir configurações",
        icon: <SettingsIcon aria-hidden />,
        shortcut: ["Ctrl", ","],
        keywords: ["preferências", "ajustes"],
        onSelect: () => toast("Configurações da loja"),
      },
    ],
  },
];
`,m=`import { Button, CommandPalette, toast } from "@geminexus/reactify";
import { CopyIcon, FileTextIcon, ReceiptIcon, Trash2Icon } from "lucide-react";

export default function DescriptionAndReason() {
  return (
    <CommandPalette
      shortcut={false}
      placeholder="Buscar ação na fatura…"
      trigger={<Button variant="outlined">Ações da fatura FAT-0931</Button>}
      groups={[
        {
          id: "fatura",
          label: "Fatura FAT-0931",
          items: [
            {
              id: "segunda-via",
              label: "Emitir segunda via",
              description: "Boleto novo com vencimento em 3 dias úteis",
              icon: <ReceiptIcon aria-hidden />,
              keywords: ["boleto", "reemitir"],
              onSelect: () => toast.success("Segunda via enviada ao cliente"),
            },
            {
              id: "duplicar",
              label: "Duplicar fatura",
              description: "Copia os itens para uma fatura em rascunho",
              icon: <CopyIcon aria-hidden />,
              onSelect: () => toast("Fatura FAT-0954 criada como rascunho"),
            },
            {
              id: "nota",
              label: "Emitir nota fiscal",
              icon: <FileTextIcon aria-hidden />,
              // Com motivo, a segunda linha diz por que não dá.
              disabled: "A nota sai depois que o pagamento cair.",
              onSelect: () => {},
            },
            {
              id: "excluir",
              label: "Excluir fatura",
              icon: <Trash2Icon aria-hidden />,
              destructive: true,
              keywords: ["apagar", "remover"],
              confirm: {
                title: "Excluir a fatura FAT-0931?",
                description: "Os itens e o histórico de cobrança se perdem.",
              },
              onSelect: () => toast("Fatura FAT-0931 excluída"),
            },
          ],
        },
      ]}
    />
  );
}
`,h=`import { Button, CommandPalette } from "@geminexus/reactify";
import { SearchIcon } from "lucide-react";

import { commands } from "./comandos";

export default function ByButton() {
  return (
    // #region trigger
    <CommandPalette
      groups={commands}
      // O atalho Ctrl+K fica com a busca do site; no seu app, deixe ligado.
      shortcut={false}
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<SearchIcon aria-hidden />}>
          Buscar ação
        </Button>
      }
    />
    // #endregion
  );
}
`,g=`import { Button, CommandPalette } from "@geminexus/reactify";
import { useState } from "react";

import { commands } from "./comandos";

export default function RecentCommands() {
  // #region recentes
  // Do mais novo ao mais antigo; cada comando escolhido vai para o topo.
  const [recent, setRecent] = useState(["imprimir", "configuracoes"]);
  const remember = (id: string) =>
    setRecent((current) => [id, ...current.filter((other) => other !== id)].slice(0, 3));
  // #endregion
  return (
    <CommandPalette
      shortcut={false}
      recent={recent}
      groups={commands.map((group) => ({
        ...group,
        items: group.items.map((item) =>
          item.href === undefined
            ? {
                ...item,
                onSelect: () => {
                  item.onSelect?.();
                  remember(item.id);
                },
              }
            : item,
        ),
      }))}
      trigger={<Button variant="outlined">Abrir a paleta</Button>}
    />
  );
}
`,_=l();function v({icon:e,label:t,keys:n,active:r=!1}){return(0,_.jsxs)(`div`,{className:`flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-ui ${r?`bg-accent text-foreground`:`text-muted-foreground`}`,children:[(0,_.jsx)(`span`,{className:`[&_svg]:size-4`,children:e}),(0,_.jsx)(`span`,{className:`flex-1`,children:t}),n?.map(e=>(0,_.jsx)(`kbd`,{className:`rounded-xs border border-border px-1 font-mono text-meta`,children:e},e))]})}function y(n){return(0,_.jsx)(t,{...n,groups:c,shortcut:!1,trigger:(0,_.jsx)(e,{variant:`outlined`,color:`neutral`,prependIcon:(0,_.jsx)(r,{"aria-hidden":!0}),children:`Buscar ação`})})}var b=s({name:`CommandPalette`,slug:`command-palette`,category:`navegacao`,summary:`Busca e executa ações de qualquer ponto do app, com Ctrl+K (⌘K). Filtra por rótulo e sinônimos, mostra os recentes e busca no servidor.`,thumbnail:(0,_.jsxs)(`div`,{className:`flex w-80 flex-col gap-1 rounded-lg border border-border bg-popover p-2 shadow-lg`,children:[(0,_.jsxs)(`div`,{className:`flex items-center gap-2 rounded-sm border border-input px-2.5 py-2 text-ui text-muted-foreground`,children:[(0,_.jsx)(r,{"aria-hidden":!0,className:`size-4`}),`Buscar ação…`]}),(0,_.jsx)(`p`,{className:`px-2.5 pt-1 text-caption uppercase text-muted-foreground`,children:`Pedidos`}),(0,_.jsx)(v,{active:!0,icon:(0,_.jsx)(a,{"aria-hidden":!0}),label:`Criar pedido`,keys:[`Ctrl`,`Shift`,`N`]}),(0,_.jsx)(v,{icon:(0,_.jsx)(i,{"aria-hidden":!0}),label:`Despachar pedidos`}),(0,_.jsx)(v,{icon:(0,_.jsx)(n,{"aria-hidden":!0}),label:`Imprimir etiquetas`,keys:[`Ctrl`,`P`]})]}),thumbnailScale:.6,usage:{component:y,codeProps:{groups:`commands`,trigger:`<Button variant="outlined" color="neutral">Buscar ação</Button>`},controls:[{prop:`closeOnSelect`,kind:`switch`,initial:!0},{prop:`loading`,kind:`switch`}]},api:[`CommandPalette`],guide:{props:[{title:`Abrir por botão`,text:"O `trigger` abre a paleta, e o foco volta a ele ao fechar. A paleta guarda o próprio estado (aberta e busca): o app não precisa de `useState`. O atalho Ctrl+K (⌘K) vem ligado; aqui ele fica com a busca do site (`shortcut={false}`).",example:o(`command-palette-por-botao`,{"por-botao.tsx":h,"comandos.tsx":p})},{title:`Descrição, sinônimos e motivo`,text:'Cada comando é uma `ActionConfig`. `description` é a segunda linha e entra na busca; `keywords` são sinônimos nunca mostrados ("apagar" acha Excluir). O `disabled` com texto mostra o motivo no lugar da descrição, e o `confirm` pergunta antes de rodar. O `onSelect` que devolve uma promessa deixa o comando em andamento até ela terminar e, se rejeitar, o kit avisa o erro (`successMessage` avisa o fim bom). O `destructive` pinta o comando no tom de erro e o leva para o fim do grupo (e dos Recentes). Com o `label` em nó, o `textValue` é o texto da busca e o nome do comando; o título do grupo também aceita nó. `itemProps` põe eventos e `data-*` em cada comando, `slotProps.listItem` ajusta o conteúdo dele, `slots.item` o troca (com `renderDefault`), e props nativas e `ref` vão ao quadro do diálogo. Busque "boleto" ou "apagar".',example:o(`command-palette-descricao-e-motivo`,{"descricao-e-motivo.tsx":m})},{title:`Recentes`,text:"`recent` recebe os ids do mais novo ao mais antigo: eles vão ao grupo Recentes, no topo, e saem do grupo de origem. Execute um comando e abra de novo.",example:o(`command-palette-recentes`,{"recentes.tsx":g,"comandos.tsx":p})}],events:[{title:`onSearchChange e busca no servidor`,text:"Com `filter={false}`, a paleta mostra os grupos como vieram, e o app busca a cada tecla no `onSearchChange`. `loading` troca a lista por um esqueleto que anuncia Carregando, e o “nenhuma ação encontrada” espera. Busque “sao paulo”.",example:o(`command-palette-busca-no-servidor`,{"busca-no-servidor.tsx":d,"clientes.ts":f})}],examples:[{title:`Busca global do app`,text:"A paleta na barra do app, com o atalho ligado: clique no quadro e aperte Ctrl+K. O grupo Ir para leva às páginas por `href`, pelo `linkRenderer` do `KitProvider`, e a página aberta sai da lista (`show`).",example:o(`command-palette-busca-global`,{"busca-global.tsx":u,"comandos.tsx":p},{layout:`app`,height:`content`})}]},a11y:{keys:[{keys:[`Ctrl`,`K`],action:`Abre e fecha a paleta (⌘K no Mac), também num campo de texto.`},{keys:[`↑`,`↓`],action:`Passa de comando em comando.`},{keys:[`Enter`],action:`Executa o comando ativo e fecha a paleta.`},{keys:[`Esc`],action:`Fecha a paleta; o foco volta para onde estava.`}],notes:["A paleta é um diálogo modal; a busca é um `combobox` ligado à lista de opções.",`O comando desabilitado com motivo lê o motivo como descrição.`,`O carregando é anunciado (“Carregando”).`,`No celular, a caixa fica no alto da tela, longe do teclado virtual.`]},related:[`ActionMenu`,`Dialog`],whenToUse:`Use para dar acesso rápido a ações e páginas de um app com muitas telas.

- Para as ações de um item, use o **ActionMenu**.
- A paleta não substitui a navegação visível: ela é um atalho.`});export{b as default};