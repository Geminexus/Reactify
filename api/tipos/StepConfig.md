# StepConfig

```tsx
import type { StepConfig } from "@geminexus/reactify";
```

## Definição

```ts
interface StepConfig {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Ícone da bolinha enquanto a etapa não está concluída nem com erro (padrão: o número). */
  icon?: ReactNode;
  /** A etapa tem um problema a resolver; a bolinha vira o ícone de perigo. */
  error?: boolean;
  /**
   * A etapa não está disponível: não pode ser a atual nem trocar no clique.
   * `true` a tira do alcance (botão nativo desabilitado, quando clicável); um
   * texto é o motivo: a etapa clicável segue focável, mostra o motivo numa
   * dica (mouse, foco e toque), é lida com "Indisponível: <motivo>" e o clique
   * não troca nada. Com `clickable="visited"` (ou `true`), a etapa `disabled`
   * anterior à atual também vira botão, sempre inerte: com motivo, segue a
   * regra acima; com `true`, é o botão nativo desabilitado.
   */
  disabled?: boolean | string;
  /** Mostra "Opcional" sob o título; não é um estado, convive com os demais. */
  optional?: boolean;
  /**
   * Conteúdo sob o texto da etapa (um resumo, um aviso), sempre que existe.
   * Com etapa clicável ele vai dentro do `<button>`: use só texto e elementos
   * inline (phrasing content), nunca controles interativos nem blocos.
   */
  content?: ReactNode;
  /**
   * A etapa está concluída, qualquer que seja a posição: `true` mantém o ✓ ao
   * voltar para uma etapa anterior, e `false` tira o ✓ de uma já passada.
   * Sem ele, conta a posição (as anteriores à atual estão concluídas).
   */
  done?: boolean;
  /** Vence o `clickable` do Stepper nesta etapa (a `disabled` segue inerte). */
  clickable?: boolean;
  /**
   * Conteúdo da etapa quando ela é a atual. Com `panel` em alguma etapa, o
   * Stepper vira assistente: desenha o painel e a linha de ações (Voltar,
   * Continuar e, na última etapa, Concluir). Em função, recebe os
   * `StepperControls` (`next`, `back`, `goTo`, `finish`, `isFirst`, `isLast`).
   */
  panel?: ReactNode | ((controls: StepperControls) => ReactNode);
}
```

Tipos do kit citados: [StepperControls](https://geminexus.github.io/Reactify/api/tipos/StepperControls.md).

## Usado em

- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `steps`

## Citado pelos tipos

[StepSlotVars](https://geminexus.github.io/Reactify/api/tipos/StepSlotVars.md), [StepperProps](https://geminexus.github.io/Reactify/api/tipos/StepperProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/StepConfig.json](https://geminexus.github.io/Reactify/api/types/StepConfig.json).
