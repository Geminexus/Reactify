# SaveBarProps

```tsx
import type { SaveBarProps } from "@geminexus/reactify";
```

## Definição

```ts
interface SaveBarProps extends Omit<ComponentProps<"div">, "children">, KitCommonProps {
  /** Há alteração não salva. Sem ela, a barra não desenha nada. */
  dirty: boolean;
  /**
   * "Salvar": grava a alteração. Se devolve uma `Promise`, a barra fica em
   * "salvando" até ela terminar (sem precisar de `saving`).
   */
  onSave: () => void | Promise<unknown>;
  /** "Descartar": volta ao que estava salvo. */
  onDiscard: () => void;
  /**
   * Gravação em andamento: Descartar fica desabilitado e Salvar, carregando.
   * Quando passado, vence o automático da `Promise` do `onSave`.
   */
  saving?: boolean;
  /**
   * Onde a pílula fica no contêiner que rola: centro-inferior (padrão),
   * início ou fim embaixo, ou no topo. Quem monta põe a barra no fim do fluxo
   * (`bottom*`) ou no começo (`top`).
   */
  placement?: SaveBarPlacement;
  /**
   * Fica à vista também sem alteração pendente, com "Alterações salvas" e os
   * botões desabilitados: a pessoa vê o estado o tempo todo (editor,
   * configurações). Sem ela, a barra só existe com `dirty` e, depois de um
   * salvar que deu certo, confirma "Alterações salvas" por `Timing.success`
   * (padrão 2000 ms) antes de sair. Padrão: `false`.
   */
  persistent?: boolean;
  /**
   * Com `dirty`, o navegador pergunta antes de fechar ou recarregar a aba
   * (o `useUnsavedChanges`). `false` desliga. Padrão: `true`.
   */
  warnOnUnload?: boolean;
  /** Classes por parte (`saveBarParts`); somam às do kit. */
  classNames?: ClassNames<SaveBarPart>;
  /**
   * Conteúdo das partes. Cada slot recebe `{ saving, saved }` e o padrão
   * (`renderDefault`); `actions` não tem slot: troque `discard` e `save`.
   * Sem alteração pendente (`saved`), só o slot em função é chamado; o nó
   * fixo vale para o aviso de pendência.
   */
  slots?: Slots<{
    indicator: SaveBarSlotVars;
    text: SaveBarSlotVars;
    discard: SaveBarSlotVars;
    save: SaveBarSlotVars;
  }>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [SaveBarPart](https://geminexus.github.io/Reactify/api/tipos/SaveBarPart.md), [SaveBarPlacement](https://geminexus.github.io/Reactify/api/tipos/SaveBarPlacement.md), [SaveBarSlotVars](https://geminexus.github.io/Reactify/api/tipos/SaveBarSlotVars.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Usado em

- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `saveBar`

## Citado pelos tipos

[PageSaveBarProps](https://geminexus.github.io/Reactify/api/tipos/PageSaveBarProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SaveBarProps.json](https://geminexus.github.io/Reactify/api/types/SaveBarProps.json).
