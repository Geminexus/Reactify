# DescriptionList

Pares de rótulo e valor em texto, como os dados de um pedido ou de um cliente, em linha ou empilhados pela largura da própria lista.

```tsx
import { DescriptionList } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `readonly DescriptionListItem[]` | — | Os pares, na ordem: `{ label, value }`, com `icon`, `fullWidth`, `id` e `className` opcionais. |
| `layout` (aceita breakpoint) | `Responsive<DescriptionListLayout>` | `"inline"` | Como cada par se arruma: `inline`, o rótulo à esquerda e o valor à direita, alinhados entre os pares; `stacked`, o rótulo acima do valor. Aceita valor por breakpoint, da largura da própria lista (`{ base: "stacked", sm: "inline" }`); `mobile` segue a tela. |
| `columns` (aceita breakpoint) | `Responsive<GridColumns>` | `1` | Colunas de pares, de 1 a 4, por breakpoint da largura da própria lista (`{ base: 1, md: 2 }`). Um par com `fullWidth` ocupa a linha inteira. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | O respiro de cada par, na escala da linha. Sem ela, segue a densidade da subárvore. Aceita valor por breakpoint, da largura da própria lista. |
| `loading` | `boolean` | — | Carregando: o valor de cada par vira esqueleto, numa região que anuncia "Carregando"; os rótulos ficam. Sem `items`, desenha três pares de esqueleto. |
| `empty` | `ReactNode` | — | O que mostrar sem pares (`items` vazio), fora do carregando. Padrão: nada. |
| `className` | `string` | — | Classes extras na raiz (o contêiner da lista). |
| `classNames` | `ClassNames<DescriptionListPart>` | — | Classes por parte (`descriptionListParts`): `list` (o `dl`, a grade das colunas), `item` (cada par), `label` (o `dt`), `value` (o `dd`) e `icon` (o ícone do rótulo). Para um par só, use o `className` do item. |
| `slots` | `Slots<{ label: DescriptionListSlotVars; value: DescriptionListSlotVars; }>` | — | Conteúdo do rótulo e do valor de cada par, em nó ou em função com `renderDefault`; recebem o `item` e o `index`. O kit mantém o `dt` e o `dd` em volta. O `value` não roda com `loading`. @example slots={{ value: ({ item }, renderDefault) => item.id === "total" ? <strong>{renderDefault()}</strong> : renderDefault() }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

Sem eventos próprios.

### Slots

- `slots.label`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<DescriptionListSlotVars>`
- `slots.value`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<DescriptionListSlotVars>`

### Partes

- `className`
  - `data-layout` (`"inline" | "stacked"`): O layout em vigor: o `layout` resolvido pelo breakpoint da largura da própria lista. No servidor e antes da medida, vale o da `base`.
  - `data-loading`: Carregando (`loading`).
  - `data-empty`: Sem pares (`items` vazio), fora do carregando.
- `classNames.list`
- `classNames.item`
- `classNames.label`
- `classNames.value`
- `classNames.icon`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DescriptionListItem](https://geminexus.github.io/Reactify/api/tipos/DescriptionListItem.md), [DescriptionListLayout](https://geminexus.github.io/Reactify/api/tipos/DescriptionListLayout.md), [DescriptionListPart](https://geminexus.github.io/Reactify/api/tipos/DescriptionListPart.md), [DescriptionListSlotVars](https://geminexus.github.io/Reactify/api/tipos/DescriptionListSlotVars.md), [GridColumns](https://geminexus.github.io/Reactify/api/tipos/GridColumns.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Anatomia

- `className`: Raiz
- `classNames.list`: Lista (a grade)
- `classNames.item`: Par
- `classNames.label`: Rótulo
- `classNames.value`: Valor
- `classNames.icon`: Ícone do rótulo

## Guia

### Props

#### Colunas e par na linha inteira

`columns` põe os pares em até 4 colunas, por breakpoint da largura da própria lista. `stacked` põe o rótulo acima do valor, que cabe melhor em colunas. O item com `fullWidth` ocupa a linha inteira (endereço, observação), e o `icon` vai antes do rótulo.

```tsx title="colunas.tsx"
import { Card, DescriptionList } from "@geminexus/reactify";
import { MailIcon, MapPinIcon, PhoneIcon, UserIcon } from "lucide-react";

function CustomerSheet() {
  return (
    <Card className="w-full" title="Cliente" subtitle="Desde março de 2024">
      <DescriptionList
        layout="stacked"
        columns={{ base: 1, sm: 2, lg: 3 }}
        items={[
          { label: "Nome", value: "Mariana Albuquerque", icon: <UserIcon aria-hidden /> },
          {
            label: "E-mail",
            value: "mariana.albuquerque@exemplo.com",
            icon: <MailIcon aria-hidden />,
          },
          { label: "Telefone", value: "(11) 98765-4321", icon: <PhoneIcon aria-hidden /> },
          {
            label: "Endereço de entrega",
            value:
              "Rua das Laranjeiras, 1.280, apto. 42, Jardim Botânico, São Paulo, SP, 01452-000",
            icon: <MapPinIcon aria-hidden />,
            fullWidth: true,
          },
        ]}
      />
    </Card>
  );
}
```

#### Layout pela largura

O `layout` aceita valor por breakpoint, medido na largura da própria lista e não na da tela: com `{ base: "stacked", sm: "inline" }`, a lista empilha num cartão estreito e põe lado a lado num largo, na mesma tela. O layout em vigor sai em `data-layout`.

```tsx title="layout-por-largura.tsx"
import { Card, DescriptionList, Stack } from "@geminexus/reactify";

const delivery = [
  { label: "Transportadora", value: "Rápido Sul Logística" },
  { label: "Código de rastreio", value: "BR482193057SP" },
  { label: "Saída do estoque", value: "Centro de distribuição de Campinas" },
  { label: "Volumes", value: "3 caixas, 12,4 kg" },
];

function LayoutByWidth() {
  return (
    <Stack gap="md" className="w-full">
      {/* O mesmo layout nos dois cartões: o estreito empilha, o largo põe lado a lado. */}
      <Card className="w-full max-w-xs" title="Entrega" subtitle="Cartão estreito">
        <DescriptionList layout={{ base: "stacked", sm: "inline" }} items={delivery} />
      </Card>
      <Card className="w-full" title="Entrega" subtitle="Cartão largo">
        <DescriptionList layout={{ base: "stacked", sm: "inline" }} items={delivery} />
      </Card>
    </Stack>
  );
}
```

#### Carregando e vazio

`loading` troca os valores por esqueleto e mantém os rótulos; sem `items`, desenha três pares de esqueleto. Sem pares, a lista mostra o `empty`. Clique em Atualizar.

```tsx title="estados.tsx"
import { Button, Card, DescriptionList } from "@geminexus/reactify";
import { useState } from "react";

const invoice = [
  { label: "Fatura", value: "FAT-2026-0193" },
  { label: "Vencimento", value: "20/12/2026" },
  { label: "Forma de pagamento", value: "Boleto" },
];

function States() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
      <Card
        title="Fatura"
        headerActions={
          <Button
            variant="text"
            size="sm"
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1500);
            }}
          >
            Atualizar
          </Button>
        }
      >
        <DescriptionList items={invoice} loading={loading} />
      </Card>
      <Card title="Dados fiscais">
        <DescriptionList
          items={[]}
          empty={<p className="text-meta text-muted-foreground">Nenhum dado fiscal cadastrado.</p>}
        />
      </Card>
    </div>
  );
}
```

#### Customização

Um par só, pelo `className` do item; todos, pelas `classNames` e pela `density`, na instância ou no `KitDefaults` (chave `DescriptionList`). Os slots `label` e `value` recebem o `item` e o `index` e embrulham o padrão com `renderDefault`: aqui, o total em negrito.

```tsx title="customizacao.tsx"
import { Card, DescriptionList, KitDefaults, useFormat } from "@geminexus/reactify";

function Customization() {
  const { formatNumber } = useFormat();
  return (
    <Card className="w-full max-w-xl" title="Resumo do pedido">
      <KitDefaults
        value={{
          DescriptionList: { density: "compact", classNames: { value: "text-right tabular-nums" } },
        }}
      >
        <DescriptionList
          items={[
            { label: "Produtos (3)", value: formatNumber("currency", 164.9) },
            { label: "Frete", value: formatNumber("currency", 17.5) },
            {
              id: "total",
              label: "Total",
              value: formatNumber("currency", 182.4),
              className: "border-t border-border",
            },
          ]}
          slots={{
            value: ({ item }, renderDefault) =>
              item.id === "total" ? <strong>{renderDefault()}</strong> : renderDefault(),
          }}
        />
      </KitDefaults>
    </Card>
  );
}
```

### Exemplos

#### Dados de um pedido

Cada item é um par `{ label, value }`, e os dois aceitam um nó: um `Chip` de situação, um link, um valor formatado pelo `useFormat`. Valor vazio (`undefined`, `null` ou texto vazio) aparece como — e é lido como sem valor; o 0 é valor.

```tsx title="pedido.tsx"
import { Card, Chip, DescriptionList, useFormat } from "@geminexus/reactify";

function OrderDetails() {
  const { formatNumber, formatDate } = useFormat();
  return (
    <Card className="w-full max-w-xl" title="Pedido #4821" subtitle="Feito pelo site">
      <DescriptionList
        items={[
          { label: "Cliente", value: "Ana Souza" },
          {
            label: "Situação",
            value: (
              <Chip variant="tonal" color="success">
                Pago
              </Chip>
            ),
          },
          { label: "Entrega prevista", value: formatDate(new Date(2026, 11, 14), "date") },
          { label: "Cupom", value: undefined },
          { label: "Total", value: formatNumber("currency", 182.4) },
        ]}
      />
    </Card>
  );
}
```

## Acessibilidade

- A lista é uma lista de definição (`dl`): cada rótulo é o termo (`dt`) e cada valor, a definição (`dd`).
- Valor vazio aparece como — e é lido como sem valor.
- O carregando anuncia Carregando uma vez e marca a lista como ocupada (`aria-busy`); os rótulos seguem legíveis.
- Par sem `label` gera aviso em dev: o valor ficaria sem nome no leitor de tela.

## Quando usar e quando não usar

Use para os dados de um registro em texto: os dados de um pedido, de um cliente, de uma fatura.

- Para um número em destaque, com variação, use a **Metric**.
- Para vários registros com as mesmas colunas, use a **DataTable** ou a **List**.

## Veja também

- [Metric](https://geminexus.github.io/Reactify/componentes/metric.md)
- [Card](https://geminexus.github.io/Reactify/componentes/card.md)
