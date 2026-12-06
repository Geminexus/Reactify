import { Button, Page, TextField, useFormat } from "@geminexus/reactify";
import { SendIcon } from "lucide-react";
import { useState, type FormEvent } from "react";

interface Mensagem {
  id: number;
  autor: "cliente" | "loja";
  texto: string;
  enviadaEm: string;
}

const conversa: Mensagem[] = [
  {
    id: 1,
    autor: "cliente",
    texto: "Bom dia! O pedido 4F2A9C já saiu? Preciso dele até sexta.",
    enviadaEm: "2026-03-09T08:12:00",
  },
  {
    id: 2,
    autor: "loja",
    texto: "Bom dia, Carla. Ele está em separação e sai hoje à tarde, na rota 3.",
    enviadaEm: "2026-03-09T08:20:00",
  },
  {
    id: 3,
    autor: "cliente",
    texto: "Ótimo. Dá para incluir mais 10 pacotes de café de 500 g?",
    enviadaEm: "2026-03-09T08:31:00",
  },
  {
    id: 4,
    autor: "loja",
    texto: "Dá, sim: temos 46 no estoque. Incluí no pedido e a fatura sai atualizada.",
    enviadaEm: "2026-03-09T08:40:00",
  },
  {
    id: 5,
    autor: "cliente",
    texto: "Perfeito, obrigada! Pode mandar a nota para o e-mail do financeiro.",
    enviadaEm: "2026-03-09T08:42:00",
  },
];

export default function Atendimento() {
  const { formatDate } = useFormat();
  const [mensagens, setMensagens] = useState(conversa);
  const [texto, setTexto] = useState<string | undefined>();

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!texto?.trim()) return;
    setMensagens((atuais) => [
      ...atuais,
      { id: atuais.length + 1, autor: "loja", texto, enviadaEm: new Date().toISOString() },
    ]);
    setTexto(undefined);
  }

  return (
    // `fill` precisa de um pai com altura: aqui, a altura da tela do exemplo.
    <div className="h-full">
      <Page fill title="Atendimento · Mercado Bom Preço" description="Pedido 4F2A9C">
        <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-border">
          {/* Só a conversa rola; o campo fica sempre no pé. */}
          <ol
            tabIndex={0}
            aria-label="Conversa com o cliente"
            className="m-0 flex min-h-0 flex-1 list-none flex-col gap-3 overflow-y-auto p-4 focus-visible:focus-outline-inset"
          >
            {mensagens.map((mensagem) => (
              <li
                key={mensagem.id}
                className={
                  mensagem.autor === "loja"
                    ? "max-w-[80%] self-end rounded-lg bg-primary px-3 py-2 text-primary-foreground"
                    : "max-w-[80%] self-start rounded-lg bg-muted px-3 py-2 text-foreground"
                }
              >
                <p className="m-0 text-body">{mensagem.texto}</p>
                <p className="m-0 text-meta tabular-nums">
                  {formatDate(mensagem.enviadaEm, "time")}
                </p>
              </li>
            ))}
          </ol>
          <form onSubmit={enviar} className="flex items-end gap-2 border-t border-border p-3">
            <TextField label="Mensagem" value={texto} onChange={setTexto} className="flex-1" />
            <Button
              type="submit"
              variant="flat"
              color="primary"
              prependIcon={<SendIcon aria-hidden />}
            >
              Enviar
            </Button>
          </form>
        </div>
      </Page>
    </div>
  );
}
