# Tooltip

Dica curta ao passar o mouse ou focar com o teclado: nomeia um botão só de ícone ou mostra o atalho de uma ação.

```tsx
import { Tooltip } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `content` (obrigatória) | `ReactNode` | — | Texto curto que complementa o elemento (nunca a única forma de ler algo essencial). |
| `children` (obrigatória) | `ReactElement` | — | O elemento que recebe o foco ou o mouse; um só, interativo. |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"top"` | Lado do elemento em que o tooltip abre (troca sozinho sem espaço). Padrão: `top`. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Alinhamento do balão no lado escolhido. Padrão: `center`. |
| `delay` | `number` | — | Atraso, em ms, entre o mouse chegar ao elemento e a dica abrir. Padrão: 300. É comportamento, não animação: as durações de animação seguem só os tokens. Dentro do `KitProvider`, as dicas formam um grupo: depois de uma abrir, a vizinha abre na hora. Não vale para o `TruncatedText` (constante própria). |
| `disabled` | `boolean` | `false` | Desliga a dica sem tirar o elemento da árvore: quem alterna a dica (o item do rail recolhido e expandido) mantém o elemento, e o foco, no lugar. |
| `open` | `boolean` | — | Controlado. Sem `open`, a dica guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Estado inicial sem `open`. Padrão: `false`. |
| `openOnClick` | `boolean` | `false` | Abre também no clique e no toque, onde não há hover. O `onClick` do elemento continua valendo. Padrão: `false` (o clique fecha a dica). |
| `className` | `string` | — | Classes extras no balão; vencem as do kit no merge. Cor e estilo vão aqui, com tokens: `bg-primary text-primary-foreground`. |
| `classNames` | `ClassNames<TooltipPart>` | — | Classes por parte (`tooltipParts`): `arrow`, a seta. Acompanhe a cor do balão: `bg-primary fill-primary`. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (mouse, foco, clique com `openOnClick`, Esc, clique fora). |

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

- `classNames.arrow`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [TooltipPart](https://geminexus.github.io/Reactify/api/tipos/TooltipPart.md).

## Guia

### Props

#### Botão só de ícone

Cada botão tem o próprio `aria-label`; a dica repete o nome para quem usa o mouse. Dentro do `KitProvider`, as dicas formam um grupo: depois de uma abrir, a vizinha abre na hora.

```tsx title="acoes-da-fatura.tsx"
import { Button, Tooltip } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, MailIcon, PrinterIcon } from "lucide-react";

const actions = [
  { label: "Baixar o PDF", icon: <DownloadIcon aria-hidden /> },
  { label: "Imprimir", icon: <PrinterIcon aria-hidden /> },
  { label: "Reenviar ao cliente", icon: <MailIcon aria-hidden /> },
  { label: "Duplicar fatura", icon: <CopyIcon aria-hidden /> },
];

function InvoiceActions() {
  return (
    <div
      role="group"
      aria-label="Ações da fatura 2026-0412"
      className="flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
    >
      {/* Cada botão só de ícone tem o próprio nome; a dica o repete para quem usa o mouse. */}
      {actions.map((action) => (
        <Tooltip key={action.label} content={action.label}>
          <Button variant="text" color="neutral" size="icon" aria-label={action.label}>
            {action.icon}
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}
```

#### Motivo do desabilitado

O motivo de um botão desabilitado vai no `disabled` do `Button` (`disabled="motivo"`), que mostra a dica no mouse, no foco e no toque e a lê como descrição. Não embrulhe o botão num `Tooltip`.

```tsx title="motivo-do-desabilitado.tsx"
import { Button } from "@geminexus/reactify";
import { SendIcon } from "lucide-react";

function DisabledReason() {
  return (
    // O motivo mora no `disabled` do Button: a dica abre no mouse, no foco e no
    // toque, e o texto vira a descrição acessível. Não embrulhe num Tooltip.
    <Button
      variant="flat"
      color="primary"
      prependIcon={<SendIcon aria-hidden />}
      disabled="A fatura 2026-0412 ainda não tem nota fiscal emitida."
    >
      Enviar fatura
    </Button>
  );
}
```

#### Atalho de teclado

`content` aceita qualquer nó: aqui, o rótulo e o atalho da ação, com o `Kbd` dos primitivos. As props nativas (`id`, `data-*`) e a `ref` vão ao balão.

```tsx title="atalho.tsx"
import { Button, Tooltip } from "@geminexus/reactify";
import { Kbd, KbdGroup } from "@geminexus/reactify/primitives";
import { SaveIcon } from "lucide-react";

function ShortcutHint() {
  return (
    <Tooltip
      // `content` aceita qualquer nó: o rótulo e o atalho da ação.
      content={
        <>
          Salvar rascunho
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>S</Kbd>
          </KbdGroup>
        </>
      }
    >
      <Button variant="outlined" color="neutral" prependIcon={<SaveIcon aria-hidden />}>
        Salvar
      </Button>
    </Tooltip>
  );
}
```

#### No toque

No celular não há hover: com `openOnClick`, o toque abre a dica e o toque fora fecha. O `onClick` do botão continua valendo.

```tsx title="no-toque.tsx"
import { Button, Tooltip, useFormat } from "@geminexus/reactify";
import { InfoIcon } from "lucide-react";

function TouchHint() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex items-center gap-1 text-body">
      Frete grátis
      {/* No toque não há hover: `openOnClick` abre no toque, e o toque fora fecha. */}
      {/* Abre já aberta, para o quadro mostrar a dica; no app, quem abre é o toque. */}
      <Tooltip
        content={`Em pedidos acima de ${formatNumber("currency", 300)} para as capitais.`}
        openOnClick
        defaultOpen
      >
        <Button variant="text" color="neutral" size="icon" aria-label="Sobre o frete grátis">
          <InfoIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  );
}
```

#### Atraso

`delay` é quanto o mouse espera até a dica abrir, em milissegundos; o foco pelo teclado abre sem esperar. O padrão do app vai na chave `Tooltip` do `KitProvider.defaults`, e a instância vence.

```tsx title="atraso.tsx"
import { Button, Tooltip } from "@geminexus/reactify";

const delays = [0, 300, 800];

function TooltipDelay() {
  return (
    <div
      role="group"
      aria-label="Atrasos da dica"
      className="flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
    >
      {delays.map((delay) => (
        <Tooltip key={delay} content={`Abre depois de ${delay} ms`} delay={delay}>
          <Button variant="text" color="neutral" className="tabular-nums">
            {delay} ms
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Focar o elemento abre a dica, sem o atraso. |
| `Esc` | Fecha a dica, com o foco no lugar. |

- A dica complementa o elemento, nunca é a única forma de ler algo essencial: no toque, sem `openOnClick`, ela não abre.
- O botão só de ícone precisa do `aria-label`: a dica não lhe dá nome.
- Para texto cortado, use o **TruncatedText**, que abre o texto inteiro na dica no mouse e no foco.

## Quando usar e quando não usar

Use para nomear um botão só de ícone ou mostrar o atalho de uma ação.

- Para informação essencial, deixe-a visível: no celular não há hover.
- Para o motivo de um botão desabilitado, passe o texto em `disabled` do **Button**.
- Para conteúdo que se usa (campos, botões), use o **Popover**.

## Veja também

- [Popover](https://geminexus.github.io/Reactify/componentes/popover.md)
- [Button](https://geminexus.github.io/Reactify/componentes/button.md)
- [TruncatedText](https://geminexus.github.io/Reactify/componentes/truncated-text.md)
