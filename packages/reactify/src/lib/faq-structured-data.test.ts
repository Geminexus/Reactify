import { describe, expect, it } from "vitest";

import { faqStructuredData, jsonLdScriptText } from "./faq-structured-data";

describe("faqStructuredData", () => {
  it("monta o FAQPage e deixa de fora a entrada sem pergunta ou sem resposta", () => {
    const data = faqStructuredData([
      { question: "Qual o prazo de entrega?", answer: "Até 5 dias úteis." },
      { question: "  ", answer: "Sem pergunta." },
      { question: "Sem resposta?", answer: "" },
    ]);
    expect(data).toEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Qual o prazo de entrega?",
          acceptedAnswer: { "@type": "Answer", text: "Até 5 dias úteis." },
        },
      ],
    });
  });
});

describe("jsonLdScriptText", () => {
  it("escapa o que fecharia a tag e devolve o mesmo dado ao ler", () => {
    const data = { text: "</script><script>alert(1)</script> & <!-- \u2028" };
    const text = jsonLdScriptText(data);
    expect(text).not.toMatch(/[<>&\u2028]/);
    expect(JSON.parse(text)).toEqual(data);
  });
});
