import { Faq } from "@geminexus/reactify";

import { perguntas } from "./perguntas";

export default function ComBusca() {
  return (
    // A busca procura na pergunta e na resposta, sem ligar para caixa ou
    // acento: "gratis" acha o frete, "boleto" acha o pagamento.
    <Faq
      layout="stacked"
      title="Central de ajuda"
      description="Busque pelo assunto ou abra uma pergunta."
      variant="outlined"
      searchable
      searchLabel="Buscar na ajuda"
      items={perguntas}
      slots={{
        empty: ({ query }) => <>Nenhuma pergunta sobre “{query}”. Fale com o suporte.</>,
      }}
    />
  );
}
