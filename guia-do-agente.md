## Qual componente usar para quê

Cada linha é uma peça do kit: o que ela resolve e de onde importar. Abaixo da tabela, o exemplo mínimo de cada uma. Nos exemplos, o que não vem do import (`acoesDoPedido`, `<Marca />`, os ícones) é do app: o formato dos dados está nas seções abaixo, e ícone é qualquer `ReactNode`.

| Peça | Para quê | Import |
| --- | --- | --- |
| `ActionBar` | As ações de uma página, de um painel ou de uma seleção: a principal sempre à vista e o resto recolhido em “Mais ações” quando falta largura. | `@geminexus/reactify` |
| `ActionMenu` | As ações de uma linha ou de um cartão atrás das reticências (ou de um botão seu). Diz por que a ação está bloqueada e confirma antes de destruir. | `@geminexus/reactify` |
| `Alert` | Aviso fixo na página, com ícone e texto em cada tom: o que aconteceu, o próximo passo e, se preciso, as ações. | `@geminexus/reactify` |
| `AppBar` | A barra do topo da casca: botão de menu, marca, navegação em linha, título, uma busca no meio e as ações à direita. | `@geminexus/reactify` |
| `AppShell` | A casca da tela: barra do topo, painéis laterais, conteúdo e a navegação do celular, numa grade só. | `@geminexus/reactify` |
| `AutocompleteField` | Busca entre muitas opções enquanto digita, sem caixa nem acento. | `@geminexus/reactify` |
| `Avatar` | Foto de uma pessoa ou marca, com as iniciais do nome de reserva sem imagem, enquanto carrega e se falhar. Tem anel, marca no canto e o grupo com +N. | `@geminexus/reactify` |
| `AvatarGroup` | Avatares lado a lado, cada um entrando um quarto do lado sobre o anterior. | `@geminexus/reactify` |
| `BottomNav` | A navegação do celular: uma pílula fixa no pé da tela com os links, ações e grupos `mobile` da mesma config da Drawer. | `@geminexus/reactify` |
| `Breadcrumbs` | A trilha até a página atual, a partir de links prontos. Recolhe o meio num menu quando é longa e mostra o nome inteiro do nível cortado. | `@geminexus/reactify` |
| `Button` | Dispara uma ação ou leva a outra página. Diz por que está desabilitado, mostra o carregando e confirma antes de destruir. | `@geminexus/reactify` |
| `ButtonToggle` | Botões que ficam marcados: a forma de ver uma lista, o período de um relatório, o estilo do texto. Um ou vários, com o motivo do item bloqueado. | `@geminexus/reactify` |
| `Card` | Superfície de quadro com mídia, título, conteúdo e ações, empilhados ou lado a lado (`layout`), com cada região trocável por `slots`. Vira link ou botão inteiro (`href`, `onClick`), seção da página com `headingLevel` e contêiner de breakpoint com `breakpointsOf`. | `@geminexus/reactify` |
| `CheckboxField` | Um sim ou não que vale no envio, com a explicação ao lado. | `@geminexus/reactify` |
| `Chip` | Rótulo curto num tom: atributo, etiqueta removível, filtro ligado ou o carimbo de estado de um pedido. O rótulo longo quebra, nunca corta. | `@geminexus/reactify` |
| `ChipGroup` | Chips que marcam: filtros de status, categorias, tamanhos. Um ou vários, com o ✓ no filtro, e quebram de linha quando não cabem. | `@geminexus/reactify` |
| `CodeBlock` | Código com destaque de sintaxe e botão de copiar. O realce carrega sob demanda e, em stream, colore só as linhas novas. | `@geminexus/reactify` |
| `Col` | A largura em doze avos vale do breakpoint dela para cima: `cols` (desde o celular), `sm`, `md`, `lg` e `xl`. | `@geminexus/reactify` |
| `CommandPalette` | Busca e executa ações de qualquer ponto do app, com Ctrl+K (⌘K). Filtra por rótulo e sinônimos, mostra os recentes e busca no servidor. | `@geminexus/reactify` |
| `confirm` | Pergunta de sim ou não sem estado no app: `await confirm({ … })` abre a confirmação do kit e resolve `true` ou `false`. | `@geminexus/reactify` |
| `Confirmation` | A confirmação declarativa, com gatilho próprio: o mesmo `alertdialog` do `confirm()`, centrado também no celular. | `@geminexus/reactify` |
| `Container` | Limita e centra o conteúdo: `full` ocupa tudo, `contained` (padrão) vai até 1152px e `narrow` até 768px, com as calhas laterais do kit (16px abaixo de `md`, 32px dele para cima). | `@geminexus/reactify` |
| `ContextMenu` | As ações de uma área pelo clique direito ou pelo toque longo, com as mesmas `ActionConfig` do `ActionMenu`. É atalho: as ações seguem à vista. | `@geminexus/reactify` |
| `CurrencyField` | Dinheiro no formato do `locale`, com a moeda do `KitProvider`; o valor vai como número puro, e vazio vai como `undefined`. | `@geminexus/reactify` |
| `DataTable` | Tabela por configuração de colunas: ordena, filtra, busca e pagina sozinha ou pelo servidor, marca linhas para ações em lote e vira cartões no celular. | `@geminexus/reactify` |
| `DateField` | Uma data ou um intervalo, digitado na máscara do `locale` ou escolhido no calendário, com limites, dias bloqueados e feriados. Serve solto ou no `FormBuilder`, pelo `type: "date"`. | `@geminexus/reactify` |
| `DescriptionList` | Pares de rótulo e valor em texto, como os dados de um pedido ou de um cliente, em linha ou empilhados pela largura da própria lista. | `@geminexus/reactify` |
| `Dialog` | Diálogo modal com título, corpo que rola e rodapé de ações. Abre pelo gatilho sem estado no app, vira bottom sheet no celular e pergunta antes de perder o que foi digitado. | `@geminexus/reactify` |
| `Drawer` | O painel lateral da casca: permanente, rail ou temporário, com a navegação por config ou um conteúdo livre. | `@geminexus/reactify` |
| `FileField` | Arquivos por arrastar e soltar ou pelo seletor, com tipo, tamanho e quantidade conferidos, o envio de cada um com progresso e os anexos que já estão no servidor. Serve solto ou no `FormBuilder`, pelo `type: "file"`. | `@geminexus/reactify` |
| `FormBuilder` | O formulário inteiro por configuração: seções, colunas, validação pelo schema zod, envio e erro do servidor. | `@geminexus/reactify` |
| `FormDialog` | O FormBuilder num diálogo: abre pelo gatilho, envia e fecha, faz etapas e pergunta antes de perder o que foi digitado. | `@geminexus/reactify` |
| `FormSections` | As seções e a grade do FormBuilder dentro do formulário do app: o `useForm`, o envio e o botão continuam dele. | `@geminexus/reactify` |
| `FormSubmitError` | O erro do envio: lançado no `onSubmit`, mostra a falha do servidor no campo de mesmo `name` ou no topo do formulário. | `@geminexus/reactify` |
| `Highlight` | O termo em destaque fora do campo, sem caixa nem acento: “cafe” marca “Café”. | `@geminexus/reactify` |
| `Image` | Imagem com a caixa reservada antes de carregar, entrada suave e uma reserva no mesmo tamanho quando não há foto ou ela falha. | `@geminexus/reactify` |
| `KitDefaults` | Padrões de props para uma área da tela: uma barra de ações compacta, um formulário com campos `outlined`. | `@geminexus/reactify` |
| `KitProvider` | A fronteira do kit com o app: idioma, moeda, link do router, rota ativa, tela do celular e padrões de props, num provider só na raiz. | `@geminexus/reactify` |
| `List` | Registros em linhas ou em grade de cartões, com mídia, carimbo, ações e destino, os estados de carregando, vazio e erro e a rolagem infinita (`hasMore` e `onEndReached`). | `@geminexus/reactify` |
| `ListItem` | Um item de lista: ícone ou mídia, título, descrição, `meta` e ações. | `@geminexus/reactify` |
| `Markdown` | O renderizador de Markdown do kit, com tabelas, listas de tarefa e código. Aguenta texto em stream sem piscar e não executa HTML cru. | `@geminexus/reactify` |
| `Metric` | Um número com nome, em algarismos tabulares, com a variação contra o período anterior dita em texto e não só na cor. | `@geminexus/reactify` |
| `NavIconBadge` | O ícone com o selo da contagem no canto, como no rail e na `BottomNav`. | `@geminexus/reactify` |
| `NavItemLabel` | O rótulo de um item próprio com a contagem: o número aparece, e o leitor de tela ouve o nome inteiro. | `@geminexus/reactify` |
| `NavList` | A lista que a `Drawer` desenha, para pôr a mesma navegação noutro painel: seções com rótulo, grupos em acordeão ou flyout, contagem, item desabilitado com o motivo (focável, dito na dica e na descrição acessível), ação em qualquer nível (`onSelect`, `badge`, `disabled`), `itemProps` com eventos e `data-*` por item (preload) e o ativo pela rota. | `@geminexus/reactify` |
| `NumberField` | Um número exato, com − e + nas pontas e as setas do teclado, parando em `min` e `max`. | `@geminexus/reactify` |
| `OtpField` | Um código curto, uma casa por dígito; colar preenche todas. | `@geminexus/reactify` |
| `Page` | A estrutura de uma página do app: trilha, cabeçalho com título e ações, avisos, abas, conteúdo e a barra de salvar. | `@geminexus/reactify` |
| `PageHeader` | O cabeçalho da `Page` sozinho, com as mesmas props: para uma tela que monta o próprio corpo e quer o título, o carimbo e as ações no padrão do app. | `@geminexus/reactify` |
| `Pagination` | Troca a página de uma lista longa. Mostra a janela de números na tela larga e “Página X de Y” no celular, com alvo de toque de 44px. | `@geminexus/reactify` |
| `Popover` | Painel flutuante ancorado a um botão, para filtros, ajustes rápidos e um resumo de contexto. Guarda o próprio estado, e o conteúdo fecha o painel por `{ close }`. | `@geminexus/reactify` |
| `Progress` | O andamento de uma tarefa longa, em barra ou em anel, com a porcentagem ou sem saber quanto falta. | `@geminexus/reactify` |
| `QueryState` | Decide o que a tela de uma busca mostra: o esqueleto, o vazio com a ação que resolve, o erro com Tentar de novo, o sem acesso ou o conteúdo. | `@geminexus/reactify` |
| `RadioField` | Poucas opções, todas à vista, cada uma com uma linha de apoio. | `@geminexus/reactify` |
| `Row` | Grade de 12 colunas: a `Row` é a linha, cada `Col` diz a largura por breakpoint, e o `Container` limita e centra a página. | `@geminexus/reactify` |
| `SaveBar` | A barra arredondada de alterações não salvas, com Descartar e Salvar (desce para uma segunda linha quando o texto não cabe), presa ao pé (ou ao topo) da área que rola. | `@geminexus/reactify` |
| `ScrollRow` | Fileira que rola na horizontal: chips, avatares, cards e capas, com setas nas pontas, gesto, esmaecimento e seleção opcional. | `@geminexus/reactify` |
| `ScrollRowItem` | Dá valor e estado a um item. | `@geminexus/reactify` |
| `SearchField` | Busca de texto livre com sugestões: Enter busca o que foi digitado, e as sugestões são atalhos (link, ação ou preencher e buscar). | `@geminexus/reactify` |
| `SecretField` | Senha e chave de acesso: o texto fica oculto e `revealable` põe o botão de mostrar. | `@geminexus/reactify` |
| `SelectField` | Uma opção (ou várias, com `multiple`) de uma lista curta fora do `FormBuilder`. | `@geminexus/reactify` |
| `Skeleton` | O lugar do conteúdo enquanto ele carrega, com a forma dele: texto, lista, cartão, tabela ou avatar. | `@geminexus/reactify` |
| `SliderField` | Um número numa faixa, arrastando ou pelas setas, com marcas e o valor no balão. | `@geminexus/reactify` |
| `SplitLayout` | Conteúdo e uma lateral de largura fixa, lado a lado a partir de um breakpoint e empilhados abaixo dele, com um lado preso ao rolar. | `@geminexus/reactify` |
| `Stack` | Pilha ou fileira com o espaço da escala do kit; a direção, o espaço e o alinhamento podem mudar por breakpoint. | `@geminexus/reactify` |
| `Stepper` | As etapas de um processo e onde a pessoa está nele. Com painéis, vira assistente: Voltar, Continuar, validação antes de avançar e Concluir. | `@geminexus/reactify` |
| `SwitchField` | Liga e desliga uma preferência que vale na hora: aqui, cada troca já salva. | `@geminexus/reactify` |
| `TableFilters` | Os filtros de uma lista com os campos do formulário e uma pílula por filtro aplicado; num contêiner estreito, os campos vão para um painel. | `@geminexus/reactify` |
| `Tabs` | Seções irmãs da mesma tela, uma de cada vez. Rola quando não cabe, guarda o que foi digitado no painel e segue a rota com `href`. | `@geminexus/reactify` |
| `TextareaField` | Texto longo, que cresce com o conteúdo entre `rows` e `maxRows`; o contador mostra quanto falta. | `@geminexus/reactify` |
| `TextField` | Texto de uma linha fora do `FormBuilder`, com o mesmo desenho e a mesma máscara do campo `text` do formulário. | `@geminexus/reactify` |
| `toast` | Aviso passageiro de qualquer ponto do app: `toast()`, `toast.success`, `toast.error` e `toast.promise`, sem montar nada (o `KitProvider` já monta o host). `toast.custom(({ id, close }) => <MeuCartao />, opções)` desenha o cartão inteiro do app e mantém o motor do kit (posição, tempo, pilha, arrasto, anúncio, `onClose`; o mesmo `id` substitui); `title` em texto é o que o leitor de tela anuncia. | `@geminexus/reactify` |
| `Toaster` | O host dos avisos passageiros: o `KitProvider` já o monta, e o app chama `toast()` de qualquer lugar. | `@geminexus/reactify` |
| `Tooltip` | Dica curta ao passar o mouse ou focar com o teclado: nomeia um botão só de ícone ou mostra o atalho de uma ação. | `@geminexus/reactify` |
| `TruncatedText` | Texto que corta com reticências quando não cabe, em uma linha ou em várias. Cortado, abre o texto inteiro num tooltip no mouse e no foco. | `@geminexus/reactify` |
| `TruncatedTextGroup` | Envolve vários textos cortados na mesma área (as células de uma tabela): os tooltips dividem o atraso, e passar de um nome ao outro abre na hora. | `@geminexus/reactify` |
| `useShellGeometry` | Devolve `scroller` (o `main` que rola, ou `null` quando é o documento), `scrollMode`, `insets` (o que a app bar, a `BottomNav` e a área segura cobrem, em px), `inShell` e `scrollToTop()` (suave; instantâneo com movimento reduzido). Serve a quem rola ou posiciona algo por conta própria: rolar ao topo, medir o que a casca cobre. | `@geminexus/reactify` |

### Exemplo mínimo por peça

#### ActionBar

```tsx
import { ActionBar } from "@geminexus/reactify";

<ActionBar primaryAction={enviarFatura} actions={acoesDaFatura}>
  Fatura 2026-0412
</ActionBar>
```

#### ActionMenu

```tsx
import { ActionMenu } from "@geminexus/reactify";

<ActionMenu label="Ações do pedido PED-1042" actions={acoesDoPedido} />
```

#### Alert

```tsx
import { Alert } from "@geminexus/reactify";

<Alert title="Pedido em separação">
  O pedido #4821 sai do estoque amanhã às 9h.
</Alert>
```

#### AppBar

```tsx
import { AppBar } from "@geminexus/reactify";

<AppBar brand={<Marca />} title="Pedidos" actions={<AcoesDaBarra />} />
```

#### AppShell

```tsx
import { AppBar, AppShell, Drawer } from "@geminexus/reactify";

<AppShell
  nav={navegacao}
  appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
  start={<Drawer footer={<Conta />} />}
  variant="inset"
>
  <Tela caminho="/pedidos" />
</AppShell>
```

#### Avatar

```tsx
import { Avatar } from "@geminexus/reactify";

<Avatar name="Maria da Silva" src={cliente.foto} size="lg" />
```

#### BottomNav

```tsx
import { BottomNav } from "@geminexus/reactify";

<BottomNav nav={navegacao} />
```

#### Breadcrumbs

```tsx
import { Breadcrumbs } from "@geminexus/reactify";

<Breadcrumbs items={productTrail} />
```

#### Button

```tsx
import { Button } from "@geminexus/reactify";

<Button variant="flat" color="primary" prependIcon={<CheckIcon aria-hidden />}>
  Aprovar pedido
</Button>
```

#### ButtonToggle

```tsx
import { ButtonToggle } from "@geminexus/reactify";

<ButtonToggle
  label="Período do relatório"
  items={periodos}
  defaultValue={["30"]}
  mandatory
/>
```

#### Card

```tsx
import { Button, Card } from "@geminexus/reactify";

<Card
  title="Estoque de canecas"
  subtitle="Atualizado há 2 horas"
  actions={<><Button variant="text">Ver movimentações</Button><Button variant="flat" color="primary">Repor estoque</Button></>}
>
  <p className="text-ui tabular-nums">1.248 unidades no Depósito Sul</p>
</Card>
```

#### Chip

```tsx
import { Chip } from "@geminexus/reactify";

<Chip prependIcon={<TruckIcon aria-hidden />}>
  Frete expresso
</Chip>
```

#### ChipGroup

```tsx
import { ChipGroup } from "@geminexus/reactify";

<ChipGroup
  label="Status do pedido"
  items={statusDoPedido}
  defaultValue={["separacao"]}
  filter
  multiple
  size="md"
/>
```

#### CodeBlock

```tsx
import { CodeBlock } from "@geminexus/reactify";

<CodeBlock code={pedido} language="json" title="pedido-2026-0457.json" />
```

#### CommandPalette

```tsx
import { Button, CommandPalette } from "@geminexus/reactify";

<CommandPalette
  groups={commands}
  trigger={<Button variant="outlined" color="neutral">Buscar ação</Button>}
/>
```

#### confirm

```tsx
import { confirm } from "@geminexus/reactify";

const ok = await confirm({
  title: "Excluir a fatura #1093?",
  confirmLabel: "Excluir fatura",
  destructive: true,
});
```

#### ContextMenu

```tsx
import { ContextMenu } from "@geminexus/reactify";

<ContextMenu actions={acoesDoPedido}>
  <div tabIndex={0}>PED-1042 · Padaria Estrela</div>
</ContextMenu>
```

#### DataTable

```tsx
import { DataTable } from "@geminexus/reactify";

<DataTable items={orders} columns={orderColumns} columnVisibility />
```

#### DateField

```tsx
import { DateField } from "@geminexus/reactify";

<DateField label="Data de entrega" defaultValue={new Date(2026, 11, 15)} />
```

#### DescriptionList

```tsx
import { DescriptionList } from "@geminexus/reactify";

<DescriptionList
  items={[{ label: "Cliente", value: "Ana Souza" }, { label: "Total", value: "R$ 182,40" }]}
/>
```

#### Dialog

```tsx
import { Button, Dialog, TextField } from "@geminexus/reactify";

<Dialog
  trigger={<Button variant="flat" color="primary">Renomear projeto</Button>}
  title="Renomear projeto"
  description="O nome aparece nas tarefas e nos relatórios."
  actions={({ close }) => <><Button onClick={close}>Cancelar</Button><Button variant="flat" color="primary" onClick={close}>Salvar nome</Button></>}
>
  <TextField label="Nome do projeto" defaultValue="Reforma da loja do centro" />
</Dialog>
```

#### Drawer

```tsx
import { Drawer } from "@geminexus/reactify";

<Drawer
  nav={navegacao}
  header={({ collapsed }) => <Marca compacta={collapsed} />}
  footer={({ collapsed }) => <Conta compacta={collapsed} />}
  mode="rail"
/>
```

#### FileField

```tsx
import { FileField } from "@geminexus/reactify";

<FileField
  label="Comprovante de pagamento"
  accept=".pdf,image/*"
  maxSize={5_000_000}
  hint="PDF ou imagem, até 5 MB."
/>
```

#### FormBuilder

```tsx
import { FormBuilder } from "@geminexus/reactify";

<FormBuilder
  schema={taskSchema}
  fields={taskFields}
  defaultValues={task}
  submitLabel="Criar tarefa"
  onSubmit={createTask}
/>
```

#### FormDialog

```tsx
import { Button, FormDialog } from "@geminexus/reactify";

<FormDialog
  trigger={<Button variant="flat" color="primary">Nova tarefa</Button>}
  title="Nova tarefa"
  schema={taskSchema}
  fields={taskFields}
  submitLabel="Criar tarefa"
  onSubmit={createTask}
/>
```

#### FormSections

```tsx
import { FormSections } from "@geminexus/reactify";

<FormSections form={form} sections={deliverySections} />
```

#### FormSubmitError

```tsx
import { FormSubmitError } from "@geminexus/reactify";

throw new FormSubmitError({ fieldErrors: { sku: "SKU já cadastrado" }, formError: "Revise o produto." });
```

#### Image

```tsx
import { Image } from "@geminexus/reactify";

<Image
  src={produto.foto}
  alt="Caneca de cerâmica 350 ml"
  className="w-48"
  aspect="square"
  rounded="xl"
/>
```

#### KitProvider

```tsx
import { KitProvider } from "@geminexus/reactify";

<KitProvider>
  <App />
</KitProvider>
```

#### List

```tsx
import { List } from "@geminexus/reactify";

<List
  label="Tarefas da equipe"
  items={tasks}
  render={taskItem}
  layout="media"
  divider="line"
/>
```

#### Markdown

```tsx
import { Markdown } from "@geminexus/reactify";

<Markdown>
  O pedido **2026-0457** saiu para entrega. Acompanhe no [site da transportadora](https://rastreio.example.com/BR8812345).
</Markdown>
```

#### Metric

```tsx
import { Metric } from "@geminexus/reactify";

<Metric
  label="Receita no mês"
  value={48200}
  format="currency"
  prependIcon={<WalletIcon aria-hidden />}
  delta={{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }}
/>
```

#### Page

```tsx
import { Page } from "@geminexus/reactify";

<Page title="Pedidos">
  <ListaDePedidos />
</Page>
```

#### Pagination

```tsx
import { Pagination } from "@geminexus/reactify";

<Pagination pageCount={24} defaultPage={7} />
```

#### Popover

```tsx
import { Button, CheckboxField, Popover } from "@geminexus/reactify";

<Popover
  title="Filtrar pedidos"
  description="Mostra só os pedidos nos estados marcados."
  trigger={<Button variant="outlined" color="neutral">Filtrar</Button>}
>
  {({ close }) => <><CheckboxField label="Estado do pedido" options={statuses} /><Button onClick={close}>Aplicar</Button></>}
</Popover>
```

#### Progress

```tsx
import { Progress } from "@geminexus/reactify";

<Progress label="Importando pedidos" value={40} showValue />
```

#### QueryState

```tsx
import { QueryState } from "@geminexus/reactify";

<QueryState query={invoicesQuery} empty={emptyInvoices}>
  {(invoices) => <InvoiceList invoices={invoices} />}
</QueryState>
```

#### Row

```tsx
import { Col, Row } from "@geminexus/reactify";

<Row>
  <Col cols={4}>…</Col>
  <Col cols={3}>…</Col>
  <Col cols={3}>…</Col>
</Row>
```

#### SaveBar

```tsx
import { SaveBar } from "@geminexus/reactify";

<SaveBar dirty={dirty} onSave={save} onDiscard={reset} />
```

#### ScrollRow

```tsx
import { Chip, ScrollRow, ScrollRowItem } from "@geminexus/reactify";

<ScrollRow label="Categorias" defaultValue="Todas" arrows="auto">
  {categorias.map((nome) => (
    <ScrollRowItem key={nome} value={nome}>
      {({ selected, select }) => (
        <Chip selected={selected} onClick={select}>{nome}</Chip>
      )}
    </ScrollRowItem>
  ))}
</ScrollRow>
```

#### SearchField

```tsx
import { SearchField } from "@geminexus/reactify";

<SearchField
  label="Buscar produtos"
  items={suggestions}
  filter={true}
  onSubmit={(text) => navigate(`/busca?q=${encodeURIComponent(text)}`)}
/>
```

#### SelectField

```tsx
import { SelectField } from "@geminexus/reactify";

<SelectField
  label="Status do pedido"
  options={orderStatuses}
  defaultValue="picking"
  hint="O cliente recebe um aviso a cada troca."
/>
```

#### Skeleton

```tsx
import { Skeleton } from "@geminexus/reactify";

<Skeleton preset="list" />
```

#### SplitLayout

```tsx
import { SplitLayout } from "@geminexus/reactify";

<SplitLayout
  aside={<ResumoDoPedido />}
  asideLabel="Resumo do pedido"
  asideWidth="64"
  stackBelow="sm"
>
  <ItensDoPedido />
</SplitLayout>
```

#### Stack

```tsx
import { Stack } from "@geminexus/reactify";

<Stack>
  <Etapa />
  <Etapa />
  <Etapa />
</Stack>
```

#### Stepper

```tsx
import { Stepper } from "@geminexus/reactify";

<Stepper label="Etapas do pedido" steps={orderSteps} defaultValue="pagamento" />
```

#### TableFilters

```tsx
import { TableFilters } from "@geminexus/reactify";

<TableFilters fields={deliveryFields} defaultValues={applied} />
```

#### Tabs

```tsx
import { Tabs } from "@geminexus/reactify";

<Tabs label="Seções do pedido" tabs={orderTabs} />
```

#### TextField

```tsx
import { TextField } from "@geminexus/reactify";

<TextField label="Razão social" defaultValue="Mercado Bom Preço Ltda." />
```

#### toast

```tsx
import { toast } from "@geminexus/reactify";

toast.success("Pedido #4821 salvo", { description: "O cliente recebe o e-mail em instantes." })
```

#### Tooltip

```tsx
import { Button, Tooltip } from "@geminexus/reactify";

<Tooltip content="Baixar a nota fiscal do pedido">
  <Button variant="outlined" color="neutral" size="icon" aria-label="Baixar nota fiscal"><DownloadIcon aria-hidden /></Button>
</Tooltip>
```

#### TruncatedText

```tsx
import { TruncatedText } from "@geminexus/reactify";

<TruncatedText text={cliente.nome} className="max-w-64 text-ui" />
```

#### useShellGeometry

```tsx
import { useShellGeometry } from "@geminexus/reactify";

const { scrollToTop } = useShellGeometry();
```
