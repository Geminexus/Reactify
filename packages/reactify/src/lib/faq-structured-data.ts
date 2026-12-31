/** Uma pergunta e a resposta dela, em texto puro. */
export interface FaqEntry {
  question: string;
  answer: string;
}

/** O objeto `FAQPage` do schema.org, pronto para o `JSON.stringify`. */
export interface FaqStructuredData {
  "@context": "https://schema.org";
  "@type": "FAQPage";
  mainEntity: Array<{
    "@type": "Question";
    name: string;
    acceptedAnswer: { "@type": "Answer"; text: string };
  }>;
}

/**
 * Os dados estruturados `FAQPage` (schema.org) de uma lista de perguntas, em
 * texto puro. Entrada sem pergunta ou sem resposta fica de fora. O objeto não
 * leva HTML do app: os buscadores leem o texto.
 *
 * Para pôr na página, use o `structuredData` do `Faq` ou serialize com o
 * `jsonLdScriptText`, que escapa o que fecharia a tag `<script>`.
 *
 * @example
 * faqStructuredData([{ question: "Qual o prazo de entrega?", answer: "Até 5 dias úteis." }]);
 */
export function faqStructuredData(entries: readonly FaqEntry[]): FaqStructuredData {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries
      .filter((entry) => entry.question.trim() !== "" && entry.answer.trim() !== "")
      .map((entry) => ({
        "@type": "Question",
        name: entry.question,
        acceptedAnswer: { "@type": "Answer", text: entry.answer },
      })),
  };
}

// O que não pode aparecer cru dentro de um `<script>`: `<` (fecharia a tag ou
// abriria um comentário), `>` e `&` (por simetria, em HTML antigo) e os
// separadores de linha que o JSON aceita e o JavaScript de antes não aceitava.
const unsafeInScript: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/**
 * O texto de um bloco `<script type="application/ld+json">`: o JSON do dado,
 * com `<`, `>` e `&` escapados como `\uXXXX`. O JSON segue o mesmo para quem o
 * lê, e um texto do app com `</script>` não fecha a tag.
 *
 * @example
 * <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScriptText(data) }} />
 */
export function jsonLdScriptText(data: unknown): string {
  return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (char) => unsafeInScript[char] ?? char);
}
