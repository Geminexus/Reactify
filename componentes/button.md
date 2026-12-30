# Button

Dispara uma ação ou leva a outra página. Diz por que está desabilitado, mostra o carregando e confirma antes de destruir.

```tsx
import { Button } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `size` (aceita breakpoint) | `"sm" \| "md" \| "lg" \| "xl" \| "icon" \| Partial<Record<"mobile" \| KitBreakpointName, "sm" \| "md" \| "lg" \| "xl">> \| Partial<Record<"mobile" \| KitBreakpointName, ButtonSizeName>>` | `"md"` | `sm` para listas densas; `lg` para a ação de uma tela vazia; `xl` para a chamada principal de uma página de apresentação ou de entrada (56px no toque, 48px a partir de `sm`). Padrão: `md`. Aceita valor por breakpoint (`{ base: "sm", md: "md" }`), resolvido por CSS. |
| `disabled` | `boolean \| string` | — | Bloqueia a ação. Texto não vazio é o motivo: o botão segue desabilitado, mas focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a descrição acessível. Prefira o motivo a um botão mudo sempre que a pessoa puder resolver o bloqueio ("Sem estoque no depósito"). Com motivo, o Button renderiza um irmão `sr-only` (a descrição) ao lado do `<button>`. Evite pais sensíveis à posição dos filhos (`ButtonGroup`, `last:`, `space-x-*`): o irmão conta como filho. |
| `block` (aceita breakpoint) | `Responsive<boolean>` | — | Ocupa a largura toda do contêiner (`w-full`). Aceita valor por breakpoint, resolvido por CSS (sem esperar a hidratação): `block={{ mobile: true }}` é a largura toda só no celular, como no rodapé de um formulário. |
| `variant` | `KitVariant` | `"outlined"` | Estilo da superfície (vocabulário do kit). `outlined`: as ações comuns. `flat`: a ação principal da área, uma por vez. `text`: ação discreta em barra ou linha. `tonal`: destaque suave. `plain`: navegação dentro do texto, com o sublinhado da marca. `solo`: fundo neutro sem borda, com o `color` só no texto e no ícone. Padrão: `outlined`. |
| `color` | `KitColor` | `"neutral"` | Papel da ação: um tom do kit ou uma cor livre. `primary` para a ação principal; `destructive` apaga ou interrompe (sempre com ícone e texto). Padrão: `neutral`. |
| `rounded` | `KitRounded` | — | Raio no lugar do raio do papel do botão. |
| `prependIcon` | `ReactNode` | — | Ícone antes do rótulo. Decorativo: fica fora do nome acessível. |
| `appendIcon` | `ReactNode` | — | Ícone depois do rótulo. Decorativo: fica fora do nome acessível. |
| `loading` | `boolean` | — | Em andamento: bloqueia novos cliques sem tirar o foco do botão. Só o `prependIcon` (ou um `<svg>` que seja filho direto) cede o lugar ao indicador; sem ele, o indicador cobre o conteúdo, que fica transparente no lugar, e a largura e o nome acessível não mudam. Em `text` e `plain` sem ícone, que não têm caixa, o indicador entra antes do rótulo, que continua visível. O rótulo fica o mesmo enquanto carrega: trocar o texto ("Salvar" → "Salvando") muda a largura do botão. O indicador e o `aria-busy` dizem que a ação está em andamento; o resultado se anuncia depois (`success` ou o erro da tela). |
| `loadingVariant` | `"spinner" \| "border"` | `"spinner"` | Como o `loading` aparece. `spinner`: o indicador girando, como descrito em `loading`. `border`: um traço percorre a borda do botão e o conteúdo fica como está, à vista; o botão segue bloqueado, focável e com `aria-busy`. Para a ação cujo rótulo precisa continuar legível enquanto corre. Padrão: `spinner`. |
| `success` | `boolean` | — | A ação terminou bem: o conteúdo dá lugar ao ✓ e ao `successLabel` (no `size="icon"`, só o ✓; o `aria-label` continua sendo o nome), e o rótulo é anunciado ao leitor de tela. O sucesso volta sozinho ao normal depois de `Timing.success` (padrão 2000 ms) e chama o `onSuccessEnd`. Para um novo sucesso, o app passa `success` a `false` e depois a `true`: um novo ciclo de `loading` com `success` parado em `true` não o mostra de novo. Montar já com `true` mostra o sucesso, mas não anuncia (o sucesso veio antes do botão existir). `loading` vence se os dois vierem, e o tempo só conta depois. O anúncio sai pela região viva única do kit (`useAnnounce`), sem nó extra ao lado do `<button>`. Passe `success={false}` desde a montagem, nunca `undefined` até o sucesso: a prop presente liga o estado, com as camadas normal e de sucesso sempre montadas na mesma célula (a maior define a largura, que não muda na troca nem na volta). Ir de `undefined` para `true` remonta o conteúdo e a largura salta (o anúncio sai igual). |
| `successLabel` | `string` | — | Rótulo curto do sucesso. Padrão: o `saved` das mensagens do kit ("Salvo"). |
| `className` | `string` | — | Classes extras no botão; vencem as do kit no merge. |
| `classNames` | `ClassNames<ButtonPart, ButtonClassState>` | — | Classes por parte (`buttonParts`); somam às do kit e às dos padrões. Cada parte aceita texto ou função do estado (`ButtonClassState`): `{ spinner: ({ loading }) => (loading ? "text-primary" : undefined) }`. |
| `slotProps` | `SlotProps<ButtonSlotProps>` | — | Props das subpeças do kit (`ButtonSlotProps`): `tooltip`, a dica do motivo do desabilitado. Somam às do kit e às dos padrões (`KitDefaults`, chave `Button`); a instância vence. @example <Button disabled="Sem estoque" slotProps={{ tooltip: { side: "bottom" } }}>Vender</Button> |
| `feedback` | `ButtonFeedback` | — | Retorno a cada disparo (`ButtonFeedback`): a vibração (`haptic`), a animação `pop` do kit e as portas da animação do app: o `data-feedback` da raiz (`odd`/`even`, alternado), a parte `feedbackContent` (remonta a cada disparo) e o `slots.feedbackEffect`. Nunca dispara na montagem. Roda depois do `onClick`; o `event.preventDefault()` nele cancela o disparo. @example <Button size="icon" variant="text" aria-label="Favoritar" defaultPressed={false} pressedIcon={<HeartIcon fill="currentColor" aria-hidden />} feedback={{ haptic: "tap", animation: "pop" }}><HeartIcon aria-hidden /></Button> |
| `slots` | `Slots<ButtonSlotVars>` | — | Conteúdo trocável por parte (`ButtonSlotVars`): `feedbackEffect`, a camada de efeito de cada disparo do `feedback`. @example slots={{ feedbackEffect: ({ reducedMotion, done }) => (reducedMotion ? null : <Burst onEnd={done} />) }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `children` | `ReactNode` | — | Conteúdo do botão: o rótulo. |
| `href` | `string` | — | Destino: o botão vira o link do app (`linkRenderer` do kit), com a cara de botão e o papel de link. Desabilitado ou carregando, volta a ser um `<button>` desabilitado, que não navega. Com `render`, vale o `render`. |
| `pressed` | `boolean` | — | Botão de alternância (favoritar, seguir, silenciar), controlado: marcado ou não. Com `pressed`, `defaultPressed` ou `onPressedChange`, o botão ganha `aria-pressed` e `data-pressed` e o clique alterna o estado (o `onClick` roda antes; `event.preventDefault()` nele não alterna). Marcado, o `outlined` e o `text` ganham o fundo `tonal` da cor, e o `tonal`, o `flat`; o `flat` e o `plain` ficam como estão (use o `pressedIcon`). O rótulo não muda: o estado sai do `aria-pressed`. |
| `defaultPressed` | `boolean` | — | Estado inicial da alternância, sem controlar. Ver `pressed`. |
| `pressedIcon` | `ReactNode` | — | O ícone do estado marcado (o coração cheio): toma o lugar do `prependIcon` (ou, sem ele, do `appendIcon`; no `size="icon"` sem os dois, do conteúdo). Sem ícone nenhum, entra antes do rótulo. |
| `target` | `string` | — | Alvo do link. Em `_blank`, o `rel` ganha `noopener noreferrer`. |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSuccessEnd` | `() => void` | Chamado quando o sucesso some, `Timing.success` (padrão 2000 ms) depois de o sucesso aparecer (`success` em `true` e sem `loading`). |
| `onPressedChange` | `(pressed: boolean) => void` | Chamado a cada alternância pedida, com o estado novo. |

### Slots

- `slots.feedbackEffect`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ButtonFeedbackEffectVars>`

### Partes

- `className`
  - `data-variant` (`"flat" | "tonal" | "outlined" | "text" | "plain" | "solo"`): O estilo da superfície em vigor (`variant`).
  - `data-color`: O papel em vigor (`color`): um tom do kit ou a cor livre dada.
  - `data-loading`: Em andamento (`loading`).
  - `data-success`: O sucesso à vista (`success`).
  - `data-pressed`: Botão de alternância marcado (`pressed` ou `defaultPressed`); o `aria-pressed` diz o mesmo.
  - `data-disabled`: Bloqueado: `disabled` (com ou sem motivo) ou carregando.
  - `data-feedback` (`"odd" | "even"`): Cada disparo do `feedback` (nunca na montagem): `odd` no 1º, `even` no 2º e assim alternado, para a animação da raiz recomeçar (o mesmo `@keyframes` sob dois nomes, um por valor). Ausente antes do 1º disparo.
- `classNames.prependIcon`
- `classNames.appendIcon`
- `classNames.spinner`
- `classNames.success`
- `classNames.feedbackContent`
  - `data-feedback`: A parte remontou num disparo do `feedback`: a animação dela (`data-feedback:` no `classNames.feedbackContent`) começa do zero a cada disparo, com um nome só.
- `classNames.feedbackEffect`

Tipos do kit citados: [ButtonClassState](https://geminexus.github.io/Reactify/api/tipos/ButtonClassState.md), [ButtonFeedback](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedback.md), [ButtonFeedbackEffectVars](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedbackEffectVars.md), [ButtonPart](https://geminexus.github.io/Reactify/api/tipos/ButtonPart.md), [ButtonSizeName](https://geminexus.github.io/Reactify/api/tipos/ButtonSizeName.md), [ButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotProps.md), [ButtonSlotVars](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitBreakpointName](https://geminexus.github.io/Reactify/api/tipos/KitBreakpointName.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [KitVariant](https://geminexus.github.io/Reactify/api/tipos/KitVariant.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Anatomia

- `className`: Raiz
- `classNames.prependIcon`: Ícone do início
- `classNames.appendIcon`: Ícone do fim
- `classNames.spinner`: Indicador do carregando
- `classNames.success`: Camada do sucesso (✓ e rótulo)
- `classNames.feedbackContent`: Conteúdo que remonta a cada disparo (só com `feedback`)
- `classNames.feedbackEffect`: Camada de efeito do disparo (só com `feedback`)

## Guia

### Props

#### Variante

Cinco estilos; o padrão é `"outlined"`. Um `flat` com `color="primary"` por área, para a ação principal; `text` e `plain` para as discretas.

```tsx title="variantes.tsx"
import { Button } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, ReceiptTextIcon } from "lucide-react";

function AcoesDaFatura() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flat" color="primary" prependIcon={<ReceiptTextIcon aria-hidden />}>
        Emitir fatura
      </Button>
      <Button variant="tonal" prependIcon={<CopyIcon aria-hidden />}>
        Duplicar
      </Button>
      <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar CSV</Button>
      <Button variant="text">Ver histórico</Button>
      <Button variant="plain">Cancelar</Button>
    </div>
  );
}
```

#### Cor

A cor diz o papel: `primary` para a ação principal, `success` para concluir e `destructive` para apagar ou recusar, sempre com ícone e texto. O padrão é `"neutral"`; `color` aceita também uma cor CSS (`color="#0F766E"`).

```tsx title="cores.tsx"
import { Button } from "@geminexus/reactify";
import { BanIcon, CheckIcon, TruckIcon } from "lucide-react";

function ConferenciaDaEntrega() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div>
        <p className="m-0 font-semibold">Entrega 8812 · Rota Centro</p>
        <p className="m-0 text-meta text-muted-foreground">
          Padaria Estrela · 14 volumes · saída às 9h40
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="flat" color="success" prependIcon={<CheckIcon aria-hidden />}>
          Confirmar entrega
        </Button>
        <Button color="primary" prependIcon={<TruckIcon aria-hidden />}>
          Reagendar
        </Button>
        <Button variant="text" color="destructive" prependIcon={<BanIcon aria-hidden />}>
          Recusar
        </Button>
      </div>
    </div>
  );
}
```

#### Tamanho

`sm` serve a listas densas e barras de filtro; `md` é o padrão e segue a densidade; `lg` é a ação de uma tela vazia; `xl` é a chamada principal de uma página de apresentação ou de entrada (56px no toque, 48px a partir de `sm`). `size` aceita valor por breakpoint, resolvido por CSS.

```tsx title="tamanhos.tsx"
import { Button, Stack } from "@geminexus/reactify";
import { ArrowRightIcon } from "lucide-react";

function Sizes() {
  return (
    <Stack gap="lg" align="start">
      <Stack direction="horizontal" gap="sm" align="center">
        <Button variant="flat" color="primary" size="sm">
          Filtrar
        </Button>
        <Button variant="flat" color="primary">
          Salvar pedido
        </Button>
        <Button variant="flat" color="primary" size="lg">
          Criar o primeiro pedido
        </Button>
        <Button
          variant="flat"
          color="primary"
          size="xl"
          appendIcon={<ArrowRightIcon aria-hidden />}
        >
          Começar grátis
        </Button>
      </Stack>
      {/* Por breakpoint: `lg` no celular e `xl` a partir de 768px. */}
      <Button variant="outlined" size={{ base: "lg", md: "xl" }}>
        Falar com vendas
      </Button>
    </Stack>
  );
}
```

#### Carregando e sucesso

Clique para salvar: `loading` bloqueia novos cliques sem tirar o foco nem mudar a largura, e `success` mostra o ✓ com "Salvo" (ou o `successLabel`), anuncia ao leitor de tela e volta sozinho. Comece com `success={false}`, e não `undefined`, para a largura não saltar.

```tsx title="salvar.tsx"
import { Button } from "@geminexus/reactify";
import { SaveIcon, SendIcon } from "lucide-react";
import { useState } from "react";

// O servidor de mentira do exemplo: responde em pouco mais de um segundo.
const salvarNoServidor = () => new Promise((resolve) => setTimeout(resolve, 1200));

function useSalvar() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  return {
    loading,
    success,
    // O sucesso some sozinho; desligá-lo deixa o próximo clique mostrar de novo.
    onSuccessEnd: () => setSuccess(false),
    onClick: async () => {
      setLoading(true);
      await salvarNoServidor();
      setLoading(false);
      setSuccess(true);
    },
  };
}

function SalvarProduto() {
  const salvar = useSalvar();
  const publicar = useSalvar();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flat" color="primary" prependIcon={<SaveIcon aria-hidden />} {...salvar}>
        Salvar produto
      </Button>
      <Button prependIcon={<SendIcon aria-hidden />} successLabel="Publicado" {...publicar}>
        Publicar no catálogo
      </Button>
    </div>
  );
}
```

#### Desabilitado com motivo

Passe o motivo como texto em `disabled`: o botão continua focável, mostra a dica no mouse, no foco e no toque, e o motivo vira a descrição acessível. `slotProps.tooltip` ajusta a dica (`side`, `align`, classes).

```tsx title="desabilitado-com-motivo.tsx"
import { Button } from "@geminexus/reactify";
import { PackageIcon, ReceiptTextIcon } from "lucide-react";

function ReservaDeEstoque() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="flat"
        color="primary"
        prependIcon={<PackageIcon aria-hidden />}
        disabled="Sem estoque no depósito. Chega na sexta, dia 12."
      >
        Reservar produto
      </Button>
      <Button
        prependIcon={<ReceiptTextIcon aria-hidden />}
        disabled="Selecione ao menos um pedido na lista."
      >
        Emitir 0 faturas
      </Button>
    </div>
  );
}
```

#### Só ícone

`size="icon"` exige `aria-label` no tipo: sem ele, não compila. O ícone vai com `aria-hidden`.

```tsx title="so-icone.tsx"
import { Button } from "@geminexus/reactify";
import { PencilIcon, PrinterIcon, RefreshCwIcon } from "lucide-react";

function BarraDaTarefa() {
  return (
    <div className="flex w-full max-w-md items-center gap-2 rounded-lg border border-border bg-card px-4 py-2">
      <p className="m-0 min-w-0 flex-1 font-semibold">Conferir o estoque do depósito 2</p>
      <Button variant="text" size="icon" aria-label="Editar a tarefa">
        <PencilIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Imprimir a tarefa">
        <PrinterIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Atualizar a tarefa">
        <RefreshCwIcon aria-hidden />
      </Button>
    </div>
  );
}
```

#### Retorno ao ativar

Toque no coração: `feedback` vibra o aparelho (`haptic`, um nome como `"tap"` ou a série crua `[30, 40, 30]`) e anima o conteúdo (`animation: "pop"`). Na alternância, dispara só ao marcar (`on: "activate"`, o padrão ali); fora dela, a cada clique (`"press"`). Montar já marcado nunca dispara. A animação do app entra pelo `data-feedback` da raiz (`odd` e `even`, alternados a cada disparo), pela parte `feedbackContent` (remonta a cada disparo: `classNames={{ feedbackContent: "data-feedback:animate-…" }}`) ou pelo `slots.feedbackEffect`, uma camada sobre o botão que monta de novo a cada disparo e recebe `reducedMotion` e `done()`. Com movimento reduzido, o `pop` não anima e a vibração segue.

```tsx title="favoritar.tsx"
import { Button } from "@geminexus/reactify";
import { HeartIcon } from "lucide-react";

function FavoritarProduto() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-lg border border-border bg-card px-4 py-2">
      <div className="min-w-0 flex-1">
        <p className="m-0 font-semibold">Cafeteira italiana, 6 xícaras</p>
        <p className="m-0 text-meta text-muted-foreground">14 unidades no estoque</p>
      </div>
      <Button
        size="icon"
        variant="text"
        color="primary"
        aria-label="Favoritar produto"
        defaultPressed={false}
        pressedIcon={<HeartIcon fill="currentColor" aria-hidden />}
        feedback={{ haptic: "tap", animation: "pop" }}
        slots={{
          // Um anel que se expande uma vez a cada vez que o produto vira favorito.
          feedbackEffect: ({ reducedMotion, done }) =>
            reducedMotion ? null : (
              <span
                onAnimationEnd={done}
                className="absolute inset-1 animate-ping rounded-full border-2 border-current [animation-iteration-count:1]"
              />
            ),
        }}
      >
        <HeartIcon aria-hidden />
      </Button>
    </div>
  );
}
```

#### Link

Com `href`, o botão vira o link do app (o `linkRenderer` do `KitProvider`), com o papel de link. Em `target="_blank"`, ganha `rel="noopener noreferrer"`.

```tsx title="link.tsx"
import { Button } from "@geminexus/reactify";
import { DownloadIcon, ExternalLinkIcon } from "lucide-react";

function LinksDaEntrega() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        href="https://rastreio.example.com/BR123456789"
        target="_blank"
        appendIcon={<ExternalLinkIcon aria-hidden />}
      >
        Rastrear a entrega
      </Button>
      <Button
        variant="text"
        href="https://notas.example.com/4F2A9C.pdf"
        target="_blank"
        prependIcon={<DownloadIcon aria-hidden />}
      >
        Baixar a nota fiscal
      </Button>
    </div>
  );
}
```

### Eventos

#### onSuccessEnd

Chamado quando o sucesso some, depois de mostrar o ✓. Aqui, desliga o `success` e mostra o próximo passo: imprimir a etiqueta recém-gerada.

```tsx title="gerar-etiqueta.tsx"
import { Button } from "@geminexus/reactify";
import { PrinterIcon, TagIcon } from "lucide-react";
import { useState } from "react";

// O servidor de mentira do exemplo: gera a etiqueta em pouco mais de um segundo.
const gerarNoServidor = () => new Promise((resolve) => setTimeout(resolve, 1200));

function GerarEtiqueta() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [gerada, setGerada] = useState(false);

  async function gerar() {
    setLoading(true);
    await gerarNoServidor();
    setLoading(false);
    setSuccess(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        variant="flat"
        color="primary"
        prependIcon={<TagIcon aria-hidden />}
        loading={loading}
        success={success}
        successLabel="Gerada"
        onClick={gerar}
        onSuccessEnd={() => {
          setSuccess(false);
          setGerada(true);
        }}
      >
        Gerar etiqueta
      </Button>
      {gerada && (
        <Button variant="text" prependIcon={<PrinterIcon aria-hidden />}>
          Imprimir a etiqueta do pedido 4F2A9C
        </Button>
      )}
    </div>
  );
}
```

### Exemplos

#### Ações do pedido

A principal ao lado das secundárias e a destrutiva no menu, com confirmação. Com o cartão abaixo de 768px (`md`, medido nele por `breakpointsOf="container"`), a `Stack` põe as ações embaixo do resumo. No celular (tela abaixo de 768px), o Imprimir fica só com o ícone (`size={{ mobile: "icon" }}`): o `mobile` é o aparelho e segue a tela mesmo dentro do cartão.

```tsx title="acoes-do-pedido.tsx"
import { ActionMenu, Button, Card, Chip, Stack, toast, useFormat } from "@geminexus/reactify";
import { CheckIcon, CopyIcon, PrinterIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import { pedido } from "./pedido";

function AcoesDoPedido() {
  const [aprovado, setAprovado] = useState(false);
  const { formatNumber } = useFormat();
  return (
    // O cartão é o contêiner dos breakpoints: o `md` de dentro segue a
    // largura dele; o `mobile` é o aparelho e segue sempre a tela.
    <Card breakpointsOf="container" className="w-full">
      <Stack
        direction={{ base: "vertical", md: "horizontal" }}
        align={{ base: "stretch", md: "center" }}
      >
        <div className="min-w-0 flex-1">
          <p className="m-0 flex flex-wrap items-center gap-2 font-semibold">
            Pedido <code className="font-mono">{pedido.codigo}</code>
            <Chip variant="tonal" color={aprovado ? "success" : "warning"} density="compact">
              {aprovado ? "Aprovado" : pedido.status}
            </Chip>
          </p>
          <p className="m-0 text-meta text-muted-foreground">
            {pedido.cliente} · {pedido.itens} itens ·{" "}
            <span className="tabular-nums">{formatNumber("currency", pedido.total)}</span>
          </p>
        </div>
        <Stack direction="horizontal" gap="sm" align="center">
          {/* No celular, só o ícone; o `aria-label` segue como nome. */}
          <Button
            size={{ mobile: "icon" }}
            aria-label="Imprimir pedido"
            prependIcon={<PrinterIcon aria-hidden />}
          >
            Imprimir
          </Button>
          <Button
            variant="flat"
            color="primary"
            prependIcon={<CheckIcon aria-hidden />}
            disabled={aprovado ? "O pedido já foi aprovado." : false}
            onClick={() => {
              setAprovado(true);
              toast.success(`Pedido ${pedido.codigo} aprovado`);
            }}
          >
            Aprovar
          </Button>
          <ActionMenu
            label={`Mais ações do pedido ${pedido.codigo}`}
            actions={[
              {
                id: "duplicar",
                label: "Duplicar pedido",
                icon: <CopyIcon aria-hidden />,
                onSelect: () => toast("Cópia criada como rascunho"),
              },
              {
                id: "excluir",
                label: "Excluir pedido",
                icon: <Trash2Icon aria-hidden />,
                destructive: true,
                confirm: {
                  title: `Excluir o pedido ${pedido.codigo}?`,
                  description: `Os ${pedido.itens} itens voltam ao estoque. Não dá para desfazer.`,
                },
                onSelect: () => toast.success(`Pedido ${pedido.codigo} excluído`),
              },
            ]}
          />
        </Stack>
      </Stack>
    </Card>
  );
}
```

```ts title="pedido.ts"
export interface Pedido {
  codigo: string;
  cliente: string;
  itens: number;
  /** Em reais; a tela formata com o `useFormat` do kit. */
  total: number;
  status: string;
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  itens: 6,
  total: 1284.9,
  status: "Aguardando aprovação",
};
```

#### Excluir fatura com confirmação

Quando não dá para desfazer, o clique pergunta com `confirm()`, que diz o que se perde e repete o verbo no botão de confirmar.

```tsx title="excluir-fatura.tsx"
import { Button, confirm, toast, useFormat } from "@geminexus/reactify";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";

function ExcluirFatura() {
  const [excluida, setExcluida] = useState(false);
  const { formatNumber, formatDate } = useFormat();

  async function excluir() {
    const confirmado = await confirm({
      title: "Excluir a fatura 2026-0412?",
      description: "O boleto enviado ao cliente deixa de valer. Não dá para desfazer.",
      confirmLabel: "Excluir fatura",
      destructive: true,
    });
    if (!confirmado) return;
    setExcluida(true);
    toast.success("Fatura 2026-0412 excluída");
  }

  if (excluida) {
    return <p className="m-0 text-muted-foreground">A fatura 2026-0412 foi excluída.</p>;
  }
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div>
        <p className="m-0 font-semibold">Fatura 2026-0412</p>
        <p className="m-0 text-meta text-muted-foreground">
          Farmácia Vida Nova ·{" "}
          <span className="tabular-nums">{formatNumber("currency", 2075.4)}</span> · vence em{" "}
          {formatDate(new Date(2026, 11, 12), "date")}
        </p>
      </div>
      <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
        <Button variant="text">Reenviar boleto</Button>
        <Button
          variant="flat"
          color="destructive"
          prependIcon={<Trash2Icon aria-hidden />}
          onClick={excluir}
        >
          Excluir fatura
        </Button>
      </div>
    </div>
  );
}
```

#### Rodapé no celular

Com `block={{ mobile: true }}`, abaixo de 768px (`md`) cada botão ocupa a linha toda e a ação principal fica por cima; acima, ficam à direita, lado a lado. No celular, `md` tem 44px de altura (alvo de toque).

```tsx title="rodape-celular.tsx"
import { Button, Stack } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

function ConfirmarColeta() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div>
        <p className="m-0 font-semibold">Coleta do pedido 4F2B11</p>
        <p className="m-0 text-meta text-muted-foreground">
          Padaria Estrela · 3 volumes · retirada até 17h
        </p>
      </div>
      {/* No celular, cada botão ocupa a linha toda; `flex-wrap-reverse` sobe a linha da principal.
          A ordem do DOM e do Tab segue a da mesa: a secundária, depois a principal. */}
      <Stack
        direction="horizontal"
        justify="end"
        gap="sm"
        className="flex-wrap-reverse border-t border-border pt-4"
      >
        <Button block={{ mobile: true }}>Reagendar</Button>
        <Button
          block={{ mobile: true }}
          variant="flat"
          color="primary"
          prependIcon={<TruckIcon aria-hidden />}
        >
          Confirmar coleta
        </Button>
      </Stack>
    </div>
  );
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Leva ao botão, mesmo desabilitado com motivo. |
| `Enter` `Espaço` | Dispara a ação. Desabilitado ou carregando, não dispara. |

- O botão só de ícone exige `aria-label`, que vira o nome acessível. No só-ícone por breakpoint, ele contém o texto do rótulo visível (Imprimir → `Imprimir pedido`), para quem comanda pela voz o que vê (WCAG 2.5.3).
- O motivo do desabilitado é a descrição acessível; o leitor de tela o lê junto com o nome.
- O carregando marca `aria-busy`, e o sucesso é anunciado ("Salvo") numa região viva.
- Os ícones de `prependIcon` e `appendIcon` são decorativos e ficam fora do nome.

## Quando usar e quando não usar

Use para disparar uma ação ou ir a outra página com cara de ação.

- Para navegar dentro de um texto, prefira `variant="plain"` ou um link.
- Para escolher entre opções que ficam marcadas, use o **ButtonToggle**.
- Para várias ações de uma linha ou cartão, use o **ActionMenu**.
- Para o grupo de ações de uma página ou de uma seleção, use a **ActionBar**.

## Veja também

- [ButtonToggle](https://geminexus.github.io/Reactify/componentes/button-toggle.md)
- [ActionBar](https://geminexus.github.io/Reactify/componentes/action-bar.md)
- [ActionMenu](https://geminexus.github.io/Reactify/componentes/action-menu.md)
