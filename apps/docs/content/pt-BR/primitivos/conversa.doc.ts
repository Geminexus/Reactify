import { exampleRef } from "../../../app/doc/define";
import { definePrimitiveFamily } from "../../../app/doc/primitive-family";
import anexos from "../../../examples/conversa/anexos.example.tsx?raw";
import atendimento from "../../../examples/conversa/atendimento.example.tsx?raw";
import baloes from "../../../examples/conversa/baloes.example.tsx?raw";
import conversaComCliente from "../../../examples/conversa/conversa-com-cliente.example.tsx?raw";
import mensagens from "../../../examples/conversa/mensagens.ts?raw";
import pesquisaDeEntrega from "../../../examples/conversa/pesquisa-de-entrega.example.tsx?raw";
import rastreio from "../../../examples/conversa/rastreio.example.tsx?raw";

export default definePrimitiveFamily({
  name: "Conversa",
  slug: "conversa",
  summary:
    "As peças cruas de uma conversa: mensagem, balão, área que acompanha a mensagem nova, anexo, perguntas em sequência e trilha de passos. O kit não tem componente de chat: monte a tela com elas.",
  sections: [
    {
      title: "Message",
      text: 'Uma mensagem com avatar, cabeçalho, conteúdo e rodapé. `align="end"` leva a mensagem para o outro lado.',
      api: ["Message", "MessageGroup"],
      example: exampleRef("conversa-atendimento", { "atendimento.tsx": atendimento }),
    },
    {
      title: "Bubble",
      text: "O balão do texto, alinhado ao início ou ao fim, nos tons `default`, `muted`, `outline` e `destructive`, entre outros.",
      api: ["Bubble", "BubbleGroup", "BubbleReactions"],
      example: exampleRef("conversa-baloes", { "baloes.tsx": baloes }),
    },
    {
      title: "MessageScroller",
      text: "A área da conversa: com `autoScroll`, acompanha a mensagem nova, e o botão volta ao fim quando a pessoa rola para cima.",
      api: ["MessageScrollerProvider", "MessageScroller", "MessageScrollerButton"],
      example: exampleRef("conversa-conversa-com-cliente", {
        "conversa-com-cliente.tsx": conversaComCliente,
        "mensagens.ts": mensagens,
      }),
    },
    {
      title: "Attachment",
      text: "O cartão de um arquivo anexado, com `state` (enviando, erro, pronto) e `orientation`. O `AttachmentGroup` rola na horizontal.",
      api: ["Attachment", "AttachmentMedia", "AttachmentAction"],
      example: exampleRef("conversa-anexos", { "anexos.tsx": anexos }),
    },
    {
      title: "Questionnaire",
      text: "Perguntas de múltipla escolha, uma de cada vez, com progresso e botões de voltar, avançar e enviar. Para um formulário com validação, use o FormBuilder.",
      api: ["Questionnaire", "QuestionnaireItem", "QuestionnaireNext", "QuestionnaireSubmit"],
      example: exampleRef("conversa-pesquisa-de-entrega", {
        "pesquisa-de-entrega.tsx": pesquisaDeEntrega,
      }),
    },
    {
      title: "Trace",
      text: "A trilha de passos de um processo, com `status` por linha (`running`, `error`, `pending`) e linhas que abrem o detalhe.",
      api: ["Trace", "TraceLine", "TraceCollapsible"],
      example: exampleRef("conversa-rastreio", { "rastreio.tsx": rastreio }),
    },
  ],
});
