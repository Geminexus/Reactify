import { Chat, chatParts, type ChatProps } from "@geminexus/reactify";

import { defineComponentDoc, exampleRef } from "../../../app/doc/define";
import assistente from "../../../examples/chat/assistente.example.tsx?raw";
import atendimentoExemplo from "../../../examples/chat/atendimento.example.tsx?raw";
import { atendimento } from "../../../examples/chat/conversa";
import conversa from "../../../examples/chat/conversa.ts?raw";
import erro from "../../../examples/chat/erro.example.tsx?raw";
import estados from "../../../examples/chat/estados.example.tsx?raw";
import noPainel from "../../../examples/chat/no-painel.example.tsx?raw";

// O Uso desenha um trecho do atendimento; sem estado no app, enviar só limpa o campo.
function ConversaDoUso(props: Pick<ChatProps, "variant" | "busy" | "loading" | "attachments">) {
  return (
    <Chat
      {...props}
      label="Conversa com a Loja Aurora"
      className="h-96 w-full max-w-md"
      messages={props.loading ? [] : atendimento.slice(0, 4)}
      onSend={() => {}}
    />
  );
}

export default defineComponentDoc({
  name: "Chat",
  slug: "chat",
  category: "dados",
  summary:
    "A conversa: a lista de mensagens que acompanha a mais nova e o campo de escrever preso embaixo. Para o atendimento entre duas pessoas e para o assistente, com a resposta chegando aos poucos.",
  thumbnail: (
    <div className="w-96">
      <Chat
        label="Conversa"
        className="h-72"
        messages={atendimento.slice(1, 4)}
        onSend={() => {}}
      />
    </div>
  ),
  thumbnailScale: 0.6,
  usage: {
    component: ConversaDoUso,
    codeProps: { messages: "mensagens", onSend: "enviar", className: '"h-96"' },
    controls: [
      { prop: "variant", kind: "segment", options: ["tonal", "plain"] },
      { prop: "busy", kind: "switch" },
      { prop: "loading", kind: "switch" },
      { prop: "attachments", kind: "switch" },
    ],
  },
  api: ["Chat"],
  anatomy: {
    parts: chatParts,
    labels: {
      viewport: "Área que rola",
      list: "Coluna das mensagens",
      message: "Mensagem",
      avatar: "Foto",
      author: "Nome do grupo",
      bubble: "Balão",
      attachments: "Anexos",
      error: "Falha e Tentar de novo",
      meta: "Hora e ações",
      actions: "Ações da mensagem",
      marker: "Marca do dia",
      thinking: "Escrevendo",
      empty: "Vazio",
      suggestions: "Perguntas prontas",
      previous: "Carregar anteriores",
      scrollButton: "Ir ao fim",
      composer: "Composição",
      input: "Campo",
      send: "Enviar ou Parar",
    },
    render: (classNames) => (
      <Chat
        label="Conversa com a Loja Aurora"
        className="h-96 w-full max-w-md"
        classNames={classNames}
        messages={atendimento.slice(1, 5)}
        onSend={() => {}}
        attachments
      />
    ),
  },
  guide: {
    props: [
      {
        title: "Atendimento com dois lados",
        text: 'O caso comum são duas props: `messages` e `onSend`. Cada mensagem tem `id`, `role` (`user` é quem usa a tela, do lado do fim; `assistant` é o outro lado) e `content`. O app é dono da lista: no `onSend`, ele põe a mensagem nela. Com `author`, mensagens seguidas da mesma pessoa formam um grupo com nome e foto; com `createdAt`, a hora fecha o grupo e a troca de dia ganha uma marca. `role: "system"` é o recado centrado. `attachments` liga o botão de anexar, e os arquivos chegam ao `onSend`.',
        example: exampleRef(
          "chat-atendimento",
          { "atendimento.tsx": atendimentoExemplo, "conversa.ts": conversa },
          "wide",
        ),
      },
      {
        title: "Assistente com a resposta chegando",
        text: 'Enquanto a resposta chega, a mensagem leva `status: "streaming"` e o app troca o `content` a cada pedaço: o texto cresce sem a tela pular, a rolagem só acompanha se a pessoa estava no fim, e o botão de ir ao fim aparece quando ela rolou para cima. `busy` mostra os pontos de “escrevendo” até o primeiro pedaço e segura o Enter; com `onStop`, o botão de enviar vira Parar. `variant="plain"` tira o balão da resposta, melhor para texto longo, que passa pelo `Markdown` do kit. `suggestions` põe perguntas prontas no vazio, e `messageActions` dá as ações de cada mensagem.',
        example: exampleRef(
          "chat-assistente",
          { "assistente.tsx": assistente, "conversa.ts": conversa },
          "wide",
        ),
      },
      {
        title: "Falha e Tentar de novo",
        text: 'A mensagem que não foi leva `status: "error"` e, se quiser, o motivo em `error`: ela fica na lista, com o motivo embaixo e o Tentar de novo, que chama `onRetry` com a mensagem. Enquanto vai ao servidor, `status: "sending"` a deixa apagada, com “Enviando”.',
        example: exampleRef("chat-erro", { "erro.tsx": erro, "conversa.ts": conversa }, "wide"),
      },
      {
        title: "Carregando, vazio, só leitura e encerrada",
        text: "`loading` sem mensagens desenha o esqueleto do histórico. Sem mensagens, aparece o `empty` (ou o texto do idioma) e as `suggestions`. Sem `onSend`, a conversa é só leitura: o campo não aparece. `disabled` em texto é o motivo, mostrado junto do campo. `maxLength` mostra o contador e bloqueia o envio acima do limite, sem cortar o que a pessoa digitou.",
        example: exampleRef(
          "chat-estados",
          { "estados.tsx": estados, "conversa.ts": conversa },
          "wide",
        ),
      },
    ],
    examples: [
      {
        title: "Num painel ao lado do pedido",
        text: 'A conversa ocupa a altura do contêiner: dê a altura na raiz (`className="h-96"`) ou ponha-a com `min-h-0 flex-1` numa coluna flex que já tem altura (um painel ao lado do conteúdo, o corpo de um `Dialog`). O campo fica preso embaixo e só a lista rola. Abaixo de `lg` (1024px) o `SplitLayout` empilha, e a conversa vai para baixo do pedido; abra o quadro no celular.',
        example: exampleRef(
          "chat-no-painel",
          { "no-painel.tsx": noPainel, "conversa.ts": conversa },
          "wide",
        ),
      },
    ],
  },
  a11y: {
    keys: [
      { keys: ["Enter"], action: "No campo, envia a mensagem." },
      { keys: ["Shift", "Enter"], action: "No campo, quebra a linha." },
      {
        keys: ["Tab"],
        action:
          "Passa pela lista (que rola com as setas), pelas ações e pelos links das mensagens, pelo botão de ir ao fim, pelo campo e pelos botões dele.",
      },
    ],
    notes: [
      'A lista é um registro (`role="log"`) dentro de uma região com o nome da conversa (`label`).',
      "Quem fala com o leitor de tela é o anúncio do kit, não a lista: a mensagem nova do outro lado é anunciada uma vez, com o autor; a resposta em stream só é anunciada quando termina, nunca a cada pedaço; a falha de envio é anunciada na hora. O histórico e as mensagens da própria pessoa não são anunciados.",
      "Com o `content` em nó (um gráfico, um cartão), passe o `textValue`: é o texto que o anúncio lê.",
      "As ações da mensagem aparecem no foco e ficam sempre à vista no toque; no mouse, ao passar por cima. Ação só com ícone usa o rótulo como nome.",
      "Depois de enviar, o foco volta ao campo. Enter no meio da composição do teclado (IME) escolhe a palavra, não envia.",
      "Os pontos de “escrevendo” são só desenho; o texto vai pelo anúncio (“Escrevendo a resposta”).",
    ],
  },
  related: ["Markdown", "Avatar", "Dialog", "SplitLayout"],
  whenToUse:
    "Use para uma conversa de verdade: o atendimento entre a loja e o cliente, o assistente dentro do app.\n\n- A peça só desenha e avisa. Buscar o histórico, transmitir a resposta, guardar e reenviar são do app.\n- Para montar uma conversa com outro desenho, use os primitivos (`MessageScroller`, `Message`, `Bubble`): a `Chat` é feita deles.\n- Fora do escopo: conversa em grupo com presença, edição de mensagem, chamada de ferramenta com desenho próprio (componha no slot `message`) e paginação do servidor (há só o gancho `hasPrevious` e `onLoadPrevious`).\n- Para comentários numa página (um por vez, sem resposta ao vivo), uma `List` com `Person` resolve melhor.",
});
