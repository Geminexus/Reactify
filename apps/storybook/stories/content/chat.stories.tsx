import { CopyIcon } from "lucide-react";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Chat, type ChatMessage } from "@geminexus/reactify/components/content/chat/chat";
import { Button } from "@geminexus/reactify/components/actions/button/button";
import preview from "../../.storybook/preview";

const at = (day: number, hour: number, minute: number) => new Date(2026, 11, day, hour, minute);
const renata = { name: "Renata Souza" };

const support: ChatMessage[] = [
  { id: "s1", role: "system", content: "Renata Souza entrou na conversa" },
  {
    id: "m1",
    role: "user",
    content: "Oi! O pedido 1042 ainda não chegou.",
    createdAt: at(28, 16, 42),
  },
  {
    id: "m2",
    role: "assistant",
    author: renata,
    content: "Olá! Vou conferir com a transportadora.",
    createdAt: at(28, 16, 44),
  },
  {
    id: "m3",
    role: "assistant",
    author: renata,
    content: "Ele saiu do centro de distribuição hoje cedo. A previsão é amanhã até as 18h.",
    createdAt: at(28, 16, 45),
  },
  {
    id: "m4",
    role: "user",
    content: "Chegou, mas veio uma caixa amassada. Segue a nota.",
    createdAt: at(29, 9, 12),
    attachments: [{ name: "nota-1042.pdf", size: 182_000 }],
  },
];

// Uma conversa longa, para a lista rolar dentro da altura da story.
const long: ChatMessage[] = Array.from({ length: 24 }, (_, index) => ({
  id: `l${index}`,
  role: index % 2 === 0 ? "user" : "assistant",
  content: `Mensagem ${index + 1} sobre o pedido ${1040 + index}, com o endereço e o horário da entrega.`,
}));

const meta = preview.meta({
  title: "Conteúdo/Chat",
  component: Chat,
  args: {
    label: "Conversa com a Loja Aurora",
    messages: support,
    variant: "tonal",
    markdown: true,
    busy: false,
    loading: false,
    attachments: false,
    disabled: false,
    className: "h-[28rem] w-full max-w-md",
    onSend: fn(),
    onStop: fn(),
    onRetry: fn(),
  },
  argTypes: {
    messages: { control: "object", description: "As mensagens, da mais antiga à mais nova." },
    label: { control: "text", description: "O nome da conversa para o leitor de tela." },
    variant: {
      control: "inline-radio",
      options: ["tonal", "plain"],
      description: "O desenho das mensagens do outro lado: balão ou texto corrido.",
      table: { defaultValue: { summary: "tonal" } },
    },
    markdown: {
      control: "boolean",
      description: "Passa o texto do outro lado pelo `Markdown` do kit.",
      table: { defaultValue: { summary: "true" } },
    },
    busy: { control: "boolean", description: "Há resposta em curso." },
    loading: { control: "boolean", description: "O histórico ainda carregando." },
    attachments: { control: "boolean", description: "Liga o botão de anexar." },
    disabled: {
      control: "text",
      description: "A conversa não aceita mensagem; em texto, o motivo.",
    },
    maxLength: { control: "number", description: "Limite de caracteres da mensagem." },
    placeholder: { control: "text", description: "O texto de exemplo do campo." },
    empty: { control: "text", description: "O que a conversa sem mensagens mostra." },
    suggestions: { control: "object", description: "Perguntas prontas no vazio." },
    hasPrevious: { control: "boolean", description: "Há mensagens mais antigas a carregar." },
    loadingPrevious: { control: "boolean", description: "As anteriores estão chegando." },
    onSend: { description: "Chamado ao enviar, com o texto e os arquivos." },
    onStop: { description: "Com `busy`, o botão de enviar vira Parar e chama esta função." },
    onRetry: { description: "Chamado pelo Tentar de novo de uma mensagem com erro." },
    onLoadPrevious: { description: "Chamado pelo botão de carregar as anteriores." },
    messageActions: { control: false, description: "Ações de cada mensagem (`ActionConfig`)." },
    footer: { control: false, description: "Conteúdo abaixo do campo." },
    classNames: { control: false, description: "Classes por parte (`chatParts`)." },
    slots: { control: false, description: "Troca `message`, `empty` e `composer`." },
  },
  parameters: {
    docs: {
      description: {
        component:
          "A conversa: a lista de mensagens que acompanha a mais nova e o campo de escrever preso embaixo.",
      },
    },
  },
});

export const Playground = meta.story({});

export const EnviarPeloTeclado = meta.story({
  name: "Enviar pelo teclado",
  // O app é dono da lista: a story guarda as mensagens e põe a nova nela.
  render: function Render(args) {
    const [messages, setMessages] = useState<ChatMessage[]>(support);
    return (
      <Chat
        {...args}
        messages={messages}
        onSend={(text, files) => {
          args.onSend?.(text, files);
          setMessages((current) => [
            ...current,
            { id: `n${current.length}`, role: "user", content: text },
          ]);
        }}
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Escreva uma mensagem" });
    await userEvent.click(field);
    await userEvent.keyboard("Pode ser na quinta?{Shift>}{Enter}{/Shift}De manhã.");
    await expect(args.onSend).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    await expect(args.onSend).toHaveBeenCalledWith("Pode ser na quinta?\nDe manhã.", []);
    await expect(field).toHaveValue("");
    await expect(field).toHaveFocus();
    await expect(await canvas.findByText(/Pode ser na quinta\?/)).toBeInTheDocument();
  },
});

export const RespostaAosPoucos = meta.story({
  name: "Resposta aos poucos",
  args: { variant: "plain", busy: true },
  parameters: {
    docs: {
      description: {
        story:
          "O botão de fora faz o papel do servidor: cada clique acrescenta um pedaço à resposta. A lista só acompanha se a pessoa estava no fim.",
      },
    },
  },
  render: function Render(args) {
    const [chunks, setChunks] = useState(0);
    const answer: ChatMessage = {
      id: "answer",
      role: "assistant",
      status: "streaming",
      content: Array.from(
        { length: chunks },
        (_, index) =>
          `Parágrafo ${index + 1}: o pedido saiu do centro de distribuição e segue para a rota.`,
      ).join("\n\n"),
    };
    return (
      <div className="flex w-full max-w-md flex-col gap-3">
        <Button variant="outlined" color="neutral" onClick={() => setChunks((count) => count + 1)}>
          Chegar mais um pedaço
        </Button>
        <Chat {...args} className="h-80" messages={[...long, answer]} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // `findBy`: a lista fica invisível (e fora da leitura) até a rolagem inicial se assentar.
    const viewport = await canvas.findByRole("region", { name: "Conversa com a Loja Aurora" });
    const more = canvas.getByRole("button", { name: "Chegar mais um pedaço" });
    const atEnd = () => viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop;
    await waitFor(() => expect(atEnd()).toBeLessThan(4));
    // No fim da conversa: o pedaço novo chega e a lista continua no fim.
    await userEvent.click(more);
    await expect(await canvas.findByText(/Parágrafo 1:/)).toBeInTheDocument();
    await waitFor(() => expect(atEnd()).toBeLessThan(4));
    // A pessoa rolou para cima: o pedaço novo não a arrasta de volta.
    // (a roda é o que diz à lista que foi a pessoa, e não a própria lista, que rolou)
    viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: -600, bubbles: true }));
    viewport.scrollTop = 0;
    viewport.dispatchEvent(new Event("scroll", { bubbles: true }));
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Rolar até o fim" })).toHaveAttribute(
        "data-active",
        "true",
      ),
    );
    await userEvent.click(more);
    await expect(await canvas.findByText(/Parágrafo 2:/)).toBeInTheDocument();
    await expect(viewport.scrollTop).toBeLessThan(4);
    // O botão de ir ao fim leva de volta.
    await userEvent.click(canvas.getByRole("button", { name: "Rolar até o fim" }));
    await waitFor(() => expect(atEnd()).toBeLessThan(4));
  },
});

export const FalhaETentarDeNovo = meta.story({
  name: "Falha e Tentar de novo",
  args: {
    messages: [
      ...support.slice(1, 3),
      {
        id: "failed",
        role: "user",
        content: "Pode trocar o endereço de entrega?",
        status: "error",
        error: "Sem conexão. A mensagem não foi enviada.",
      },
    ],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // `findBy`: a lista fica invisível até a rolagem inicial se assentar.
    await expect(
      await canvas.findByText("Sem conexão. A mensagem não foi enviada."),
    ).toBeInTheDocument();
    await userEvent.click(await canvas.findByRole("button", { name: "Tentar de novo" }));
    await expect(args.onRetry).toHaveBeenCalledWith(
      expect.objectContaining({ id: "failed", status: "error" }),
    );
  },
});

export const VazioComSugestoes = meta.story({
  name: "Vazio com sugestões",
  args: {
    messages: [],
    variant: "plain",
    empty: "Pergunte sobre um pedido, uma entrega ou uma fatura.",
    suggestions: ["Onde está o pedido 1042?", "Quais pedidos atrasaram esta semana?"],
  },
});

export const Carregando = meta.story({ args: { messages: [], loading: true } });

export const Encerrada = meta.story({
  args: { disabled: "Conversa encerrada em 29/12", attachments: true },
});

export const NoCelular = meta.story({
  name: "No celular",
  args: {
    attachments: true,
    maxLength: 280,
    className: "h-[32rem] w-full",
    messageActions: () => [
      { id: "copy", label: "Copiar", icon: <CopyIcon aria-hidden />, onSelect: () => {} },
    ],
  },
  globals: { viewport: { value: "celular", isRotated: false } },
});

export const Customizado = meta.story({
  args: {
    classNames: {
      list: "mx-auto max-w-sm",
      bubble: "font-medium",
      composer: "mx-auto w-full max-w-sm",
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`classNames` limita a largura da coluna das mensagens e da composição e ajusta o balão.",
      },
    },
  },
});
