import { ErrorPage, errorPageParts, type ErrorPageProps } from "@geminexus/reactify";
import { ServerCrashIcon } from "lucide-react";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import erroCapturado from "../../../examples/error-page/erro-capturado.example.tsx?raw";
import falha from "../../../examples/error-page/falha.example.tsx?raw";
import ilustracao from "../../../examples/error-page/ilustracao.example.tsx?raw";
import loja from "../../../examples/error-page/loja.tsx?raw";
import manutencao from "../../../examples/error-page/manutencao.example.tsx?raw";
import naCasca from "../../../examples/error-page/na-casca.example.tsx?raw";
import naoEncontrada from "../../../examples/error-page/nao-encontrada.example.tsx?raw";
import semAcesso from "../../../examples/error-page/sem-acesso.example.tsx?raw";
import semConexao from "../../../examples/error-page/sem-conexao.example.tsx?raw";

// O Uso desenha a tela no iframe; "Tentar de novo" demora para o botão
// mostrar o andamento, e a volta fica na própria página.
function TelaDoUso(props: ErrorPageProps) {
  return (
    <ErrorPage
      {...props}
      homeHref="#inicio"
      onRetry={() => new Promise((resolve) => setTimeout(resolve, 1200))}
    />
  );
}

// Cada exemplo é uma tela inteira: desenha no iframe, com a altura dele.
const tela = (id: string, files: Record<string, string>) =>
  exampleRef(id, files, { layout: "app" });

export default defineComponentDoc({
  name: "ErrorPage",
  slug: "error-page",
  category: "feedback",
  summary:
    "A tela inteira de um estado do app: página que não existe, sem acesso, falha do servidor, sem conexão e manutenção, com texto e ações prontos.",
  thumbnail: (
    <ErrorPage status={404} code headingLevel={2} homeHref={false} fill={false} className="py-0" />
  ),
  thumbnailScale: 0.8,
  usage: {
    component: TelaDoUso,
    layout: "app",
    codeProps: { onRetry: "reload" },
    controls: [
      {
        prop: "status",
        kind: "segment",
        options: ["notFound", "forbidden", "server", "offline", "maintenance"],
        initial: "notFound",
      },
      { prop: "code", kind: "switch" },
    ],
  },
  api: ["ErrorPage"],
  anatomy: {
    parts: errorPageParts,
    labels: {
      body: "Coluna centrada",
      media: "Ilustração",
      code: "Número",
      icon: "Ícone",
      title: "Título",
      description: "Descrição",
      actions: "Linha das ações",
      action: "Ação",
      content: "Conteúdo extra",
    },
    // O número e o ícone juntos (o ícone dado convive com o `code`); a
    // ilustração (`media`) ocupa a casa dos dois.
    render: (classNames) => (
      <ErrorPage
        status={500}
        code
        icon={<ServerCrashIcon aria-hidden />}
        headingLevel={2}
        homeHref={false}
        fill={false}
        onRetry={() => {}}
        classNames={classNames}
      >
        Se continuar, fale com o suporte.
      </ErrorPage>
    ),
  },
  guide: {
    props: [
      {
        title: "Status: o tipo decide o texto e as ações",
        text: '`status` aceita o status HTTP (`404`, `403`, `500`, `401`, `503`) ou o tipo (`"notFound"`, `"forbidden"`, `"server"`, `"offline"`, `"maintenance"`). Dele saem título, descrição e ícone, das mensagens do `KitProvider` (pt-BR e en-US), e as ações: "Voltar ao início" (`homeHref`, padrão <ApiDefault of="ErrorPage.homeHref" />) e, com `onRetry`, "Tentar de novo" só onde tentar ajuda (não em 401, 403 e 404). `code` troca o ícone pelo número grande; `children` entra abaixo das ações (uma busca, links úteis).',
        example: tela("error-page-nao-encontrada", { "nao-encontrada.tsx": naoEncontrada }),
      },
      {
        title: "Ações próprias",
        text: "`actions` troca as padrão por `ActionConfig`: a primeira sai em destaque e as outras, em contorno; `[]` tira todas. Como em toda ação do kit, o `onSelect` que devolve uma promessa deixa o botão em andamento e o `successMessage` avisa o fim. `title` e `description` vencem o texto do tipo.",
        example: tela("error-page-sem-acesso", { "sem-acesso.tsx": semAcesso }),
      },
      {
        title: "Tentar de novo",
        text: "`onRetry` liga o botão na falha do servidor, de rede, sem conexão, na manutenção e na falha desconhecida. Devolvendo uma promessa, o botão gira até ela terminar. Abaixo das ações cabe o código do ocorrido, para a pessoa passar ao suporte.",
        example: tela("error-page-falha", { "falha.tsx": falha }),
      },
      {
        title: "Ilustração",
        text: "`media` põe a ilustração do app no lugar do ícone e do número. Ela é decorativa (fica fora da leitura): o título diz o que houve. Desenhe-a com os tokens de cor para valer nos dois temas. `icon` troca só o ícone, e `null` o tira.",
        example: tela("error-page-ilustracao", { "ilustracao.tsx": ilustracao }),
      },
    ],
    examples: [
      {
        title: "A partir de um erro capturado",
        text: "`error` recebe o erro como veio (o do limite de erro do app, o `useRouteError()` do React Router, o de uma busca): o tipo sai da estrutura dele (`error.status`, falha de rede, sem conexão) e a descrição, do detalhe que ele expõe (`error.detail` ou `error.problem.detail`), nunca da `message` crua. É a mesma classificação do `QueryState` (`errorKind`, de `helpers`).",
        example: tela("error-page-erro-capturado", { "erro-capturado.tsx": erroCapturado }),
      },
      {
        title: "Dentro do AppShell",
        text: "No `main` da casca, a tela ocupa a altura visível e a navegação segue à vista: é o 404 das rotas de dentro do app. Dentro de uma `Page` ou de um cartão, `fill={false}` deixa a altura do conteúdo.",
        example: tela("error-page-na-casca", { "na-casca.tsx": naCasca, "loja.tsx": loja }),
      },
      {
        title: "Sem conexão",
        text: 'Sem rede não há para onde voltar: `homeHref={false}` deixa só o "Tentar de novo".',
        example: tela("error-page-sem-conexao", { "sem-conexao.tsx": semConexao }),
      },
      {
        title: "Manutenção com previsão",
        text: 'O tipo `"maintenance"` é o app fora do ar de propósito. Diga até quando vai no título e o que está guardado na descrição; o "Tentar de novo" confere se já voltou.',
        example: tela("error-page-manutencao", { "manutencao.tsx": manutencao }),
      },
    ],
  },
  a11y: {
    notes: [
      "O título é um `<h1>`: a tela de erro é a página. Dentro de uma página que já tem o seu, passe `headingLevel`.",
      "O ícone e a ilustração são decorativos e ficam fora da leitura; o número grande (`code`) é lido antes do título.",
      'A tela não usa `role="alert"`: ela é o conteúdo da página, e o leitor de tela a lê ao chegar. Mude o `document.title` no app para o título do estado ("Página não encontrada").',
      'A volta ao início é um link de verdade (pelo `linkRenderer`); "Tentar de novo" é um botão que fica `aria-busy` e desabilitado enquanto a promessa não termina.',
      "No celular (abaixo de 28rem do próprio espaço), os botões empilham na largura toda, com alvo de toque inteiro.",
    ],
  },
  related: ["QueryState", "EmptyState", "AppShell", "Page"],
  whenToUse:
    "Use quando a página inteira não tem o que mostrar: a rota que não existe, a área sem permissão, o app que não carregou, a queda de conexão, a manutenção.\n\n- Para o erro, o vazio ou o carregando de uma área da página (uma lista, um cartão), use o **QueryState**: a navegação e o resto da tela continuam.\n- Para o vazio que não é falha (nenhum pedido ainda), use o **EmptyState**.\n- Para um aviso com a tela ainda utilizável, use o **Alert** ou o `banner` do **AppShell**.",
});
