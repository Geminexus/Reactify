import{t as e}from"./markdown-C1JJra26.js";import{r as t,t as n}from"./define-D4OSswxm.js";import{On as r}from"./base-ui-BfAuwm1M.js";var i=`import { Button, Card, Markdown } from "@geminexus/reactify";

// A descrição vem do cadastro do produto, escrita em Markdown.
const description = \`Garrafa de **parede dupla de inox**: mantém o café quente por 12 horas e a água gelada por 24.

- Tampa rosqueável com trava
- Boca larga, para pôr gelo e lavar com escova
- Alça dobrável

*Não vai à lava-louças nem ao micro-ondas.*\`;

export default function ProductDescription() {
  return (
    <Card
      className="w-full max-w-md"
      title="Garrafa térmica de inox 750 ml"
      subtitle="Cozinha · GAR-750"
      actions={
        <>
          <span className="me-auto text-title tabular-nums">R$ 69,90</span>
          <Button variant="flat" color="primary">
            Adicionar
          </Button>
        </>
      }
    >
      <Markdown>{description}</Markdown>
    </Card>
  );
}
`,a=`import { Markdown } from "@geminexus/reactify";

const releaseNotes = \`## Loja online · versão 4.2

Esta versão muda o **checkout** e o cálculo de frete. Leia antes de atualizar o tema da loja.

### Novidades

- Pagamento por Pix com QR Code na própria página do pedido.
- Cupom de desconto aplicado também ao frete, quando a regra permitir.
- Etiqueta de envio gerada em lote, até 200 pedidos por vez.

### Prazos de entrega

| Região | Prazo | Frete grátis acima de |
| --- | ---: | ---: |
| Sudeste | 2 dias úteis | R$ 199,00 |
| Sul | 3 dias úteis | R$ 249,00 |
| Nordeste | 5 dias úteis | R$ 299,00 |

### Checklist da atualização

- [x] Fazer backup do tema atual
- [x] Conferir as regras de cupom ativas
- [ ] Testar o checkout com um pedido de teste
- [ ] Avisar o time de atendimento

### Configuração

O frete grátis passa a ser configurado no arquivo \\\`loja.config.json\\\`:

\\\`\\\`\\\`json
{
  "freteGratis": {
    "acimaDe": 199,
    "regioes": ["Sudeste", "Sul"]
  }
}
\\\`\\\`\\\`

> O prazo antigo de ~~5 dias~~ no Sul passou a **3 dias úteis** a partir de dezembro.

---

Dúvidas? Abra um chamado na [central de ajuda](https://ajuda.example.com).\`;

export default function ReleaseNotes() {
  return <Markdown className="w-full max-w-2xl">{releaseNotes}</Markdown>;
}
`,o=`import { Markdown } from "@geminexus/reactify";

const note = \`O [pedido 2026-0457](/pedidos/2026-0457) segue com a fatura [FT-2026-1187](/faturas/FT-2026-1187).

Acompanhe a entrega no [site da transportadora](https://rastreio.example.com/BR8812345) com o código **BR8812345**.\`;

export default function DeliveryNote() {
  return (
    // O relativo vai pelo \`linkRenderer\` do app; o externo abre em nova aba.
    <Markdown className="w-full max-w-xl">{note}</Markdown>
  );
}
`,s=`import { Button, Card, Markdown } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const orderNote = \`## Pedido 2026-0457

Separação concluída na quinta. Os itens seguem no mesmo volume; o cliente pediu nota única.

| Produto | Qtd. | Valor |
| --- | ---: | ---: |
| Caneca 350 ml | 24 | R$ 957,60 |
| Luminária de mesa | 2 | R$ 378,00 |
| Etiqueta adesiva | 50 | R$ 10,00 |

> Conferir as notas fiscais no recebimento.\`;

export default function OrderNote() {
  return (
    <Markdown
      className="w-full max-w-2xl"
      // A tabela entra num cartão com a ação de exportar; o \`renderDefault()\`
      // mantém a rolagem e as classes do kit.
      slots={{
        table: (_vars, renderDefault) => (
          <Card
            title="Itens do pedido"
            actions={
              <Button variant="outlined" color="neutral" prependIcon={<DownloadIcon aria-hidden />}>
                Exportar CSV
              </Button>
            }
          >
            {renderDefault()}
          </Card>
        ),
      }}
      classNames={{
        blockquote: "rounded-e-lg border-l-4 border-brand bg-muted py-2 pe-3 text-foreground",
      }}
    >
      {orderNote}
    </Markdown>
  );
}
`,c=`import { Button, Markdown } from "@geminexus/reactify";
import { SparklesIcon } from "lucide-react";
import { useEffect, useState } from "react";

const answer = \`O pedido **2026-0457** saiu do Depósito Sul na terça e chega amanhã, entre 8h e 11h.

| Volume | Itens | Peso |
| --- | ---: | ---: |
| 1 de 3 | 24 canecas | 9,6 kg |
| 2 de 3 | 2 luminárias | 3,1 kg |
| 3 de 3 | 50 etiquetas | 0,4 kg |

Para mudar a janela de entrega, use a consulta abaixo no painel:

\\\`\\\`\\\`sql
update entregas set janela = '13:00-17:00'
where pedido = '2026-0457';
\\\`\\\`\\\`\`;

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
`,l=r(),u=n({name:`Markdown`,slug:`markdown`,category:`dados`,summary:`O renderizador de Markdown do kit, com tabelas, listas de tarefa e código. Aguenta texto em stream sem piscar e não executa HTML cru.`,thumbnail:(0,l.jsx)(e,{className:`w-80`,children:`### Pedido 2026-0457

Saiu do **Depósito Sul** na terça.

- [x] Separar os volumes
- [ ] Agendar a coleta`}),thumbnailScale:.75,usage:{component:e,children:`O pedido **2026-0457** saiu para entrega. Acompanhe no [site da transportadora](https://rastreio.example.com/BR8812345).`,controls:[{prop:`externalLinks`,kind:`segment`,options:[`new-tab`,`same-tab`]},{prop:`streaming`,kind:`switch`}]},api:[`Markdown`],guide:{props:[{title:`Documento completo`,text:"Títulos, listas, tabela, lista de tarefas, citação, código com botão de copiar e link, com o GFM. O bloco cercado é o `CodeBlock` do kit, com o mesmo tema.",example:t(`markdown-documento`,{"documento.tsx":a},`wide`)},{title:`Em stream`,text:"Clique em Perguntar de novo. Com `streaming`, o fim pela metade não quebra o layout: a tabela espera a linha separadora e o código já aparece como código antes de a cerca fechar.",example:t(`markdown-stream`,{"stream.tsx":c},`wide`)},{title:`Links`,text:'O link relativo (`/pedidos/42`) vai pelo `linkRenderer` do `KitProvider`, na mesma aba, como o resto da navegação do app. O externo abre em nova aba com `rel="noreferrer noopener"`; `externalLinks="same-tab"` o mantém na mesma.',example:t(`markdown-links`,{"links.tsx":o},`wide`)},{title:`Slots e classes por elemento`,text:"`slots` troca o elemento inteiro, e `renderDefault()` desenha o padrão para embrulhá-lo sem perder a rolagem da tabela, o `rel` do link nem o nome da caixa de tarefa. `classNames` soma classes por elemento, como na citação, e `slotProps.codeBlock` ajusta o `CodeBlock` dos blocos cercados (`theme`, classes).",example:t(`markdown-slots`,{"slots.tsx":s},`wide`)}],examples:[{title:`Descrição de produto`,text:`A descrição que vem do cadastro, escrita em Markdown, dentro do cartão do produto.`,example:t(`markdown-descricao-de-produto`,{"descricao-de-produto.tsx":i})}]},a11y:{notes:["Os títulos do texto saem nos níveis escritos (`##` vira `h2`): confira se cabem na hierarquia da página.",`Cada caixa da lista de tarefas é só de leitura e tem o texto do próprio item como nome.`,"HTML cru sai como texto e link `javascript:` perde o destino; imagem de outra origem (fora de `allowedImageOrigins`) vira link."]},related:[`CodeBlock`],whenToUse:`Use para todo texto que chega em Markdown: mensagem de conversa, descrição de produto, notas de versão, arquivo \`.md\`.

- Para texto que a pessoa digitou e precisa sair como veio, use texto puro.
- Para um trecho de código isolado, use o **CodeBlock**.`});export{u as default};