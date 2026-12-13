# Progress

O andamento de uma tarefa longa, em barra ou em anel, com a porcentagem ou sem saber quanto falta.

```tsx
import { Progress } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `label` | `ReactNode` | — | O que está andando ("Importando pedidos"); é o nome acessível. Sem ele, o nome é `messages.loading` ("Carregando") e o rótulo fica oculto. Aceita um nó (com ênfase, selo); então passe `textValue`, que dá o nome acessível. |
| `textValue` | `string` | — | O texto do `label` quando ele não é texto; o nome acessível da barra. |
| `value` | `number` | — | De 0 a `max`. Ausente = indeterminado (não sabemos quanto falta): um traço percorre a barra, ou um arco gira no anel; no movimento reduzido, a barra ou o anel fica cheio e esmaecido, parado. |
| `max` | `number` | `100` | Valor que fecha a tarefa (`value === max` é 100%). Padrão: 100. |
| `formatValue` | `(value: number, max: number) => string` | — | Texto do valor, mostrado e anunciado (`aria-valuetext`): `(3, 18) => "3 de 18 arquivos"`. Sem ele, o valor é a porcentagem de `value/max`. |
| `size` | `ProgressSize` | `"md"` | Tamanho: `sm`, `md` (padrão), `lg` ou um número em px. Ver `ProgressSize`. |
| `type` | `ProgressType` | `"linear"` | `linear` (padrão) é a barra; `circular`, o anel. |
| `showValue` | `boolean` | — | Mostra a porcentagem: ao lado do rótulo na barra, no centro do anel. |
| `hideLabel` | `boolean` | — | Rótulo só para leitor de tela, quando o lugar já diz o que carrega (a barra sob o cabeçalho da `DataTable`, a do arquivo no `FileField`). |
| `color` | `KitColor` | `"progress"` | Cor do traço: um tom do kit ou uma cor CSS livre. Padrão `progress`, o índigo de andamento (a primária da marca fica só no botão principal). Todo tom passa 3:1 contra o trilho e as superfícies (`warning` usa a cor de texto do tom, mais escura que o amarelo sólido). Com cor livre, o contraste fica com quem passa a cor. |
| `className` | `string` | — | Classes do root. No anel, `--progress-size` sobrescreve o diâmetro que `size` dá (`[--progress-size:--spacing(10)]`), na instância ou num ancestral. Abaixo de 56px o valor fica oculto. |
| `classNames` | `ClassNames<ProgressPart>` | — | Classes por parte (`progressParts`): `label`, `track` (o trilho da barra ou o círculo de fundo do anel), `indicator` (o traço de progresso) e `value` (a porcentagem). No anel, a cor do traço vem de `stroke-*`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `className`
  - `data-indeterminate`: Sem `value`: não se sabe quanto falta.
  - `data-progressing`: Com `value` abaixo de `max`.
  - `data-complete`: `value` chegou a `max`.
  - `data-type` (`"linear" | "circular"`): A forma em vigor (`type`): barra ou anel.
- `classNames.label`
  - `data-indeterminate`: Sem `value`: não se sabe quanto falta.
  - `data-progressing`: Com `value` abaixo de `max`.
  - `data-complete`: `value` chegou a `max`.
- `classNames.track`
  - `data-indeterminate`: Sem `value`: não se sabe quanto falta.
  - `data-progressing`: Com `value` abaixo de `max`.
  - `data-complete`: `value` chegou a `max`.
- `classNames.indicator`
  - `data-indeterminate`: Sem `value`: não se sabe quanto falta.
  - `data-progressing`: Com `value` abaixo de `max`.
  - `data-complete`: `value` chegou a `max`.
- `classNames.value`
  - `data-indeterminate`: Sem `value`: não se sabe quanto falta.
  - `data-progressing`: Com `value` abaixo de `max`.
  - `data-complete`: `value` chegou a `max`.

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [ProgressPart](https://geminexus.github.io/Reactify/api/tipos/ProgressPart.md), [ProgressSize](https://geminexus.github.io/Reactify/api/tipos/ProgressSize.md), [ProgressType](https://geminexus.github.io/Reactify/api/tipos/ProgressType.md).

## Anatomia

- `className`: Raiz
- `classNames.label`: Rótulo
- `classNames.track`: Trilho
- `classNames.indicator`: Traço do andamento
- `classNames.value`: Valor

## Guia

### Props

#### Barra e anel

`type="linear"` (padrão) é a barra, que ocupa a largura do contêiner; `type="circular"` é o anel, para onde não há largura. `showValue` mostra a porcentagem ao lado do rótulo ou no centro do anel.

```tsx title="barra-e-anel.tsx"
import { Progress } from "@geminexus/reactify";

function BarAndRing() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress label="Importando pedidos" value={40} showValue />
      <div className="flex flex-wrap items-center gap-6">
        <Progress type="circular" label="Sincronizando clientes" value={72} showValue />
        <Progress type="circular" label="Backup das faturas" value={100} showValue />
      </div>
    </div>
  );
}
```

#### Indeterminado

Sem `value`, a peça diz que algo anda sem dizer quanto falta: um traço percorre a barra, ou um arco gira no anel. No movimento reduzido, fica cheia e esmaecida, parada.

```tsx title="indeterminado.tsx"
import { Progress } from "@geminexus/reactify";

function Indeterminate() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress label="Gerando relatório de vendas" />
      <Progress type="circular" label="Calculando frete" />
    </div>
  );
}
```

#### Máximo e texto do valor

`max` é o valor que fecha a tarefa (padrão 100); sem `formatValue`, o valor mostrado é a porcentagem de `value/max`. Com ele, o texto é seu, mostrado e anunciado.

```tsx title="texto-do-valor.tsx"
import { Progress } from "@geminexus/reactify";

function ValueText() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Progress
        label="Enviando fotos do produto"
        value={3}
        max={18}
        showValue
        formatValue={(value, max) => `${value} de ${max} arquivos`}
      />
      <Progress label="Conferindo itens do pedido" value={9} max={18} showValue />
    </div>
  );
}
```

#### Tamanho

`size` é `sm`, `md` (padrão) ou `lg`, ou um número em px: no anel, o diâmetro (32, 56 e 80px); na barra, a altura do trilho (4, 6 e 10px). Abaixo de 56px, o anel não mostra o valor.

```tsx title="tamanhos.tsx"
import { Progress } from "@geminexus/reactify";

function Sizes() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-wrap items-center gap-6">
        <Progress type="circular" size="sm" label="Pequeno" value={40} hideLabel />
        <Progress type="circular" size="md" label="Médio" value={40} showValue hideLabel />
        <Progress type="circular" size="lg" label="Grande" value={40} showValue hideLabel />
      </div>
      <div className="flex flex-col gap-4">
        <Progress size="sm" label="Trilho de 4px (sm)" value={40} />
        <Progress size="md" label="Trilho de 6px (md)" value={40} />
        <Progress size="lg" label="Trilho de 10px (lg)" value={40} />
      </div>
    </div>
  );
}
```

#### Cor

O padrão é `progress`, o índigo de andamento. Use outro tom para o significado (`success`, `warning`, `danger`), não para enfeitar; `color` aceita também uma cor CSS.

```tsx title="cores.tsx"
import { Progress } from "@geminexus/reactify";

function ProgressColors() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Progress label="Importando produtos" value={60} showValue />
      <Progress label="Meta de vendas do mês" value={92} showValue color="success" />
      <Progress label="Espaço do armazém ocupado" value={85} showValue color="warning" />
      <Progress label="Limite de crédito usado" value={98} showValue color="danger" />
    </div>
  );
}
```

### Exemplos

#### Envio de nota fiscal

Cada etapa avança a barra; `max` é o número de etapas e `formatValue` diz em qual se está. No fim, o aviso de sucesso toma o lugar da barra. Clique em Emitir nota.

```tsx title="envio-de-nota.tsx"
import { Alert, Button, Card, Progress, useFormat } from "@geminexus/reactify";
import { ReceiptTextIcon, RotateCcwIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { steps } from "./etapas";

function InvoiceSending() {
  const { formatNumber } = useFormat();
  // `null`: parado; um número: quantas etapas já terminaram.
  const [done, setDone] = useState<number | null>(null);
  const sending = done !== null && done < steps.length;
  const finished = done === steps.length;

  // O servidor de mentira do exemplo: uma etapa a cada 900 ms.
  useEffect(() => {
    if (!sending) return;
    const timer = setTimeout(() => setDone((current) => (current ?? 0) + 1), 900);
    return () => clearTimeout(timer);
  }, [sending, done]);

  return (
    <Card
      title="Nota fiscal do pedido #4821"
      subtitle="Mercado Bom Preço"
      className="w-full max-w-md"
    >
      <div className="flex flex-col gap-4">
        {done === null && (
          <p className="text-ui text-muted-foreground">
            14 itens, {formatNumber("currency", 1249.9)}. A nota vai à Sefaz e depois ao e-mail do
            cliente.
          </p>
        )}
        {sending && (
          <Progress
            label={steps[done]}
            value={done}
            max={steps.length}
            showValue
            formatValue={(value, max) => `Etapa ${value + 1} de ${max}`}
          />
        )}
        {finished && (
          <Alert tone="success" title="Nota emitida">
            A nota 000.481 foi autorizada e enviada ao cliente.
          </Alert>
        )}
        <div className="flex flex-wrap gap-2">
          {finished ? (
            <Button prependIcon={<RotateCcwIcon aria-hidden />} onClick={() => setDone(null)}>
              Recomeçar
            </Button>
          ) : (
            <Button
              variant="flat"
              color="primary"
              prependIcon={<ReceiptTextIcon aria-hidden />}
              loading={sending}
              onClick={() => setDone(0)}
            >
              Emitir nota
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
```

```ts title="etapas.ts"
export const steps = [
  "Assinando a nota",
  "Enviando à Sefaz",
  "Aguardando a autorização",
  "Enviando ao cliente",
];
```

#### Anexos do pedido

Um anel de 40px ao lado de cada arquivo, com `hideLabel`: o nome do arquivo já diz o que carrega. O terceiro ainda não sabe o tamanho e fica indeterminado.

```tsx title="anexos-do-pedido.tsx"
import { Card, Progress } from "@geminexus/reactify";

import { uploads } from "./anexos";

function OrderAttachments() {
  return (
    <Card title="Anexos do pedido #4821" className="w-full max-w-md">
      <ul className="flex flex-col gap-3">
        {uploads.map((file) => (
          <li key={file.name} className="flex items-center gap-3">
            {/* O lugar já diz o que carrega: o rótulo fica só para o leitor de tela. */}
            <Progress
              type="circular"
              size={40}
              label={`Enviando ${file.name}`}
              value={file.progress}
              hideLabel
              className="shrink-0"
            />
            <span className="min-w-0 text-ui break-all">{file.name}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
```

```ts title="anexos.ts"
// `progress` ausente: o tamanho do arquivo ainda não é conhecido.
export const uploads: { name: string; progress?: number }[] = [
  { name: "contrato-fornecedor-2026.pdf", progress: 82 },
  { name: "fotos-do-produto-lote-14-cadeira-ergonomica-preta.zip", progress: 37 },
  { name: "planilha-de-precos.xlsx" },
];
```

## Acessibilidade

- É uma `progressbar` com o rótulo como nome; sem `label`, o nome é “Carregando”. Com `hideLabel`, o rótulo fica só para o leitor de tela.
- `aria-valuenow` acompanha o valor, e o texto de `formatValue` vira o `aria-valuetext`; no indeterminado, nenhum número é anunciado.
- O traço passa 3:1 contra o trilho e as superfícies em todo tom do kit.

## Quando usar e quando não usar

Use para uma tarefa longa: importação, envio de arquivo, emissão de nota.

- Para carregar uma tela, use o **Skeleton**, com a forma do conteúdo.
- Para a ação curta de um botão, use o `loading` do **Button**.

## Veja também

- [Skeleton](https://geminexus.github.io/Reactify/componentes/skeleton.md)
- [Toaster](https://geminexus.github.io/Reactify/componentes/toaster.md)
