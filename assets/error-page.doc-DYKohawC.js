import{n as e,t}from"./error-page-DWShvtA8.js";import{t as n}from"./createLucideIcon-naoEriI5.js";import{r,t as i}from"./define-C6gg7Qwt.js";import{Nn as a}from"./base-ui-DhyQ_J3G.js";var o={name:`server-crash`,size:24,node:[[`path`,{d:`M6 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2`,key:`4b9dqc`}],[`path`,{d:`M6 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2`,key:`22nnkd`}],[`path`,{d:`M6 6h.01`,key:`1utrut`}],[`path`,{d:`M6 18h.01`,key:`uhywen`}],[`path`,{d:`m13 6-4 6h6l-4 6`,key:`14hqih`}]]};o.node;var s=n(o),c=`import { ErrorPage, Page } from "@geminexus/reactify";
import { Component, useState, type ReactNode } from "react";

// O limite de erro do app (ou o do roteador, com \`useRouteError()\`): entrega
// o erro capturado à \`ErrorPage\`, que lê o tipo e o detalhe dele.
class AppErrorBoundary extends Component<
  { children: ReactNode; onReset: () => void },
  { error: unknown }
> {
  state: { error: unknown } = { error: undefined };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  render() {
    if (this.state.error === undefined) return this.props.children;
    return (
      <ErrorPage
        error={this.state.error}
        code
        homeHref="#inicio"
        onRetry={() => {
          this.props.onReset();
          this.setState({ error: undefined });
        }}
      />
    );
  }
}

// O erro que a API devolveria: o status decide o tipo e o \`detail\`, a descrição.
const failures = {
  server: { status: 503, detail: "O serviço de faturas está fora do ar. Tente em alguns minutos." },
  forbidden: { status: 403, detail: "Só o financeiro abre as faturas deste cliente." },
};

function Invoices({ failure }: { failure: keyof typeof failures | null }) {
  // Lança no render, como uma tela que não conseguiu os dados.
  if (failure) throw Object.assign(new Error("Request failed"), failures[failure]);
  return null;
}

export default function CapturedError() {
  const [failure, setFailure] = useState<keyof typeof failures | null>(null);
  return (
    <AppErrorBoundary onReset={() => setFailure(null)}>
      <Page
        title="Faturas"
        description="Simule a resposta da API: a tela de erro sai do erro capturado."
        actions={[
          { id: "server", label: "Falhar com 503", onSelect: () => setFailure("server") },
          { id: "forbidden", label: "Falhar com 403", onSelect: () => setFailure("forbidden") },
        ]}
      >
        <Invoices failure={failure} />
      </Page>
    </AppErrorBoundary>
  );
}
`,l=`import { CopyButton, ErrorPage, Stack } from "@geminexus/reactify";

// Tentar de novo demora: a promessa do \`onRetry\` deixa o botão em andamento.
function reload() {
  return new Promise((resolve) => setTimeout(resolve, 1500));
}

export default function ServerFailure() {
  return (
    <ErrorPage status={500} code onRetry={reload} homeHref="#inicio">
      {/* O código do ocorrido, para a pessoa passar ao suporte. */}
      <Stack gap="xs" align="center">
        <span>Se continuar, informe este código ao suporte:</span>
        <Stack direction="horizontal" gap="xs" align="center">
          <code className="font-mono whitespace-nowrap text-foreground">REQ-7F3A-20418</code>
          <CopyButton value="REQ-7F3A-20418" aria-label="Copiar o código do ocorrido" size="sm" />
        </Stack>
      </Stack>
    </ErrorPage>
  );
}
`,u=`import { ErrorPage } from "@geminexus/reactify";

// A ilustração do app no lugar do ícone: decorativa, nas cores dos tokens,
// para valer no tema claro e no escuro.
function EmptyBox() {
  return (
    <svg viewBox="0 0 160 120" width="160" height="120" fill="none" aria-hidden>
      <ellipse cx="80" cy="106" rx="52" ry="6" className="fill-muted" />
      <path
        d="M36 44 80 28l44 16v40l-44 16-44-16V44Z"
        className="fill-card stroke-border"
        strokeWidth="2"
      />
      <path d="M36 44 80 60l44-16M80 60v40" className="stroke-border" strokeWidth="2" />
      <path d="m58 36 44 16v12" className="stroke-primary" strokeWidth="2" strokeLinecap="round" />
      <circle cx="118" cy="22" r="10" className="fill-primary/15 stroke-primary" strokeWidth="2" />
      <path d="M118 17v6m0 4v.5" className="stroke-primary" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function WithIllustration() {
  return (
    <ErrorPage
      status={404}
      media={<EmptyBox />}
      title="Este pedido não está mais aqui"
      description="O PED-1042 foi arquivado há mais de um ano. Os arquivados ficam na busca de pedidos."
      actions={[
        { label: "Buscar nos arquivados", href: "#arquivados" },
        { label: "Voltar aos pedidos", href: "#pedidos" },
      ]}
    />
  );
}
`,d=`import { KitProvider, Page, type LinkRenderer, type NavConfig } from "@geminexus/reactify";
import { FileTextIcon, HouseIcon, PackageIcon, StoreIcon, UsersIcon } from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação da loja de exemplo.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      { id: "inicio", label: "Início", icon: <HouseIcon aria-hidden />, href: "/inicio" },
      { id: "pedidos", label: "Pedidos", icon: <PackageIcon aria-hidden />, href: "/pedidos" },
      { id: "clientes", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
];

// As telas que o app conhece; qualquer outro endereço é o 404.
export const telas: Record<string, { titulo: string; resumo: string }> = {
  "/inicio": { titulo: "Início", resumo: "O resumo do dia da loja." },
  "/pedidos": { titulo: "Pedidos", resumo: "12 pedidos abertos, 3 para entregar hoje." },
  "/clientes": { titulo: "Clientes", resumo: "248 clientes ativos." },
  "/faturas": { titulo: "Faturas", resumo: "5 faturas vencem esta semana." },
};

export function Marca() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      Loja Aurora
    </span>
  );
}

export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho];
  return <Page title={tela.titulo} description={tela.resumo} />;
}

/** O roteador do exemplo: guarda o endereço e o entrega ao kit, sem sair da página. */
export function AppDeExemplo({
  inicial,
  children,
}: {
  inicial: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um \`linkRenderer\` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      {children(caminho)}
    </KitProvider>
  );
}
`,f=`import { Chip, ErrorPage } from "@geminexus/reactify";
import { ClockIcon } from "lucide-react";

function checkAgain() {
  return new Promise((resolve) => setTimeout(resolve, 1200));
}

// A manutenção programada diz até quando vai e onde acompanhar.
export default function Maintenance() {
  return (
    <ErrorPage
      status="maintenance"
      title="Voltamos às 6h"
      description="Estamos atualizando o estoque e as entregas. Os pedidos feitos até agora estão guardados."
      onRetry={checkAgain}
      homeHref={false}
    >
      <Chip variant="tonal" color="neutral" prependIcon={<ClockIcon aria-hidden />}>
        Previsão: hoje, das 2h às 6h
      </Chip>
    </ErrorPage>
  );
}
`,p=`import { AppBar, AppShell, Drawer, ErrorPage } from "@geminexus/reactify";

import { AppDeExemplo, Marca, Tela, navegacao, telas } from "./loja";

// Dentro da casca, a tela de erro ocupa o \`main\`: a navegação segue à vista
// e a pessoa sai dali por ela. O endereço que o app não conhece cai no 404.
export default function InsideShell() {
  return (
    <AppDeExemplo inicial="/relatorios/2019">
      {(caminho) => (
        <AppShell nav={navegacao} appBar={<AppBar brand={<Marca />} />} start={<Drawer />}>
          {caminho in telas ? (
            <Tela caminho={caminho} />
          ) : (
            <ErrorPage
              status={404}
              description="O relatório de 2019 saiu do ar. Os pedidos daquele ano continuam na lista."
              actions={[{ label: "Ver os pedidos", href: "/pedidos" }]}
            />
          )}
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
`,m=`import { Button, ErrorPage, Stack, TextField } from "@geminexus/reactify";
import { SearchIcon } from "lucide-react";
import { useState } from "react";

// A página que não existe: o número grande, a volta ao início e, abaixo, um
// atalho para a pessoa achar o que procurava sem recomeçar do zero.
export default function PageNotFound() {
  const [query, setQuery] = useState("");
  return (
    <ErrorPage status={404} code homeHref="#inicio">
      <Stack gap="md" align="center">
        <TextField
          label="Buscar na loja"
          labelPlacement="hidden"
          placeholder="Buscar pedidos, clientes, produtos"
          prependIcon={<SearchIcon aria-hidden />}
          value={query}
          onChange={(next) => setQuery(next ?? "")}
        />
        <Stack direction="horizontal" wrap gap="xs" justify="center">
          <Button variant="text" size="sm" href="#pedidos">
            Pedidos
          </Button>
          <Button variant="text" size="sm" href="#clientes">
            Clientes
          </Button>
          <Button variant="text" size="sm" href="#ajuda">
            Central de ajuda
          </Button>
        </Stack>
      </Stack>
    </ErrorPage>
  );
}
`,h=`import { ErrorPage } from "@geminexus/reactify";

// Pedir acesso demora: a promessa deixa o botão em andamento e o
// \`successMessage\` avisa quando o pedido saiu.
function requestAccess() {
  return new Promise((resolve) => setTimeout(resolve, 1200));
}

export default function NoAccess() {
  return (
    <ErrorPage
      status={403}
      description="As faturas são da equipe do financeiro. Peça acesso a quem administra a loja."
      actions={[
        {
          label: "Pedir acesso",
          onSelect: requestAccess,
          successMessage: "Pedido enviado para Marina Alves",
        },
        { label: "Voltar aos pedidos", href: "#pedidos" },
      ]}
    />
  );
}
`,g=`import { ErrorPage } from "@geminexus/reactify";

function reconnect() {
  return new Promise((resolve) => setTimeout(resolve, 1500));
}

// Sem conexão não há para onde voltar: só tentar de novo.
export default function Offline() {
  return <ErrorPage status="offline" onRetry={reconnect} homeHref={false} />;
}
`,_=a();function v(e){return(0,_.jsx)(t,{...e,homeHref:`#inicio`,onRetry:()=>new Promise(e=>setTimeout(e,1200))})}var y=(e,t)=>r(e,t,{layout:`app`}),b=i({name:`ErrorPage`,slug:`error-page`,category:`feedback`,summary:`A tela inteira de um estado do app: página que não existe, sem acesso, falha do servidor, sem conexão e manutenção, com texto e ações prontos.`,thumbnail:(0,_.jsx)(t,{status:404,code:!0,headingLevel:2,homeHref:!1,fill:!1,className:`py-0`}),thumbnailScale:.8,usage:{component:v,layout:`app`,codeProps:{onRetry:`reload`},controls:[{prop:`status`,kind:`segment`,options:[`notFound`,`forbidden`,`server`,`offline`,`maintenance`],initial:`notFound`},{prop:`code`,kind:`switch`}]},api:[`ErrorPage`],anatomy:{parts:e,labels:{body:`Coluna centrada`,media:`Ilustração`,code:`Número`,icon:`Ícone`,title:`Título`,description:`Descrição`,actions:`Linha das ações`,action:`Ação`,content:`Conteúdo extra`},render:e=>(0,_.jsx)(t,{status:500,code:!0,icon:(0,_.jsx)(s,{"aria-hidden":!0}),headingLevel:2,homeHref:!1,fill:!1,onRetry:()=>{},classNames:e,children:`Se continuar, fale com o suporte.`})},guide:{props:[{title:`Status: o tipo decide o texto e as ações`,text:'`status` aceita o status HTTP (`404`, `403`, `500`, `401`, `503`) ou o tipo (`"notFound"`, `"forbidden"`, `"server"`, `"offline"`, `"maintenance"`). Dele saem título, descrição e ícone, das mensagens do `KitProvider` (pt-BR e en-US), e as ações: "Voltar ao início" (`homeHref`, padrão `"/"`) e, com `onRetry`, "Tentar de novo" só onde tentar ajuda (não em 401, 403 e 404). `code` troca o ícone pelo número grande; `children` entra abaixo das ações (uma busca, links úteis).',example:y(`error-page-nao-encontrada`,{"nao-encontrada.tsx":m})},{title:`Ações próprias`,text:"`actions` troca as padrão por `ActionConfig`: a primeira sai em destaque e as outras, em contorno; `[]` tira todas. Como em toda ação do kit, o `onSelect` que devolve uma promessa deixa o botão em andamento e o `successMessage` avisa o fim. `title` e `description` vencem o texto do tipo.",example:y(`error-page-sem-acesso`,{"sem-acesso.tsx":h})},{title:`Tentar de novo`,text:"`onRetry` liga o botão na falha do servidor, de rede, sem conexão, na manutenção e na falha desconhecida. Devolvendo uma promessa, o botão gira até ela terminar. Abaixo das ações cabe o código do ocorrido, para a pessoa passar ao suporte.",example:y(`error-page-falha`,{"falha.tsx":l})},{title:`Ilustração`,text:"`media` põe a ilustração do app no lugar do ícone e do número. Ela é decorativa (fica fora da leitura): o título diz o que houve. Desenhe-a com os tokens de cor para valer nos dois temas. `icon` troca só o ícone, e `null` o tira.",example:y(`error-page-ilustracao`,{"ilustracao.tsx":u})}],examples:[{title:`A partir de um erro capturado`,text:"`error` recebe o erro como veio (o do limite de erro do app, o `useRouteError()` do React Router, o de uma busca): o tipo sai da estrutura dele (`error.status`, falha de rede, sem conexão) e a descrição, do detalhe que ele expõe (`error.detail` ou `error.problem.detail`), nunca da `message` crua. É a mesma classificação do `QueryState` (`errorKind`, de `helpers`).",example:y(`error-page-erro-capturado`,{"erro-capturado.tsx":c})},{title:`Dentro do AppShell`,text:"No `main` da casca, a tela ocupa a altura visível e a navegação segue à vista: é o 404 das rotas de dentro do app. Dentro de uma `Page` ou de um cartão, `fill={false}` deixa a altura do conteúdo.",example:y(`error-page-na-casca`,{"na-casca.tsx":p,"loja.tsx":d})},{title:`Sem conexão`,text:'Sem rede não há para onde voltar: `homeHref={false}` deixa só o "Tentar de novo".',example:y(`error-page-sem-conexao`,{"sem-conexao.tsx":g})},{title:`Manutenção com previsão`,text:'O tipo `"maintenance"` é o app fora do ar de propósito. Diga até quando vai no título e o que está guardado na descrição; o "Tentar de novo" confere se já voltou.',example:y(`error-page-manutencao`,{"manutencao.tsx":f})}]},a11y:{notes:["O título é um `<h1>`: a tela de erro é a página. Dentro de uma página que já tem o seu, passe `headingLevel`.","O ícone e a ilustração são decorativos e ficam fora da leitura; o número grande (`code`) é lido antes do título.",'A tela não usa `role="alert"`: ela é o conteúdo da página, e o leitor de tela a lê ao chegar. Mude o `document.title` no app para o título do estado ("Página não encontrada").','A volta ao início é um link de verdade (pelo `linkRenderer`); "Tentar de novo" é um botão que fica `aria-busy` e desabilitado enquanto a promessa não termina.',`No celular (abaixo de 28rem do próprio espaço), os botões empilham na largura toda, com alvo de toque inteiro.`]},related:[`QueryState`,`EmptyState`,`AppShell`,`Page`],whenToUse:`Use quando a página inteira não tem o que mostrar: a rota que não existe, a área sem permissão, o app que não carregou, a queda de conexão, a manutenção.

- Para o erro, o vazio ou o carregando de uma área da página (uma lista, um cartão), use o **QueryState**: a navegação e o resto da tela continuam.
- Para o vazio que não é falha (nenhum pedido ainda), use o **EmptyState**.
- Para um aviso com a tela ainda utilizável, use o **Alert** ou o \`banner\` do **AppShell**.`});export{b as default};