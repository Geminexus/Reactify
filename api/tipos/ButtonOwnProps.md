# ButtonOwnProps

Tipo interno: o kit não o exporta. Aparece aqui porque um tipo público é feito dele.

## Definição

```ts
interface ButtonOwnProps extends KitCommonProps {
  /**
   * Bloqueia a ação. Texto não vazio é o motivo: o botão segue desabilitado,
   * mas focável, e o motivo abre num tooltip (mouse, foco e toque) e vira a
   * descrição acessível. Prefira o motivo a um botão mudo sempre que a
   * pessoa puder resolver o bloqueio ("Sem estoque no depósito").
   *
   * Com motivo, o Button renderiza um irmão `sr-only` (a descrição) ao lado
   * do `<button>`. Evite pais sensíveis à posição dos filhos (`ButtonGroup`,
   * `last:`, `space-x-*`): o irmão conta como filho.
   */
  disabled?: boolean | string;
  /**
   * Ocupa a largura toda do contêiner (`w-full`). Aceita valor por breakpoint,
   * resolvido por CSS (sem esperar a hidratação): `block={{ mobile: true }}` é a
   * largura toda só no celular, como no rodapé de um formulário.
   */
  block?: Responsive<boolean>;
  /**
   * Estilo da superfície (vocabulário do kit). `outlined`: as ações
   * comuns. `flat`: a ação principal da área, uma por vez. `text`: ação
   * discreta em barra ou linha. `tonal`: destaque suave. `plain`: navegação
   * dentro do texto, com o sublinhado da marca. `solo`: fundo neutro sem
   * borda, com o `color` só no texto e no ícone. Padrão: `outlined`.
   */
  variant?: KitVariant;
  /**
   * Papel da ação: um tom do kit ou uma cor livre. `primary` para a ação
   * principal; `destructive` apaga ou interrompe (sempre com ícone e texto).
   * Padrão: `neutral`.
   */
  color?: KitColor;
  /** Raio no lugar do raio do papel do botão. */
  rounded?: KitRounded;
  /** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */
  prependIcon?: ReactNode;
  /** Ícone depois do rótulo. Decorativo: fica fora do nome acessível. */
  appendIcon?: ReactNode;
  /**
   * Em andamento: bloqueia novos cliques sem tirar o foco do botão. Só o
   * `prependIcon` (ou um `<svg>` que seja filho direto) cede o lugar ao
   * indicador; sem ele, o indicador cobre o conteúdo, que fica transparente no
   * lugar, e a largura e o nome acessível não mudam. Em `text` e `plain` sem
   * ícone, que não têm caixa, o indicador entra antes do rótulo, que continua
   * visível.
   *
   * O rótulo fica o mesmo enquanto carrega: trocar o texto ("Salvar" →
   * "Salvando") muda a largura do botão. O indicador e o `aria-busy` dizem que
   * a ação está em andamento; o resultado se anuncia depois (`success` ou o
   * erro da tela).
   */
  loading?: boolean;
  /**
   * Como o `loading` aparece. `spinner`: o indicador girando, como descrito
   * em `loading`. `border`: um traço percorre a borda do botão e o conteúdo
   * fica como está, à vista; o botão segue bloqueado, focável e com
   * `aria-busy`. Para a ação cujo rótulo precisa continuar legível enquanto
   * corre. Padrão: `spinner`.
   */
  loadingVariant?: "spinner" | "border";
  /**
   * A ação terminou bem: o conteúdo dá lugar ao ✓ e ao `successLabel` (no
   * `size="icon"`, só o ✓; o `aria-label` continua sendo o nome), e o rótulo é
   * anunciado ao leitor de tela. O sucesso volta sozinho ao normal depois de
   * `Timing.success` (padrão 2000 ms) e chama o `onSuccessEnd`. Para um novo sucesso, o app
   * passa `success` a `false` e depois a `true`: um novo ciclo de `loading`
   * com `success` parado em `true` não o mostra de novo. Montar já com `true`
   * mostra o sucesso, mas não anuncia (o sucesso veio antes do botão existir).
   * `loading` vence se os dois vierem, e o tempo só conta depois.
   *
   * O anúncio sai pela região viva única do kit (`useAnnounce`), sem nó extra
   * ao lado do `<button>`.
   *
   * Passe `success={false}` desde a montagem, nunca `undefined` até o
   * sucesso: a prop presente liga o estado, com as camadas normal e de sucesso
   * sempre montadas na mesma célula (a maior define a largura, que não muda
   * na troca nem na volta). Ir de `undefined` para `true` remonta o conteúdo e
   * a largura salta (o anúncio sai igual).
   */
  success?: boolean;
  /**
   * Chamado quando o sucesso some, `Timing.success` (padrão 2000 ms) depois de o sucesso
   * aparecer (`success` em `true` e sem `loading`).
   */
  onSuccessEnd?: () => void;
  /** Rótulo curto do sucesso. Padrão: o `saved` das mensagens do kit ("Salvo"). */
  successLabel?: string;
  /** Classes extras no botão; vencem as do kit no merge. */
  className?: string;
  /**
   * Classes por parte (`buttonParts`); somam às do kit e às dos padrões. Cada
   * parte aceita texto ou função do estado (`ButtonClassState`):
   * `{ spinner: ({ loading }) => (loading ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<ButtonPart, ButtonClassState>;
  /**
   * Props das subpeças do kit (`ButtonSlotProps`): `tooltip`, a dica do
   * motivo do desabilitado. Somam às do kit e às dos padrões (`KitDefaults`,
   * chave `Button`); a instância vence.
   *
   * @example
   * <Button disabled="Sem estoque" slotProps={{ tooltip: { side: "bottom" } }}>Vender</Button>
   */
  slotProps?: SlotProps<ButtonSlotProps>;
  /**
   * Retorno a cada disparo (`ButtonFeedback`): a vibração (`haptic`), a
   * animação `pop` do kit e as portas da animação do app: o `data-feedback`
   * da raiz (`odd`/`even`, alternado), a parte `feedbackContent` (remonta a
   * cada disparo) e o `slots.feedbackEffect`. Nunca dispara na montagem. Roda
   * depois do `onClick`; o `event.preventDefault()` nele cancela o disparo.
   *
   * @example
   * <Button size="icon" variant="text" aria-label="Favoritar" defaultPressed={false} pressedIcon={<HeartIcon fill="currentColor" aria-hidden />} feedback={{ haptic: "tap", animation: "pop" }}><HeartIcon aria-hidden /></Button>
   */
  feedback?: ButtonFeedback;
  /**
   * Conteúdo trocável por parte (`ButtonSlotVars`): `feedbackEffect`, a
   * camada de efeito de cada disparo do `feedback`.
   *
   * @example
   * slots={{ feedbackEffect: ({ reducedMotion, done }) => (reducedMotion ? null : <Burst onEnd={done} />) }}
   */
  slots?: Slots<ButtonSlotVars>;
}
```

Tipos do kit citados: [ButtonClassState](https://geminexus.github.io/Reactify/api/tipos/ButtonClassState.md), [ButtonFeedback](https://geminexus.github.io/Reactify/api/tipos/ButtonFeedback.md), [ButtonPart](https://geminexus.github.io/Reactify/api/tipos/ButtonPart.md), [ButtonSlotProps](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotProps.md), [ButtonSlotVars](https://geminexus.github.io/Reactify/api/tipos/ButtonSlotVars.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [KitVariant](https://geminexus.github.io/Reactify/api/tipos/KitVariant.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Citado pelos tipos

[IconButtonProps](https://geminexus.github.io/Reactify/api/tipos/IconButtonProps.md), [TextButtonProps](https://geminexus.github.io/Reactify/api/tipos/TextButtonProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ButtonOwnProps.json](https://geminexus.github.io/Reactify/api/types/ButtonOwnProps.json).
