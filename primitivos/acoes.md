# Ações

Os botões crus, sobre o Base UI, para montar um controle fora do padrão. Na ação do dia a dia, use o [Button do kit](https://geminexus.github.io/Reactify/componentes/button.md), com `loading`, motivo do desabilitado e o vocabulário de `variant` e `color`.

## Button

A caixa clicável com as variantes próprias dos primitivos (`default`, `outline`, `secondary`, `ghost`, `destructive`, `link`) e os tamanhos, inclusive os só de ícone. Ícone com `data-icon` ganha o recuo certo.

```tsx
import { Button } from "@geminexus/reactify/primitives";
```

```tsx title="botao.tsx"
import { Button } from "@geminexus/reactify/primitives";
import { DownloadIcon, PlusIcon, Trash2Icon } from "lucide-react";

function AcoesDoPedido() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button>
        <PlusIcon data-icon="inline-start" aria-hidden />
        Novo pedido
      </Button>
      <Button variant="outline">
        <DownloadIcon data-icon="inline-start" aria-hidden />
        Exportar
      </Button>
      <Button variant="secondary">Duplicar</Button>
      <Button variant="ghost">Ver histórico</Button>
      <Button variant="destructive" size="icon" aria-label="Excluir pedido">
        <Trash2Icon aria-hidden />
      </Button>
    </div>
  );
}
```

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"link" \| "default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| null` | `"default"` |  |
| `size` | `"sm" \| "lg" \| "default" \| "xs" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg" \| null` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## ButtonGroup

Botões encostados numa peça só, com `ButtonGroupText` para um texto entre eles e `ButtonGroupSeparator` para dividir.

```tsx
import { ButtonGroup, ButtonGroupText, ButtonGroupSeparator } from "@geminexus/reactify/primitives";
```

```tsx title="paginas-do-relatorio.tsx"
import { useState } from "react";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@geminexus/reactify/primitives";
import { ChevronLeftIcon, ChevronRightIcon, PrinterIcon } from "lucide-react";

const totalDePaginas = 8;

function PaginasDoRelatorio() {
  const [pagina, setPagina] = useState(2);

  return (
    <ButtonGroup aria-label="Relatório de estoque">
      <Button
        variant="outline"
        size="icon"
        aria-label="Página anterior"
        disabled={pagina === 1}
        onClick={() => setPagina(pagina - 1)}
      >
        <ChevronLeftIcon aria-hidden />
      </Button>
      <ButtonGroupText className="tabular-nums">
        Página {pagina} de {totalDePaginas}
      </ButtonGroupText>
      <Button
        variant="outline"
        size="icon"
        aria-label="Próxima página"
        disabled={pagina === totalDePaginas}
        onClick={() => setPagina(pagina + 1)}
      >
        <ChevronRightIcon aria-hidden />
      </Button>
      <ButtonGroupSeparator />
      <Button variant="outline">
        <PrinterIcon data-icon="inline-start" aria-hidden />
        Imprimir
      </Button>
    </ButtonGroup>
  );
}
```

### ButtonGroup

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical" \| null` | — |  |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ButtonGroupText

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ButtonGroupSeparator

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Toggle

Um botão que fica pressionado ou solto (`pressed`), para uma opção que vale na hora.

```tsx
import { Toggle } from "@geminexus/reactify/primitives";
```

```tsx title="destaque.tsx"
import { useState } from "react";
import { Toggle } from "@geminexus/reactify/primitives";
import { StarIcon } from "lucide-react";

function DestaqueNaVitrine() {
  const [destacado, setDestacado] = useState(true);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline" pressed={destacado} onPressedChange={setDestacado}>
        <StarIcon data-icon="inline-start" aria-hidden />
        Destaque na vitrine
      </Toggle>
      <span className="text-sm text-muted-foreground">
        {destacado ? "Aparece na página inicial da loja." : "Só aparece na busca."}
      </span>
    </div>
  );
}
```

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline" \| null` | `"default"` |  |
| `size` | `"sm" \| "lg" \| "default" \| null` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

Sem slots: o conteúdo entra por children e pelas props.

### Partes

Sem partes em classNames: o className vale na raiz.

## ToggleGroup

Botões de alternância num grupo, com uma parada de Tab e as setas entre eles. O `value` é uma lista; sem `multiple`, só um fica marcado.

```tsx
import { ToggleGroup, ToggleGroupItem } from "@geminexus/reactify/primitives";
```

```tsx title="visualizacao.tsx"
import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@geminexus/reactify/primitives";
import { KanbanIcon, LayoutGridIcon, ListIcon } from "lucide-react";

const visualizacoes = [
  { value: "lista", label: "Lista", icon: <ListIcon aria-hidden /> },
  { value: "grade", label: "Grade", icon: <LayoutGridIcon aria-hidden /> },
  { value: "quadro", label: "Quadro", icon: <KanbanIcon aria-hidden /> },
];

function VisualizacaoDasTarefas() {
  const [valor, setValor] = useState<string[]>(["lista"]);
  const atual = visualizacoes.find((item) => item.value === valor[0]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ToggleGroup
        aria-label="Visualização das tarefas"
        value={valor}
        // Sem `multiple`, o grupo marca no máximo um item; clicar no marcado o
        // solta, e aqui a visualização atual fica.
        onValueChange={(proximo) => proximo.length > 0 && setValor(proximo)}
      >
        {visualizacoes.map((item) => (
          <ToggleGroupItem
            key={item.value}
            value={item.value}
            variant="outline"
            aria-label={item.label}
          >
            {item.icon}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <span className="text-sm text-muted-foreground">{atual?.label}</span>
    </div>
  );
}
```

### ToggleGroup

#### Props

Sem props próprias.

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### ToggleGroupItem

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `variant` | `"default" \| "outline" \| null` | `"default"` |  |
| `size` | `"sm" \| "lg" \| "default" \| null` | `"default"` |  |

Repassa também as props do @base-ui/react e as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

## Kbd

Uma tecla de atalho; o `KbdGroup` junta as teclas de uma combinação.

```tsx
import { Kbd, KbdGroup } from "@geminexus/reactify/primitives";
```

```tsx title="atalhos.tsx"
import { Kbd, KbdGroup } from "@geminexus/reactify/primitives";

const atalhos = [
  { acao: "Buscar pedidos", teclas: ["Ctrl", "K"] },
  { acao: "Salvar a fatura", teclas: ["Ctrl", "S"] },
  { acao: "Nova tarefa", teclas: ["N"] },
];

function AtalhosDoTeclado() {
  return (
    <dl className="grid w-full max-w-xs gap-2 text-sm">
      {atalhos.map(({ acao, teclas }) => (
        <div key={acao} className="flex items-center justify-between gap-4">
          <dt>{acao}</dt>
          <dd>
            <KbdGroup>
              {teclas.map((tecla) => (
                <Kbd key={tecla}>{tecla}</Kbd>
              ))}
            </KbdGroup>
          </dd>
        </div>
      ))}
    </dl>
  );
}
```

### Kbd

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.

### KbdGroup

#### Props

Sem props próprias.

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

Sem partes em classNames: o className vale na raiz.
