import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { KitProvider } from "../lib/kit-provider";
import { enUSMessages } from "../lib/messages/en-US";
import type { KitMessages } from "../lib/messages";
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnaireProgress,
  QuestionnaireTitle,
} from "./questionnaire";

function Survey({ messages, locale }: { messages?: KitMessages; locale?: string }) {
  return (
    <KitProvider messages={messages} locale={locale} themeStorageKey={null}>
      <Questionnaire>
        <QuestionnaireProgress />
        <QuestionnaireItem name="prazo" required>
          <QuestionnaireTitle>O pedido chegou no prazo?</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="sim">Sim</QuestionnaireChoice>
            <QuestionnaireChoice value="nao">Não</QuestionnaireChoice>
          </QuestionnaireChoices>
          <QuestionnaireError />
        </QuestionnaireItem>
        <QuestionnaireItem name="recebimento">
          <QuestionnaireTitle>Como prefere receber?</QuestionnaireTitle>
          <QuestionnaireChoices>
            <QuestionnaireChoice value="endereco">No endereço</QuestionnaireChoice>
            <QuestionnaireChoice value="retirada">Na loja</QuestionnaireChoice>
          </QuestionnaireChoices>
        </QuestionnaireItem>
        <QuestionnaireActions>
          <QuestionnaireNext />
        </QuestionnaireActions>
      </Questionnaire>
    </KitProvider>
  );
}

describe("Questionnaire", () => {
  it("o progresso e o erro saem das mensagens do provider, em pt-BR", async () => {
    const user = userEvent.setup();
    render(<Survey />);

    const progress = await screen.findByRole("progressbar", { name: "Progresso do questionário" });
    expect(progress).toHaveTextContent("Pergunta 1 de 2");
    expect(progress).toHaveAttribute("aria-valuetext", "Pergunta 1 de 2");

    // Avançar sem responder a obrigatória mostra o erro.
    await user.click(screen.getByRole("button", { name: "Próximo" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Escolha uma resposta para continuar.",
    );
  });

  it("com as mensagens em inglês, o progresso segue o idioma", async () => {
    render(<Survey messages={enUSMessages} locale="en-US" />);

    const progress = await screen.findByRole("progressbar", { name: "Questionnaire progress" });
    expect(progress).toHaveTextContent("Question 1 of 2");
  });
});
