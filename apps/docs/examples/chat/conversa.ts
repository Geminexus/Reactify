import type { ChatMessage } from "@geminexus/reactify";

// Datas fixas: o exemplo não muda com o dia em que é aberto.
const em = (dia: number, hora: number, minuto: number) => new Date(2026, 11, dia, hora, minuto);

export const renata = { name: "Renata Souza" };

/** Uma conversa de atendimento da Loja Aurora, em dois dias. */
export const atendimento: ChatMessage[] = [
  { id: "s1", role: "system", content: "Renata Souza entrou na conversa" },
  {
    id: "m1",
    role: "user",
    content: "Oi! O pedido 1042 ainda não chegou.",
    createdAt: em(28, 16, 42),
  },
  {
    id: "m2",
    role: "assistant",
    author: renata,
    content: "Olá! Vou conferir com a transportadora.",
    createdAt: em(28, 16, 44),
  },
  {
    id: "m3",
    role: "assistant",
    author: renata,
    content: "Ele saiu do centro de distribuição hoje cedo. A previsão é **amanhã até as 18h**.",
    createdAt: em(28, 16, 45),
  },
  {
    id: "m4",
    role: "user",
    content: "Chegou, mas veio uma caixa amassada. Segue a foto e a nota.",
    createdAt: em(29, 9, 12),
    attachments: [
      { id: "a1", name: "caixa-amassada.jpg", size: 418_000 },
      { id: "a2", name: "nota-1042.pdf", size: 182_000 },
    ],
  },
  {
    id: "m5",
    role: "assistant",
    author: renata,
    content: "Sinto muito por isso. Já abri a troca: a coleta passa na quinta-feira.",
    createdAt: em(29, 9, 15),
  },
];

/** A resposta que o exemplo do assistente escreve aos poucos. */
export const respostaDoAssistente = [
  "O pedido **1042** está com a transportadora desde ontem.",
  "",
  "- Saída do centro de distribuição: 28/12, 07h40",
  "- Previsão de entrega: **29/12 até as 18h**",
  "- Volumes: 2 caixas",
  "",
  "Quer que eu avise quando ele sair para entrega?",
].join("\n");
