# SaveBar

A barra arredondada de alterações não salvas, com Descartar e Salvar (desce para uma segunda linha quando o texto não cabe), presa ao pé (ou ao topo) da área que rola.

```tsx
import { SaveBar } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `dirty` (obrigatória) | `boolean` | — | Há alteração não salva. Sem ela, a barra não desenha nada. |
| `saving` | `boolean` | — | Gravação em andamento: Descartar fica desabilitado e Salvar, carregando. Quando passado, vence o automático da `Promise` do `onSave`. |
| `placement` | `SaveBarPlacement` | `"bottom"` | Onde a pílula fica no contêiner que rola: centro-inferior (padrão), início ou fim embaixo, ou no topo. Quem monta põe a barra no fim do fluxo (`bottom*`) ou no começo (`top`). |
| `classNames` | `ClassNames<SaveBarPart>` | — | Classes por parte (`saveBarParts`); somam às do kit. |
| `slots` | `Slots<{ indicator: { saving: boolean; }; text: { saving: boolean; }; discard: { saving: boolean; }; save: { saving: boolean; }; }>` | — | Conteúdo das partes. Cada slot recebe `{ saving }` e o padrão (`renderDefault`); `actions` não tem slot: troque `discard` e `save`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSave` | `() => void \| Promise<unknown>` | "Salvar": grava a alteração. Se devolve uma `Promise`, a barra fica em "salvando" até ela terminar (sem precisar de `saving`). |
| `onDiscard` | `() => void` | "Descartar": volta ao que estava salvo. |

### Slots

- `slots.indicator`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ saving: boolean; }>`
- `slots.text`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ saving: boolean; }>`
- `slots.discard`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ saving: boolean; }>`
- `slots.save`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ saving: boolean; }>`

### Partes

- `className`
  - `data-placement` (`"bottom" | "bottom-start" | "bottom-end" | "top"`): A posição em vigor (`placement`).
  - `data-saving`: Gravando (`saving` ou a `Promise` do `onSave`).
- `classNames.indicator`
- `classNames.text`
- `classNames.actions`
- `classNames.discard`
- `classNames.save`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SaveBarPart](https://geminexus.github.io/Reactify/api/tipos/SaveBarPart.md), [SaveBarPlacement](https://geminexus.github.io/Reactify/api/tipos/SaveBarPlacement.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Anatomia

- `className`: Raiz
- `classNames.indicator`: Ponto de aviso
- `classNames.text`: Texto
- `classNames.actions`: Linha dos botões
- `classNames.discard`: Descartar
- `classNames.save`: Salvar

## Guia

### Props

#### Texto próprio

`slots.text` troca o texto e recebe `{ saving }`. Aqui, a barra conta as configurações alteradas e fica no fim da linha (`placement="bottom-end"`). Se o `onSave` devolve uma `Promise`, a barra fica em salvando até ela terminar.

```tsx title="texto-proprio.tsx"
import { SaveBar, SwitchField, toast, useDraft } from "@geminexus/reactify";
import { useState } from "react";

const savedSettings = {
  notifyCustomer: true,
  signatureRequired: false,
  allowPickup: true,
};

type Settings = typeof savedSettings;

const labels: Record<keyof Settings, string> = {
  notifyCustomer: "Avisar o cliente quando o pedido sair",
  signatureRequired: "Pedir assinatura na entrega",
  allowPickup: "Permitir retirada na loja",
};

function DeliverySettings() {
  // O salvo muda a cada envio; o `useDraft` o recebe como a nova base.
  const [saved, setSaved] = useState(savedSettings);
  const { draft, setDraft, dirty, reset } = useDraft(saved);
  const keys = Object.keys(labels) as (keyof Settings)[];
  const changed = keys.filter((key) => draft[key] !== saved[key]).length;
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      {keys.map((key) => (
        <SwitchField
          key={key}
          label={labels[key]}
          value={draft[key]}
          onChange={(value) => setDraft((current) => ({ ...current, [key]: value === true }))}
        />
      ))}
      <SaveBar
        dirty={dirty}
        placement="bottom-end"
        slots={{
          text: ({ saving }) => (
            <p className="text-ui text-foreground">
              {saving
                ? "Salvando…"
                : `${changed} ${changed === 1 ? "configuração alterada" : "configurações alteradas"}`}
            </p>
          ),
        }}
        onSave={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          setSaved(draft);
          toast.success("Configurações de entrega salvas");
        }}
        onDiscard={reset}
      />
    </div>
  );
}
```

### Exemplos

#### Edição de produto com descartar

Fora do `FormBuilder`, o `useDraft` dá o `dirty`, o `reset` e o `commit` da base depois de salvar. Descartar pede confirmação com `confirm()`. Mude o preço.

```tsx title="edicao-de-produto.tsx"
import {
  CurrencyField,
  NumberField,
  SaveBar,
  TextareaField,
  TextField,
  confirm,
  toast,
  useDraft,
} from "@geminexus/reactify";

import { saveProduct, savedProduct } from "./produto";

function ProductEdit() {
  // O rascunho guarda o salvo (a base) e o editado: `dirty` sai da diferença.
  const { draft, setDraft, dirty, reset, commit } = useDraft(savedProduct);
  return (
    // A tela ocupa a altura toda: a barra fica no pé dela, sobre o que rola.
    <div className="flex h-full flex-col gap-4 p-4">
      <p className="text-title text-foreground">Editar produto</p>
      <TextField
        label="Nome"
        value={draft.name}
        onChange={(name) => setDraft((current) => ({ ...current, name }))}
      />
      <div className="grid grid-cols-2 gap-4">
        <CurrencyField
          label="Preço"
          value={draft.price}
          onChange={(price) => setDraft((current) => ({ ...current, price }))}
        />
        <NumberField
          label="Estoque mínimo"
          suffix="un."
          min={0}
          value={draft.minStock}
          onChange={(minStock) => setDraft((current) => ({ ...current, minStock }))}
        />
      </div>
      <TextareaField
        label="Descrição"
        rows={4}
        counter={280}
        value={draft.description}
        onChange={(description) => setDraft((current) => ({ ...current, description }))}
      />
      <SaveBar
        className="mt-auto"
        dirty={dirty}
        onSave={async () => {
          await saveProduct(draft);
          commit(draft);
          toast.success("Produto atualizado");
        }}
        onDiscard={async () => {
          const confirmed = await confirm({
            title: "Descartar as alterações?",
            description: "O produto volta ao que estava salvo.",
            confirmLabel: "Descartar",
            destructive: true,
          });
          if (confirmed) reset();
        }}
      />
    </div>
  );
}
```

```ts title="produto.ts"
export interface Product {
  name?: string;
  price?: number;
  minStock?: number;
  description?: string;
}

export const savedProduct: Product = {
  name: "Café torrado em grãos 1 kg",
  price: 64.9,
  minStock: 30,
  description: "Torra média, 100% arábica, do sul de Minas. Pacote com válvula.",
};

// No app, a chamada à API; aqui, a resposta chega em 0,8 s.
export async function saveProduct(product: Product) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return product;
}
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Chega ao Descartar e ao Salvar, na ordem. |

- A barra é uma região com nome (“Alterações não salvas”) e só existe com `dirty`.
- Salvando, o Descartar fica desabilitado e o Salvar mostra o carregando sem perder o foco.

## Quando usar e quando não usar

Use numa tela de edição em que as mudanças se acumulam antes de salvar.

- No `FormBuilder`, ligue a `saveBar` dele em vez de montar a barra.
- Para salvar uma mudança só, na hora, prefira o botão da própria ação.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [Page](https://geminexus.github.io/Reactify/componentes/page.md)
