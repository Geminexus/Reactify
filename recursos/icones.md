# Ícones

Os ícones que o kit desenha trocam por papel no provider; onde a tela passa um ícone, serve qualquer biblioteca, e o kit dá o tamanho.

O kit desenha os ícones de dentro das peças (fechar, setas, ✓, carregando) com o `lucide-react`. Cada um tem um papel, e o app troca qualquer papel no `KitProvider`. Onde a tela passa o ícone, a prop é `ReactNode`: qualquer biblioteca serve. Ícone nunca é a única pista: erro, sucesso e andamento vêm sempre com texto.

## Ícone nas props

`prependIcon`, `appendIcon`, o `icon` de uma ação e o filho de um botão só de ícone recebem um elemento. Passe-o sem tamanho e com `aria-hidden`: o kit o dimensiona pelo lugar (16px num botão ou campo, 20px num item de lista, de navegação ou num aviso), e quem dá o nome acessível é o rótulo.

### Com texto, sozinho e de outra biblioteca

```tsx title="props.tsx"
import { Button } from "@geminexus/reactify";
import { ChevronRightIcon, PlusIcon, Trash2Icon } from "lucide-react";

// Um SVG próprio: sem tamanho e com `currentColor`, o kit dimensiona e a peça dá a cor.
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </svg>
  );
}

function IconProps() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button prependIcon={<PlusIcon aria-hidden />}>Criar pedido</Button>
      <Button variant="text" appendIcon={<ChevronRightIcon aria-hidden />}>
        Ver pedidos
      </Button>
      <Button size="icon" aria-label="Excluir pedido" color="destructive">
        <Trash2Icon aria-hidden />
      </Button>
      <Button variant="tonal" prependIcon={<SparkIcon />}>
        Gerar resumo
      </Button>
    </div>
  );
}
```

```tsx
<Button prependIcon={<PlusIcon aria-hidden />}>Criar pedido</Button>
<Button variant="text" appendIcon={<ChevronRightIcon aria-hidden />}>
  Ver pedidos
</Button>
<Button size="icon" aria-label="Excluir pedido" color="destructive">
  <Trash2Icon aria-hidden />
</Button>
```

O botão só de ícone leva `size="icon"` e `aria-label`, que vira o nome dele: sem `aria-label`, o tipo não compila. Um ícone que não vem do `lucide-react` (outra biblioteca ou um SVG próprio) entra do mesmo jeito; use `currentColor` no traço ou no preenchimento, para seguir a cor da peça:

```tsx
// Um SVG próprio: sem tamanho e com `currentColor`, o kit dimensiona e a peça dá a cor.
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </svg>
  );
}
```

## Os ícones do kit

O `icons` do `KitProvider` troca qualquer papel; os que faltam ficam no padrão. Chave desconhecida não compila. O valor é um elemento que desenha um `<svg>`: o kit tira dele as classes de tamanho (`size-*`, `w-*`, `h-*`) e guarda as demais (cor, giro).

```tsx
// Fora do componente; os papéis que faltam ficam no padrão do kit.
const squareIcons: Partial<KitIcons> = {
  close: (
    <Glyph>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="square" />
    </Glyph>
  ),
  success: (
    <Glyph>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 12l3 3 5-6" />
    </Glyph>
  ),
  check: (
    <Glyph>
      <path d="M5 12l4 4 10-10" strokeLinecap="square" />
    </Glyph>
  ),
  separator: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
  prev: (
    <Glyph>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Glyph>
  ),
  next: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
};
```

### Ícones próprios no provider

```tsx title="troca.tsx"
import {
  Alert,
  ButtonToggle,
  Chip,
  KitProvider,
  Pagination,
  Stepper,
  type KitIcons,
} from "@geminexus/reactify";
import { useState, type ReactNode } from "react";

// Ícones próprios, desenhados à mão: o mesmo caminho serve para um ícone de
// qualquer biblioteca. Sem tamanho e com `currentColor`.
function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
      {children}
    </svg>
  );
}

// Fora do componente; os papéis que faltam ficam no padrão do kit.
const squareIcons: Partial<KitIcons> = {
  close: (
    <Glyph>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="square" />
    </Glyph>
  ),
  success: (
    <Glyph>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 12l3 3 5-6" />
    </Glyph>
  ),
  check: (
    <Glyph>
      <path d="M5 12l4 4 10-10" strokeLinecap="square" />
    </Glyph>
  ),
  separator: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
  prev: (
    <Glyph>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Glyph>
  ),
  next: (
    <Glyph>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Glyph>
  ),
};

const orderSteps = [
  { id: "cart", title: "Carrinho" },
  { id: "shipping", title: "Entrega" },
  { id: "payment", title: "Pagamento" },
];

function Showcase() {
  const [page, setPage] = useState(2);
  return (
    <div className="flex flex-col gap-4">
      <Alert tone="success" title="Fatura 2026-117 paga" closable>
        O cliente recebe o recibo por e-mail.
      </Alert>
      <div className="flex flex-wrap items-center gap-2">
        <Chip closable onClose={() => {}}>
          Status: enviado
        </Chip>
        <Chip closable onClose={() => {}}>
          Transportadora: Rota Sul
        </Chip>
      </div>
      <Stepper steps={orderSteps} value="payment" label="Etapas do pedido" />
      <Pagination page={page} pageCount={4} onPageChange={setPage} />
    </div>
  );
}

function IconSwap() {
  const [set, setSet] = useState("square");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Ícones do kit"
        mandatory
        value={[set]}
        onValueChange={([next]) => next && setSet(next)}
        items={[
          { value: "square", label: "Próprios" },
          { value: "kit", label: "Padrão" },
        ]}
      />
      <KitProvider icons={set === "square" ? squareIcons : undefined}>
        <Showcase />
      </KitProvider>
    </div>
  );
}
```

Num provider aninhado, os ícones mesclam chave a chave com os de fora.

Os papéis, o padrão e onde cada um aparece

| Chave | Onde aparece |
| --- | --- |
| `close` | Fechar ou dispensar: Dialog, painel, Alert, Toast, Chip, arquivo. |
| `clear` | Limpar o valor ou a seleção: campos, Autocomplete, seleção da tabela. |
| `check` | Escolhido: Checkbox, opções, menus, passo concluído, sucesso do Button. |
| `loading` | Carregando (o kit gira): Button, Toast, QueryState, Spinner. |
| `dropdown` | Abrir a lista: Select, Autocomplete, mês e ano do calendário. |
| `expand` | Abrir e fechar um trecho (o kit gira): seção, linha da tabela. |
| `prev` | Anterior: Pagination, mês do calendário, rolar as abas. |
| `next` | Próximo: Pagination, mês do calendário, rolar as abas. |
| `first` | Primeira página: Pagination com bordas. |
| `last` | Última página: Pagination com bordas. |
| `scrollUp` | Rolar a lista do Select para cima. |
| `scrollDown` | Rolar a lista do Select para baixo. |
| `scrollToEnd` | Voltar ao fim da conversa. |
| `separator` | Entre itens de uma sequência: Breadcrumbs, Stepper. |
| `submenu` | Abrir o submenu. |
| `more` | Mais ações ou itens escondidos: ActionMenu, Breadcrumbs, Pagination. |
| `search` | Busca da CommandPalette. |
| `copy` | Copiar (CodeBlock). |
| `menu` | Abrir a navegação no celular (AppBar e o Mais da BottomNav). |
| `sidebar` | Abrir e fechar a barra lateral. |
| `pin` | Fixar o rail da Drawer aberto. |
| `info` | Tom informativo: Alert, Toast. |
| `success` | Tom de sucesso: Alert, Toast. |
| `warning` | Tom de atenção: Alert, Toast, ação destrutiva do menu. |
| `danger` | Tom de erro: Alert, Toast, erro do QueryState. |
| `fieldError` | Erro de um campo ou de um arquivo. |
| `file` | Arquivo sem miniatura. |
| `upload` | Área de soltar arquivos. |
| `retry` | Tentar de novo o envio de um arquivo. |
| `show` | Mostrar o segredo. |
| `hide` | Esconder o segredo. |
| `increment` | Somar um passo no campo de número. |
| `decrement` | Tirar um passo no campo de número. |
| `add` | Adicionar um item (seção repetível). |
| `delete` | Excluir ou descartar. |
| `moveUp` | Subir um item (seção repetível ordenável). |
| `moveDown` | Descer um item (seção repetível ordenável). |
| `calendar` | Abrir o calendário. |
| `clock` | Abrir a lista de horários. |
| `eyeDropper` | Pegar uma cor da tela, no campo de cor. |
| `sortAscending` | Coluna em ordem crescente. |
| `sortDescending` | Coluna em ordem decrescente. |
| `sortable` | Coluna que ordena, ainda sem ordem. |
| `columns` | Menu de colunas da tabela. |
| `clearFilters` | Limpar os filtros. |
| `filter` | Abrir o painel de filtros. |
| `trendUp` | Variação para cima (Metric). |
| `trendDown` | Variação para baixo (Metric). |
| `trendFlat` | Sem variação (Metric). |
| `forbidden` | Sem acesso (QueryState). |
| `offline` | Sem conexão (erro offline do QueryState). |
| `notFound` | Item não encontrado (erro notFound do QueryState). |
| `maintenance` | Em manutenção (ErrorPage). |
| `hint` | Ajuda de um rótulo, num tooltip: hint da coluna da DataTable. |
| `user` | Reserva do Avatar sem imagem nem nome. |
| `image` | Reserva da Image sem src ou com erro. |
| `themeLight` | Tema claro em vigor (ThemeToggle). |
| `themeDark` | Tema escuro em vigor (ThemeToggle). |
| `themeSystem` | Tema do aparelho em vigor (ThemeToggle, modo cycle). |
| `star` | A estrela da nota (Rating). |
| `play` | Retoma a troca automática (Carousel). |
| `pause` | Pausa a troca automática (Carousel). |

## Catálogo

Os ícones do `lucide-react` que o kit e os exemplos usam, com o uso de cada um. Prefira estes para a mesma ideia: o mesmo desenho diz a mesma coisa em todas as telas.

- `PlusIcon`: criar, adicionar
- `PencilIcon`: editar
- `SaveIcon`: salvar
- `Trash2Icon`: excluir (ação destrutiva)
- `ArchiveIcon`: arquivar
- `CopyIcon`: copiar
- `DownloadIcon`: baixar arquivo
- `FilePlusIcon`: novo arquivo
- `FileTextIcon`: arquivo, documento, fatura
- `PlayIcon`: iniciar, reproduzir
- `SquareIcon`: parar
- `PackageIcon`: produto, pacote, pedido
- `ActivityIcon`: atividade, métrica
- `SearchIcon`: busca
- `FilterIcon`: filtrar
- `FilterXIcon`: limpar filtros
- `SettingsIcon`: configuração
- `KeyRoundIcon`: chave, segredo
- `LockIcon`: bloqueado, sem permissão
- `AtSignIcon`: e-mail, menção
- `TagIcon`: etiqueta
- `CalendarIcon`: data
- `ClockIcon`: agendado, em andamento
- `CheckIcon`: marcado, salvo
- `CircleCheckIcon`: sucesso, sempre com texto
- `CircleAlertIcon`: informação, atenção
- `TriangleAlertIcon`: aviso, sempre com texto
- `OctagonXIcon`: erro, sempre com texto
- `Loader2Icon`: carregando (gira)
- `XIcon`: fechar, remover
- `MinusIcon`: diminuir, seleção parcial
- `MenuIcon`: abrir a navegação
- `PanelLeftIcon`: recolher a barra lateral
- `EllipsisIcon`: mais ações
- `ChevronDownIcon`: abrir lista, expandir
- `ChevronUpIcon`: recolher
- `ChevronLeftIcon`: anterior
- `ChevronRightIcon`: próximo, trilha de navegação
- `ArrowUpIcon`: ordem crescente
- `ArrowDownIcon`: ordem decrescente
- `ArrowUpDownIcon`: coluna ordenável
- `ArrowUpRightIcon`: variação positiva, link externo
