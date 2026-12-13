# StepperProps

```tsx
import type { StepperProps } from "@geminexus/reactify";
```

## Definição

```ts
interface StepperProps
  extends Omit<ComponentProps<"div">, "children" | "className" | "defaultValue">, KitCommonProps {
  /** As etapas, na ordem: `id`, título, descrição, ícone, estado, conteúdo e painel opcionais. */
  steps: ReadonlyArray<StepConfig>;
  /**
   * `id` da etapa em andamento (controlado); as anteriores contam como
   * concluídas (salvo `done`, `error` e `disabled`). Um `id` inexistente ou
   * desabilitado (aqui ou em `defaultValue`) avisa em dev e mostra a primeira
   * etapa habilitada; sem etapa habilitada, o Stepper não desenha nada.
   */
  value?: string;
  /** Etapa inicial no modo não controlado. Padrão: a primeira etapa habilitada. */
  defaultValue?: string;
  /** Pedido de troca de etapa (clique, Continuar, Voltar, `goTo`), nos dois modos. */
  onValueChange?: (id: string) => void;
  /**
   * Etapas viram botão: `true` todas, `"visited"` só as concluídas (pela
   * posição ou por `done`) e a atual, `false` (padrão) nenhuma.
   * `StepConfig.clickable` vence por etapa. O clique troca a etapa (no
   * controlado, pede por `onValueChange`).
   */
  clickable?: boolean | "visited";
  /**
   * Validação antes de sair da etapa pelo Continuar (e pelo Concluir): recebe
   * o `id` da atual; `false` segura a etapa. Em `Promise`, o botão fica
   * carregando enquanto ela roda, e outro clique não empilha. Se a `Promise`
   * rejeitar, a etapa fica e o botão volta ao normal; o erro é do app (mostre
   * um toast, por exemplo), e o kit só o registra no `console.error` em dev.
   */
  canAdvance?: (id: string) => boolean | Promise<boolean>;
  /**
   * Concluir na última etapa; em `Promise`, o botão fica carregando até ela
   * assentar. Se rejeitar, o botão volta ao normal; o erro é do app (mostre um
   * toast, por exemplo), e o kit só o registra no `console.error` em dev.
   */
  onFinish?: () => void | Promise<unknown>;
  /**
   * Linha de ações do assistente (Voltar, Continuar, Concluir). Padrão `true`;
   * `false` deixa o painel em função conduzir pelos `StepperControls`.
   */
  actions?: boolean;
  /** Rótulo do Voltar. Padrão: `messages.stepperBack` ("Voltar"). */
  backLabel?: string;
  /** Rótulo do Continuar. Padrão: `messages.stepperNext` ("Continuar"). */
  nextLabel?: string;
  /** Rótulo do Concluir. Padrão: `messages.stepperFinish` ("Concluir"). */
  finishLabel?: string;
  /**
   * Painéis do assistente que ficam montados ao trocar de etapa (o digitado
   * num campo não controlado volta com o Voltar). `"visited"` (padrão): os já
   * abertos; `true`: todos desde o início; `false`: só o da etapa atual. O
   * painel guardado fica `hidden`.
   */
  keepMounted?: boolean | "visited";
  /** Nome acessível da lista de etapas. */
  label?: string;
  /**
   * `horizontal` (padrão): em linha, com bolinha, título e seta entre as
   * etapas; quando elas não cabem na largura da peça, vira o desenho do
   * `compact` (no servidor e antes da medida, vale o `horizontal`).
   * `compact`: etapas lado a lado com um fio no topo, para espaço apertado;
   * sem espaço, a faixa rola na horizontal, com a ponta esmaecida, e a etapa
   * atual fica à vista. `vertical`: coluna com a linha de ligação entre as
   * bolinhas, o único que empilha. O desenho em vigor sai em `data-layout`.
   *
   * Aceita valor por breakpoint (`{ base: "compact", lg: "vertical" }`), pela
   * tela ou pelo contêiner em volta (cartão, painel). Resolvido por JS, porque
   * troca a estrutura da lista: no servidor vale o da `base`, e a troca
   * acontece na hidratação.
   */
  layout?: Responsive<StepperLayout>;
  /** Classes da raiz (margem, padding, largura); a rolagem fica num contêiner interno. */
  className?: string;
  /**
   * Classes por parte (`stepperParts`): `step` (cada `li`), `indicator` (a
   * bolinha com o número, o ícone, o ✓ ou o perigo), `label` (o título),
   * `description` (a descrição) e `connector` (o fio entre etapas, incluindo o
   * do topo no `compact`), `head` (a área da etapa, que é o botão quando ela é
   * clicável), `optional` (o "Opcional") e `content` (o `StepConfig.content`). O fio é cheio até a etapa atual, qualquer que seja o
   * estado das etapas antes dela (também depois de uma com erro): a seta do
   * `horizontal`, o fio do topo do `compact` e a linha do `vertical` recebem
   * a mesma classe. No
   * assistente, `header` é o cabeçalho com a lista de etapas, `panel` é a
   * região do painel e `actions`, a linha de botões. A etapa `disabled` com
   * motivo leva `aria-disabled="true"`: é o gancho de estilo dela.
   */
  classNames?: ClassNames<StepperPart>;
  /**
   * Conteúdo por parte: `indicator` troca o que vai dentro da bolinha (o kit
   * mantém a bolinha), `content` cobre o bloco de texto inteiro (título,
   * descrição, "Opcional" e `content`; o estado lido pelo leitor de tela fica
   * fora dele, com o kit) e `step` cobre a etapa inteira (bolinha, textos e o
   * botão da etapa clicável); o `li`, o fio e o `aria-current` ficam com o
   * kit. Recebe também `onSelect` (o clique do kit, `undefined` se a etapa não
   * é clicável). Chamando o `renderDefault`, o painel do assistente segue
   * nomeado pelo título; sem chamá-lo, é nomeado pelo texto que o app
   * desenha. Em função, recebe `{ index, status, step }` e
   * `renderDefault`.
   */
  slots?: StepperSlots;
  /**
   * Props das subpeças do kit (`StepperSlotProps`): `tooltip`, a dica do motivo
   * da etapa `disabled` com texto, e `back`, `next` e `finish`, os botões do assistente.
   *
   * @example
   * slotProps={{ tooltip: { side: "bottom" } }}
   */
  slotProps?: SlotProps<StepperSlotProps>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [StepConfig](https://geminexus.github.io/Reactify/api/tipos/StepConfig.md), [StepperLayout](https://geminexus.github.io/Reactify/api/tipos/StepperLayout.md), [StepperPart](https://geminexus.github.io/Reactify/api/tipos/StepperPart.md), [StepperSlotProps](https://geminexus.github.io/Reactify/api/tipos/StepperSlotProps.md), [StepperSlots](https://geminexus.github.io/Reactify/api/tipos/StepperSlots.md).

## Citado pelos tipos

[FormDialogSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormDialogSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/StepperProps.json](https://geminexus.github.io/Reactify/api/types/StepperProps.json).
