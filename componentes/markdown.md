# Markdown

O renderizador de Markdown do kit, com tabelas, listas de tarefa e código. Aguenta texto em stream sem piscar e não executa HTML cru.

```tsx
import { Markdown } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `children` (obrigatória) | `string` | — | O texto em Markdown (com GFM: tabelas, listas de tarefas, riscado). |
| `streaming` | `boolean` | `false` | O texto ainda está chegando: o fim pela metade (cerca de código aberta, tabela sem a linha separadora) é tratado para não quebrar o layout nem piscar o que já apareceu. |
| `className` | `string` | — | Classes extras na raiz do texto (largura, margem). |
| `classNames` | `ClassNames<MarkdownPart>` | — | Classes por elemento (`MarkdownPart`), somadas às do padrão. Em `codeBlock`, viram o `className` do `CodeBlock`; em `table`, vão na `<table>`, em `tableFrame`, na moldura com rolagem que a envolve e em `tableBorder`, no fio de fora; a imagem de fora, que vira link, recebe as de `a`. |
| `slots` | `Slots<MarkdownSlotVars>` | — | Renderizador por elemento. **Exceção declarada do kit:** aqui o slot troca o elemento inteiro, não só o conteúdo. Para embrulhar sem perder o padrão (rolagem da tabela, `rel` do link, regra de imagem, `<label>` da tarefa), chame `renderDefault()` dentro da função. `null` não desenha o elemento. Em `p` e `li`, quando `vars.task` é verdadeiro, chame `renderDefault()`: sem ele a caixa da tarefa perde o nome acessível. Em `img`, o padrão respeita a regra de origem (imagem de fora vira link) e `vars.allowed` diz a decisão; um slot que desenha a própria `<img>` assume esse risco. |
| `slotProps` | `SlotProps<MarkdownSlotProps>` | — | Props da subpeça `codeBlock` (`MarkdownSlotProps`), somadas às do kit. @example <Markdown slotProps={{ codeBlock: { classNames: { header: "bg-muted" } } }}>{texto}</Markdown> |
| `allowedImageOrigins` | `ReadonlyArray<string>` | — | Origens (`https://arquivos.exemplo.com`) de onde imagens podem carregar, além da própria origem da tela. Imagem de outra origem vira link. |
| `externalLinks` | `MarkdownExternalLinks` | `"new-tab"` | Onde abre o link externo (com esquema, como `https://`): `"new-tab"` (padrão) abre em nova aba com `rel="noreferrer noopener"`; `"same-tab"` abre na mesma. O link relativo (`/pedidos/42`) e o absoluto da origem da tela abrem sempre na mesma aba, pelo `linkRenderer` do `KitProvider` (o da mesma origem, depois da montagem: no servidor ele sai como externo). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

- `slots.h1`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.h2`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.h3`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.h4`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.h5`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.h6`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.p`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars & { task: boolean; }>`
- `slots.ul`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.ol`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.li`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars & { task: boolean; }>`
- `slots.a`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ href?: string \| undefined; children: ReactNode; }>`
- `slots.strong`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.em`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.del`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.blockquote`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.hr`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<Record<string, never>>`
- `slots.code`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.codeBlock`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ code: string; language?: string \| undefined; }>`
- `slots.table`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.thead`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.tr`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars>`
- `slots.th`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars & { style?: CSSProperties \| undefined; }>`
- `slots.td`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ChildrenVars & { style?: CSSProperties \| undefined; }>`
- `slots.img`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ src: string; alt: string; allowed: boolean; }>`
- `slots.taskCheckbox`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ checked: boolean; }>`

### Partes

- `classNames.h1`
- `classNames.h2`
- `classNames.h3`
- `classNames.h4`
- `classNames.h5`
- `classNames.h6`
- `classNames.p`
- `classNames.ul`
- `classNames.ol`
- `classNames.li`
- `classNames.a`
- `classNames.strong`
- `classNames.em`
- `classNames.del`
- `classNames.blockquote`
- `classNames.hr`
- `classNames.code`
- `classNames.codeBlock`
- `classNames.table`
- `classNames.tableBorder`
- `classNames.tableFrame`
  - `data-scroll-start`: A tabela não cabe e há coluna escondida antes da vista (a moldura rola).
  - `data-scroll-end`: A tabela não cabe e há coluna escondida depois da vista (a moldura rola).
- `classNames.thead`
- `classNames.tr`
- `classNames.th`
- `classNames.td`
- `classNames.img`
- `classNames.taskCheckbox`

Tipos do kit citados: [ChildrenVars](https://geminexus.github.io/Reactify/api/tipos/ChildrenVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [MarkdownExternalLinks](https://geminexus.github.io/Reactify/api/tipos/MarkdownExternalLinks.md), [MarkdownPart](https://geminexus.github.io/Reactify/api/tipos/MarkdownPart.md), [MarkdownSlotProps](https://geminexus.github.io/Reactify/api/tipos/MarkdownSlotProps.md), [MarkdownSlotVars](https://geminexus.github.io/Reactify/api/tipos/MarkdownSlotVars.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Guia

### Props

#### Documento completo

Títulos, listas, tabela, lista de tarefas, citação, código com botão de copiar e link, com o GFM. O bloco cercado é o `CodeBlock` do kit, com o mesmo tema.

```tsx title="documento.tsx"
import { Markdown } from "@geminexus/reactify";

const releaseNotes = `## Loja online · versão 4.2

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

O frete grátis passa a ser configurado no arquivo \`loja.config.json\`:

\`\`\`json
{
  "freteGratis": {
    "acimaDe": 199,
    "regioes": ["Sudeste", "Sul"]
  }
}
\`\`\`

> O prazo antigo de ~~5 dias~~ no Sul passou a **3 dias úteis** a partir de dezembro.

---

Dúvidas? Abra um chamado na [central de ajuda](https://ajuda.example.com).`;

function ReleaseNotes() {
  return <Markdown className="w-full max-w-2xl">{releaseNotes}</Markdown>;
}
```

#### Em stream

Clique em Perguntar de novo. Com `streaming`, o fim pela metade não quebra o layout: a tabela espera a linha separadora e o código já aparece como código antes de a cerca fechar.

```tsx title="stream.tsx"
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

function StreamedAnswer() {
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
```

#### Links

O link relativo (`/pedidos/42`) vai pelo `linkRenderer` do `KitProvider`, na mesma aba, como o resto da navegação do app. O externo abre em nova aba com `rel="noreferrer noopener"`; `externalLinks="same-tab"` o mantém na mesma.

```tsx title="links.tsx"
import { Markdown } from "@geminexus/reactify";

const note = `O [pedido 2026-0457](/pedidos/2026-0457) segue com a fatura [FT-2026-1187](/faturas/FT-2026-1187).

Acompanhe a entrega no [site da transportadora](https://rastreio.example.com/BR8812345) com o código **BR8812345**.`;

function DeliveryNote() {
  return (
    // O relativo vai pelo `linkRenderer` do app; o externo abre em nova aba.
    <Markdown className="w-full max-w-xl">{note}</Markdown>
  );
}
```

#### Slots e classes por elemento

`slots` troca o elemento inteiro, e `renderDefault()` desenha o padrão para embrulhá-lo sem perder a rolagem da tabela, o `rel` do link nem o nome da caixa de tarefa. `classNames` soma classes por elemento, como na citação, e `slotProps.codeBlock` ajusta o `CodeBlock` dos blocos cercados (`theme`, classes).

```tsx title="slots.tsx"
import { Button, Card, Markdown } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const orderNote = `## Pedido 2026-0457

Separação concluída na quinta. Os itens seguem no mesmo volume; o cliente pediu nota única.

| Produto | Qtd. | Valor |
| --- | ---: | ---: |
| Caneca 350 ml | 24 | R$ 957,60 |
| Luminária de mesa | 2 | R$ 378,00 |
| Etiqueta adesiva | 50 | R$ 10,00 |

> Conferir as notas fiscais no recebimento.`;

function OrderNote() {
  return (
    <Markdown
      className="w-full max-w-2xl"
      // A tabela entra num cartão com a ação de exportar; o `renderDefault()`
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
```

### Exemplos

#### Descrição de produto

A descrição que vem do cadastro, escrita em Markdown, dentro do cartão do produto.

```tsx title="descricao-de-produto.tsx"
import { Button, Card, Markdown } from "@geminexus/reactify";

// A descrição vem do cadastro do produto, escrita em Markdown.
const description = `Garrafa de **parede dupla de inox**: mantém o café quente por 12 horas e a água gelada por 24.

- Tampa rosqueável com trava
- Boca larga, para pôr gelo e lavar com escova
- Alça dobrável

*Não vai à lava-louças nem ao micro-ondas.*`;

function ProductDescription() {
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
```

## Acessibilidade

- Os títulos do texto saem nos níveis escritos (`##` vira `h2`): confira se cabem na hierarquia da página.
- Cada caixa da lista de tarefas é só de leitura e tem o texto do próprio item como nome.
- HTML cru sai como texto e link `javascript:` perde o destino; imagem de outra origem (fora de `allowedImageOrigins`) vira link.

## Quando usar e quando não usar

Use para todo texto que chega em Markdown: mensagem de conversa, descrição de produto, notas de versão, arquivo `.md`.

- Para texto que a pessoa digitou e precisa sair como veio, use texto puro.
- Para um trecho de código isolado, use o **CodeBlock**.

## Veja também

- [CodeBlock](https://geminexus.github.io/Reactify/componentes/code-block.md)
