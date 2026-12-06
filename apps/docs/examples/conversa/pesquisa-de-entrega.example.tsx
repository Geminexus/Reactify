import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@geminexus/reactify/primitives";
import { useState, type FormEvent } from "react";

export default function DeliverySurvey() {
  const [sent, setSent] = useState(false);
  // No exemplo, enviar só mostra o agradecimento; no app, aqui vai a chamada à API.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }
  if (sent) {
    return <p className="text-ui">Obrigado! Sua resposta ajuda a melhorar as entregas.</p>;
  }
  return (
    <Questionnaire onSubmit={handleSubmit} className="w-full max-w-md">
      <QuestionnaireProgress />
      <QuestionnaireItem name="prazo">
        <QuestionnaireTitle>O pedido chegou no prazo?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="antes">Antes do previsto</QuestionnaireChoice>
          <QuestionnaireChoice value="no-dia">No dia previsto</QuestionnaireChoice>
          <QuestionnaireChoice value="atrasado">Atrasado</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireItem name="recebimento">
        <QuestionnaireTitle>Como prefere receber os próximos pedidos?</QuestionnaireTitle>
        <QuestionnaireChoices>
          <QuestionnaireChoice value="endereco">No endereço de entrega</QuestionnaireChoice>
          <QuestionnaireChoice value="retirada">Retirar na loja</QuestionnaireChoice>
        </QuestionnaireChoices>
      </QuestionnaireItem>
      <QuestionnaireActions>
        <QuestionnairePrevious />
        <QuestionnaireNext />
        <QuestionnaireSubmit />
      </QuestionnaireActions>
    </Questionnaire>
  );
}
