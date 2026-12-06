import { Button, Markdown } from "@geminexus/reactify";
import { SparklesIcon } from "lucide-react";
import { useEffect, useState } from "react";

const answer = `O pedido **2026-0457** saiu do Depósito Sul na terça e chega amanhã, entre 8h e 11h.

| Volume | Itens | Peso |
| --- | ---: | ---: |
| 1 de 3 | 24 canecas | 9,6 kg |
| 2 de 3 | 2 luminárias | 3,1 kg |
| 3 de 3 | 50 etiquetas | 0,4 kg |

Para mudar a janela de entrega, use a consulta abaixo no painel:

\`\`\`sql
update entregas set janela = '13:00-17:00'
where pedido = '2026-0457';
\`\`\``;

export default function StreamedAnswer() {
  const [length, setLength] = useState(answer.length);
  const streaming = length < answer.length;
  // A resposta chega aos poucos, como a de um assistente.
  useEffect(() => {
    if (!streaming) return;
    const timer = setTimeout(() => setLength((current) => current + 5), 30);
    return () => clearTimeout(timer);
  }, [length, streaming]);
  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-3">
      <Button
        variant="outlined"
        color="neutral"
        size="sm"
        prependIcon={<SparklesIcon aria-hidden />}
        disabled={streaming ? "A resposta ainda está chegando." : undefined}
        onClick={() => setLength(0)}
      >
        Perguntar de novo
      </Button>
      <Markdown streaming={streaming}>{answer.slice(0, length)}</Markdown>
    </div>
  );
}
