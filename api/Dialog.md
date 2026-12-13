# Dialog

Diálogo modal com título, descrição, corpo que rola e rodapé de ações.

Abre pelo `trigger` sem estado no app (não controlado; `defaultOpen` começa
aberto) ou pelo par `open`/`onOpenChange` (controlado). `children` e
`actions` em função recebem `{ close }`, que fecha sem passar pelo
`confirmOnClose`. Com `onSubmit`, corpo e rodapé viram um `<form>`. Tela
cheia e rodapé do sheet respeitam a área segura do aparelho.

No celular (abaixo de `md`) vira bottom sheet com alça (`mobile="sheet"`, o
padrão): arrastar a alça para cima maximiza; para baixo fecha. Maximizado,
descer encolhe até a altura compacta (do conteúdo ou da `DialogFold`) e
depois desliza: soltar abaixo dela (ou num arremesso para baixo) fecha num
gesto só, acima dela volta ao compacto. Tocar na alça (ou Enter/Espaço)
alterna maximizar.
`fullscreen` ocupa a tela inteira em qualquer tamanho, ou só no celular com
`"mobile"`; em tela cheia não há sheet.

O `hide` e os valores por breakpoint do corpo e do rodapé seguem a tela;
com `breakpointsOf="container"`, a largura da caixa (ou do sheet), como o
`Card`. A caixa abre em portal: não herda o contêiner do painel de onde foi
aberta. O Dialog não tem `hide`: ele é
aberto e fechado, não escondido. O `size` aceita valor por breakpoint
(`dialogResponsiveProps`), sempre pela tela; o `closable`, pela tela ou, com
`breakpointsOf="container"`, pela caixa.

O modo é decidido uma vez, ao abrir (lido do store de breakpoints da tela na
hora, sem quadro extra), e fica até a próxima abertura: girar a tela ou redimensionar
com o diálogo aberto não troca a forma, então o que a pessoa digitou não se
perde. O gesto "voltar" do sistema (`close-watcher`, o voltar do Android)
segue o `persistent` e o `confirmOnClose` como o Esc; só a rota e o
histórico do navegador são da tela, porque o kit não conhece o router.

Partes (`dialogParts`): `backdrop` (o fundo), `header`, `title`,
`description`, `body` (o corpo que rola), `footer` (o rodapé das ações),
`close` (o X, que vence o `className` dos padrões do `Button`) e `handle`
(a alça do sheet). O popup segue no `className`. Na chave `Dialog` do
`KitProvider.defaults` e do `KitDefaults`, `size`, `mobile`, `fullscreen` e
`closable` valem quando a instância não os passa, e `className` e `classNames` somam
às da instância; valem também no `FormDialog` e nas confirmações do kit
(o `confirm()` e o "Descartar alterações?"), que são diálogos do kit.

O "Descartar alterações?" é a `Confirmation` do kit (`kind="discard"`):
texto, ícone e botões se customizam pela chave `Confirmation` dos padrões.
Para customizá-lo só num diálogo, envolva esse `Dialog` num `KitDefaults`
com a chave `Confirmation`; o Dialog não tem prop para isso.

```tsx
import { Dialog } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `breakpointsOf` | `"screen" \| "container"` | — | De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint). Sem a prop, os breakpoints são os da tela (`md:`); uma caixa de 672px nunca chegaria ao `@kit-md` (um formulário de duas colunas viraria uma). O diálogo abre em portal, fora de qualquer painel, então não herda o contêiner de onde foi aberto. `"container"` (opt-in) faz o conteúdo seguir a largura da caixa (ou do sheet), que ganha `@container`; `"screen"` é o mesmo que sem a prop. |
| `open` | `boolean` | — | Diálogo aberto (controlado). Sem ele, o diálogo guarda o próprio estado. |
| `defaultOpen` | `boolean` | `false` | Começa aberto (não controlado). Padrão `false`. |
| `trigger` | `TriggerElement` | — | Elemento que abre o diálogo (um `Button`): o `onClick` dele roda antes e, com `preventDefault`, o diálogo não abre; o foco volta a ele ao fechar. Sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre. |
| `title` (obrigatória) | `ReactNode` | — | Título; o texto dele é o nome acessível do diálogo. Aceita nó (um número em negrito, um link): o nome vem do texto que ele desenha. |
| `description` | `ReactNode` | — | Frase de apoio sob o título, ligada ao diálogo como descrição acessível. Aceita nó, como o `title`. |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`h1`…`h6`), para o diálogo seguir a hierarquia da página. Sem ele, o título é `h2`. |
| `children` | `DialogContent` | — | Corpo do diálogo, entre o cabeçalho e o rodapé; rola por dentro quando não cabe. Em função, recebe `{ close }`. |
| `actions` | `DialogContent` | — | Ações do rodapé; o botão principal é o último. Em função, recebe `{ close }`: `actions={({ close }) => <Button onClick={close}>Cancelar</Button>}`. |
| `closable` (aceita breakpoint) | `Responsive<boolean>` | `true` | Mostra o X (Fechar) no canto. Padrão `true`. Com `false`, o diálogo fecha pelas `actions`, Esc, clique fora e o gesto (esses, só sem `persistent`): o `closable` só controla o X. Aceita valor por breakpoint, resolvido por CSS (o X fica montado e some, e o respiro do cabeçalho some junto), pela tela ou, com `breakpointsOf="container"`, pela caixa; o `mobile` segue a tela. @example <Dialog closable={{ mobile: false }} title="Renomear projeto">…</Dialog> // sem o X no celular |
| `titleHidden` (aceita breakpoint) | `Responsive<boolean>` | `false` | Deixa o título só para o leitor de tela: continua dando nome ao diálogo, mas não aparece. Aceita valor por breakpoint, resolvido por CSS, como o `closable` (`{ mobile: true }`: escondido só no celular, onde a alça do sheet já basta). Sem descrição nem `slots.header`, o cabeçalho some junto onde o título some, e o corpo sobe até a alça (ou até o topo da caixa); com o X à vista, ele fica no canto, sobre o topo do corpo. Padrão `false`. @example <Dialog title="Detalhes do pedido" titleHidden={{ mobile: true }}>…</Dialog> |
| `maximized` | `boolean` | — | No sheet do celular, se ele ocupa a tela inteira (o que a alça alterna). Controlado com `onMaximizedChange`; sem ele, estado interno, que volta ao `defaultMaximized` a cada abertura. Na caixa, não vale. O conteúdo lê e muda o mesmo estado por `useDialogControls()` (ou pelo `children` em função). |
| `defaultMaximized` | `boolean` | `false` | O `maximized` de cada abertura sem controle. Padrão `false` (a altura do conteúdo). |
| `background` | `ReactNode` | — | Fundo atrás do painel inteiro (alça, cabeçalho, corpo e rodapé), no formato dele: segue o raio da caixa e o do sheet (reto quando maximizado), fica parado enquanto o corpo rola e não recebe toque. Para a capa borrada de um item, um degradê da marca, uma textura. A camada é a parte `background` (`classNames.background`); o conteúdo dela ocupa a camada inteira (posicione dentro dela, como um `absolute` no topo). @example <Dialog title="Pedido 1042" background={<div className="h-full bg-linear-to-b from-primary/30 to-transparent" />}>…</Dialog> |
| `confirmOnClose` | `boolean \| (() => boolean)` | `false` | Pergunta "Descartar alterações?" antes de fechar por Esc, clique fora, o gesto "voltar" do sistema (`close-watcher`), arrastar o sheet ou a alça para baixo e o X (Fechar). A função é lida na hora de fechar (o estado sujo do formulário, por exemplo). O `close()` do conteúdo, ações que fecham por conta própria e o fechar programático (`open` controlado) não perguntam. |
| `size` (aceita breakpoint) | `Responsive<DialogSize>` | `"md"` | Largura máxima a partir de `sm`; não vale em tela cheia nem no sheet. Aceita valor por breakpoint (`{ base: "md", lg: "lg" }`), sempre pela tela: a caixa abre sobre a página, fora de qualquer contêiner (o escopo de contêiner do Dialog vale para o conteúdo dela). Resolvido por CSS, sem esperar a hidratação. |
| `fullscreen` | `boolean \| "mobile"` | `false` | Tela cheia em qualquer tamanho (`true`) ou só no celular (`"mobile"`). |
| `mobile` | `"sheet" \| "dialog"` | `"sheet"` | Forma no celular (abaixo de `md`): `"sheet"` é o bottom sheet com alça; `"dialog"` mantém a caixa centrada. |
| `persistent` | `boolean` | `false` | Nenhuma via implícita fecha: Esc, clique fora, o gesto "voltar" do sistema (`close-watcher`), arrastar o sheet para baixo e arrastar a alça. A cada tentativa o dialog pulsa para avisar (com movimento reduzido, o anel do popup se reforça). Fecha só por um botão explícito (o Fechar ou uma ação que chame `close()`). Com `confirmOnClose`, o Fechar ainda pergunta antes. Com `closable={false}`, passe `actions` que fechem. |
| `loading` | `boolean` | `false` | Trabalho em andamento (um envio): nenhuma via fecha nem pergunta. O X fica desabilitado, e Esc, clique fora, o gesto e a alça pulsam como no `persistent`. Só o `close()` e o fechar programático do app fecham. |
| `role` | `"dialog" \| "alertdialog"` | `"dialog"` | Papel do popup. `"alertdialog"` é das confirmações do próprio kit (o `confirm()` e o "Descartar alterações?"); o padrão é `"dialog"`. |
| `className` | `string` | — | Classes extras no popup (a caixa ou o sheet); vencem as do kit no merge. A largura da caixa vem com `sm:` (`sm:max-w-md`): para trocá-la, use o mesmo prefixo (`sm:max-w-xl`). |
| `classNames` | `ClassNames<DialogPart>` | — | Classes por parte (`dialogParts`): `backdrop`, `background` (com o `background`), `header`, `title`, `description`, `body`, `footer`, `close` e `handle` (só no sheet). A parte que não aparece não recebe classe. Os `data-*` de estado estão em `dialogStates` (`data-fullscreen`, `data-maximized`, `data-refused`…). |
| `slots` | `Slots<{ header: DialogHeaderSlot; }>` | — | Conteúdo das partes. `header`: o conteúdo do cabeçalho inteiro (um selo ou um ícone ao lado do título, um passo acima dele). Recebe o `title`, a `description` e as peças do kit (`renderTitle`, `renderDescription`) e o padrão (`renderDefault`, os dois juntos). O kit mantém a faixa do cabeçalho (o recuo, o lugar do X) e a parte `header` do `classNames`. Aceita padrão pelo `KitDefaults` (chave `Dialog`). @example slots={{ header: ({ renderTitle, renderDescription }) => ( <> <div className="flex items-center gap-2">{renderTitle()}<Badge>Rascunho</Badge></div> {renderDescription()} </> ) }} |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onOpenChange` | `(open: boolean) => void` | Pedido de abrir ou fechar (ativador, X, Esc, clique fora, gesto, arrastar o sheet, `close()`). |
| `onOpenChangeComplete` | `(open: boolean) => void` | Chamado quando a animação de abrir ou de fechar termina (depois da saída, ao fechar). |
| `onSubmit` | `(event: FormEvent<HTMLFormElement>, controls: DialogControls) => void` | Torna corpo e rodapé um `<form>`: Enter num campo ou um `type="submit"` nas `actions` envia. O kit chama `event.preventDefault()` antes, então a página não recarrega. O segundo argumento traz `{ close }`, para fechar depois de salvar sem estado no app. Com `loading`, o envio é ignorado (o Enter num campo não reenvia). Não use com outro `<form>` dentro (como o do `FormDialog`): formulário aninhado é inválido. |
| `onMaximizedChange` | `(maximized: boolean) => void` | Avisa quando a alça ou o conteúdo maximiza ou volta à altura do conteúdo. |

## Slots

- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<DialogHeaderSlot>`

## Partes

- `className`
  - `data-fullscreen`: A caixa ocupa a tela inteira (`fullscreen`, ou `"mobile"` no celular).
  - `data-maximized`: O sheet do celular está maximizado (pela alça).
  - `data-sheet-dragging`: A alça do sheet está sendo arrastada (a altura e, abaixo da altura compacta, a posição seguem o ponteiro).
  - `data-refused`: Uma tentativa de fechar foi recusada (`persistent`, `loading`) e há movimento reduzido no lugar do pulso; sai na próxima entrada de ponteiro ou tecla.
- `classNames.backdrop`
- `classNames.background`
- `classNames.header`
- `classNames.title`
- `classNames.description`
- `classNames.body`
  - `data-scroll-start`: O corpo rola e há conteúdo escondido acima da vista.
  - `data-scroll-end`: O corpo rola e há conteúdo escondido abaixo da vista.
- `classNames.footer`
- `classNames.close`
- `classNames.handle`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DialogContent](https://geminexus.github.io/Reactify/api/tipos/DialogContent.md), [DialogControls](https://geminexus.github.io/Reactify/api/tipos/DialogControls.md), [DialogHeaderSlot](https://geminexus.github.io/Reactify/api/tipos/DialogHeaderSlot.md), [DialogPart](https://geminexus.github.io/Reactify/api/tipos/DialogPart.md), [DialogSize](https://geminexus.github.io/Reactify/api/tipos/DialogSize.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Dialog.json](https://geminexus.github.io/Reactify/api/Dialog.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
