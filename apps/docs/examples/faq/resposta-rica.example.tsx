import { Faq, Markdown, type FaqItem } from "@geminexus/reactify";

// A resposta em nó (aqui, o `Markdown` do kit) leva o texto puro em
// `answerText`: é ele que vai aos dados estruturados e à busca.
const politica: FaqItem[] = [
  {
    id: "troca",
    question: "Como funciona a troca?",
    answer: (
      <Markdown>
        {
          "Em três passos:\n\n1. Abra o pedido e escolha **Trocar item**.\n2. Imprima a etiqueta de postagem.\n3. Leve o pacote a uma agência em até **7 dias**."
        }
      </Markdown>
    ),
    answerText:
      "Abra o pedido e escolha Trocar item, imprima a etiqueta de postagem e leve o pacote a uma agência em até 7 dias.",
  },
  {
    id: "reembolso",
    question: "Em quanto tempo sai o reembolso?",
    answer:
      "Em até 5 dias úteis depois de o item chegar ao centro de distribuição, na mesma forma de pagamento.",
  },
];

export default function RespostaRica() {
  return <Faq title="Trocas e reembolsos" layout="stacked" structuredData items={politica} />;
}
