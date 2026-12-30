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
| `persistent` | `boolean` | `false` | Fica à vista também sem alteração pendente, com "Alterações salvas" e os botões desabilitados: a pessoa vê o estado o tempo todo (editor, configurações). Sem ela, a barra só existe com `dirty` e, depois de um salvar que deu certo, confirma "Alterações salvas" por `Timing.success` (padrão 2000 ms) antes de sair. Padrão: `false`. |
| `warnOnUnload` | `boolean` | `true` | Com `dirty`, o navegador pergunta antes de fechar ou recarregar a aba (o `useUnsavedChanges`). `false` desliga. Padrão: `true`. |
| `classNames` | `ClassNames<SaveBarPart>` | — | Classes por parte (`saveBarParts`); somam às do kit. |
| `slots` | `Slots<{ indicator: SaveBarSlotVars; text: SaveBarSlotVars; discard: SaveBarSlotVars; save: SaveBarSlotVars; }>` | — | Conteúdo das partes. Cada slot recebe `{ saving, saved }` e o padrão (`renderDefault`); `actions` não tem slot: troque `discard` e `save`. Sem alteração pendente (`saved`), só o slot em função é chamado; o nó fixo vale para o aviso de pendência. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onSave` | `() => void \| Promise<unknown>` | "Salvar": grava a alteração. Se devolve uma `Promise`, a barra fica em "salvando" até ela terminar (sem precisar de `saving`). |
| `onDiscard` | `() => void` | "Descartar": volta ao que estava salvo. |

### Slots

- `slots.indicator`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<SaveBarSlotVars>`
- `slots.text`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<SaveBarSlotVars>`
- `slots.discard`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<SaveBarSlotVars>`
- `slots.save`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<SaveBarSlotVars>`

### Partes

- `className`
  - `data-placement` (`"bottom" | "bottom-start" | "bottom-end" | "top"`): A posição em vigor (`placement`).
  - `data-saving`: Gravando (`saving` ou a `Promise` do `onSave`).
  - `data-saved`: Sem alteração pendente: logo depois de salvar, ou sempre com `persistent`.
- `classNames.indicator`
- `classNames.text`
- `classNames.actions`
- `classNames.discard`
- `classNames.save`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SaveBarPart](https://geminexus.github.io/Reactify/api/tipos/SaveBarPart.md), [SaveBarPlacement](https://geminexus.github.io/Reactify/api/tipos/SaveBarPlacement.md), [SaveBarSlotVars](https://geminexus.github.io/Reactify/api/tipos/SaveBarSlotVars.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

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

`slots.text` troca o texto e recebe `{ saving, saved }`. Aqui, a barra conta as configurações alteradas e fica no fim da linha (`placement="bottom-end"`). Se o `onSave` devolve uma `Promise`, a barra fica em salvando até ela terminar.

```tsx title="texto-proprio.tsx"
import { SaveBar, SwitchField, useDraft } from "@geminexus/reactify";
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
          text: ({ saving, saved }) => (
            <p className="text-ui text-foreground">
              {saved
                ? "Configurações salvas"
                : saving
                  ? "Salvando…"
                  : `${changed} ${changed === 1 ? "configuração alterada" : "configurações alteradas"}`}
            </p>
          ),
        }}
        onSave={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          setSaved(draft);
        }}
        onDiscard={reset}
      />
    </div>
  );
}
```

#### Confirmação de salvo e barra sempre à vista

Depois de um salvar que deu certo, a barra confirma “Alterações salvas” pelo `Timing.success` (2000 ms) e sai sozinha: não precisa de toast. Se o salvar falha, o `dirty` continua e nada é confirmado; descartar também não confirma. Com `persistent`, a barra fica à vista também sem alteração, com os botões desabilitados: serve ao editor e à tela de configurações, onde a pessoa quer ver o estado o tempo todo. Edite a observação e salve.

```tsx title="sempre-a-vista.tsx"
import { SaveBar, TextareaField, useDraft } from "@geminexus/reactify";
import { useState } from "react";

// No app, a chamada à API; aqui, a resposta chega em 0,8 s.
async function saveNote(note: string) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return note;
}

function OrderNote() {
  const [saved, setSaved] = useState("Entregar pela portaria lateral, das 9h às 12h.");
  const { draft, setDraft, dirty, reset, commit } = useDraft(saved);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <TextareaField
        label="Observação do pedido PED-1042"
        rows={4}
        value={draft}
        onChange={(value) => setDraft(value ?? "")}
      />
      {/* `persistent`: sem alteração, a barra segue à vista com "Alterações
          salvas" e os botões desabilitados; a pessoa sabe o estado o tempo todo. */}
      <SaveBar
        persistent
        placement="bottom-end"
        dirty={dirty}
        onDiscard={reset}
        onSave={async () => {
          setSaved(await saveNote(draft));
          commit(draft);
        }}
      />
    </div>
  );
}
```

#### Sair sem salvar

Com `dirty`, o navegador pergunta antes de fechar ou recarregar a aba (`warnOnUnload={false}` desliga). Para a saída dentro do app, o `useUnsavedChanges(dirty)` dá o `confirmLeave()`: sem alteração resolve `true` na hora; com alteração, abre a confirmação do kit. Ligue-o ao botão de voltar e ao bloqueador do seu roteador. Mude o nome e clique em “Clientes”.

```tsx title="sair-sem-salvar.tsx"
import { Button, SaveBar, TextField, useDraft, useUnsavedChanges } from "@geminexus/reactify";
import { ArrowLeftIcon } from "lucide-react";
import { useState } from "react";

function CustomerName() {
  const [saved, setSaved] = useState("Mercado Bom Preço");
  const [left, setLeft] = useState(false);
  const { draft, setDraft, dirty, reset, commit } = useDraft(saved);
  // Com `dirty`, o navegador pergunta antes de fechar a aba (a `SaveBar` já
  // liga isso sozinha); o `confirmLeave` cobre a saída dentro do app.
  const { confirmLeave } = useUnsavedChanges(dirty);

  if (left) {
    return (
      <div className="flex w-full max-w-md flex-col items-start gap-3">
        <p className="text-body text-muted-foreground">Você voltou para a lista de clientes.</p>
        <Button variant="outlined" onClick={() => setLeft(false)}>
          Abrir o cliente de novo
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Button
        variant="text"
        className="self-start"
        prependIcon={<ArrowLeftIcon aria-hidden />}
        onClick={async () => {
          // Sem alteração, sai na hora; com alteração, pergunta antes.
          if (!(await confirmLeave())) return;
          reset();
          setLeft(true);
        }}
      >
        Clientes
      </Button>
      <TextField
        label="Nome do cliente"
        value={draft}
        onChange={(value) => setDraft(value ?? "")}
      />
      <SaveBar
        placement="bottom-end"
        dirty={dirty}
        onDiscard={reset}
        onSave={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          setSaved(draft);
          commit(draft);
        }}
      />
    </div>
  );
}
```

### Exemplos

#### Edição de produto com descartar

Fora do `FormBuilder`, o `useDraft` dá o `dirty`, o `reset` e o `commit` da base depois de salvar; a barra confirma o salvo sozinha. Descartar pede confirmação com `confirm()`. Mude o preço.

```tsx title="edicao-de-produto.tsx"
import {
  CurrencyField,
  NumberField,
  SaveBar,
  TextareaField,
  TextField,
  confirm,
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

- A barra é uma região com nome (“Alterações não salvas”) e só existe com `dirty`; com `persistent`, o nome muda para “Alterações salvas” quando não há pendência.
- A confirmação de salvo é anunciada ao leitor de tela e traz o ✓ além da cor.
- Salvando, o Descartar fica desabilitado e o Salvar mostra o carregando sem perder o foco.

## Quando usar e quando não usar

Use numa tela de edição em que as mudanças se acumulam antes de salvar.

- No `FormBuilder`, ligue a `saveBar` dele em vez de montar a barra.
- Para salvar uma mudança só, na hora, prefira o botão da própria ação.

## Veja também

- [FormBuilder](https://geminexus.github.io/Reactify/componentes/form-builder.md)
- [Page](https://geminexus.github.io/Reactify/componentes/page.md)
