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
  /** Classes por parte (`saveBarParts`); somam às do kit. */
  classNames?: ClassNames<SaveBarPart>;
  /**
   * Conteúdo das partes. Cada slot recebe `{ saving }` e o padrão
   * (`renderDefault`); `actions` não tem slot: troque `discard` e `save`.
   */
  slots?: Slots<{
    indicator: { saving: boolean };
    text: { saving: boolean };
    discard: { saving: boolean };
    save: { saving: boolean };
  }>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [SaveBarPart](https://geminexus.github.io/Reactify/api/tipos/SaveBarPart.md), [SaveBarPlacement](https://geminexus.github.io/Reactify/api/tipos/SaveBarPlacement.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Usado em

- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `saveBar`

## Citado pelos tipos

[PageSaveBarProps](https://geminexus.github.io/Reactify/api/tipos/PageSaveBarProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SaveBarProps.json](https://geminexus.github.io/Reactify/api/types/SaveBarProps.json).
