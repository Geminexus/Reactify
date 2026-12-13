# DialogProps

```tsx
import type { DialogProps } from "@geminexus/reactify";
```

## Definição

```ts
interface DialogProps extends Omit<
  ComponentProps<"div">,
  "title" | "children" | "className" | "role" | "onSubmit"
> {
  /**
   * De onde vêm os breakpoints do conteúdo (`hide`, valores por breakpoint).
   * Sem a prop, os breakpoints são os da tela (`md:`); uma caixa de 672px
   * nunca chegaria ao `@kit-md` (um formulário de duas colunas viraria uma).
   * O diálogo abre em portal, fora de qualquer painel, então não herda o
   * contêiner de onde foi aberto. `"container"` (opt-in) faz o conteúdo seguir
   * a largura da caixa (ou do sheet), que ganha `@container`; `"screen"` é o
   * mesmo que sem a prop.
   */
  breakpointsOf?: "screen" | "container";
  /** Diálogo aberto (controlado). Sem ele, o diálogo guarda o próprio estado. */
  open?: boolean;
  /** Começa aberto (não controlado). Padrão `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (ativador, X, Esc, clique fora, gesto, arrastar o sheet, `close()`). */
  onOpenChange?: (open: boolean) => void;
  /** Chamado quando a animação de abrir ou de fechar termina (depois da saída, ao fechar). */
  onOpenChangeComplete?: (open: boolean) => void;
  /**
   * Elemento que abre o diálogo (um `Button`): o `onClick` dele roda antes e,
   * com `preventDefault`, o diálogo não abre; o foco volta a ele ao fechar.
   * Sem `open`, `defaultOpen` nem `trigger`, o diálogo nunca abre.
   */
  trigger?: TriggerElement;
  /**
   * Título; o texto dele é o nome acessível do diálogo. Aceita nó (um número
   * em negrito, um link): o nome vem do texto que ele desenha.
   */
  title: ReactNode;
  /**
   * Frase de apoio sob o título, ligada ao diálogo como descrição acessível.
   * Aceita nó, como o `title`.
   */
  description?: ReactNode;
  /**
   * Nível do título (`h1`…`h6`), para o diálogo seguir a hierarquia da página.
   * Sem ele, o título é `h2`.
   */
  headingLevel?: HeadingLevel;
  /**
   * Corpo do diálogo, entre o cabeçalho e o rodapé; rola por dentro quando não
   * cabe. Em função, recebe `{ close }`.
   */
  children?: DialogContent;
  /**
   * Ações do rodapé; o botão principal é o último. Em função, recebe
   * `{ close }`: `actions={({ close }) => <Button onClick={close}>Cancelar</Button>}`.
   */
  actions?: DialogContent;
  /**
   * Torna corpo e rodapé um `<form>`: Enter num campo ou um `type="submit"`
   * nas `actions` envia. O kit chama `event.preventDefault()` antes, então a
   * página não recarrega. O segundo argumento traz `{ close }`, para fechar
   * depois de salvar sem estado no app. Com `loading`, o envio é ignorado
   * (o Enter num campo não reenvia). Não use com outro `<form>` dentro
   * (como o do `FormDialog`): formulário aninhado é inválido.
   */
  onSubmit?: (event: FormEvent<HTMLFormElement>, controls: DialogControls) => void;
  /**
   * Mostra o X (Fechar) no canto. Padrão `true`. Com `false`, o diálogo fecha
   * pelas `actions`, Esc, clique fora e o gesto (esses, só sem `persistent`):
   * o `closable` só controla o X. Aceita valor por breakpoint, resolvido por
   * CSS (o X fica montado e some, e o respiro do cabeçalho some junto), pela
   * tela ou, com `breakpointsOf="container"`, pela caixa; o `mobile` segue a
   * tela.
   *
   * @example
   * <Dialog closable={{ mobile: false }} title="Renomear projeto">…</Dialog> // sem o X no celular
   */
  closable?: Responsive<boolean>;
  /**
   * Deixa o título só para o leitor de tela: continua dando nome ao diálogo,
   * mas não aparece. Aceita valor por breakpoint, resolvido por CSS, como o
   * `closable` (`{ mobile: true }`: escondido só no celular, onde a alça do
   * sheet já basta). Sem descrição nem `slots.header`, o cabeçalho some junto
   * onde o título some, e o corpo sobe até a alça (ou até o topo da caixa);
   * com o X à vista, ele fica no canto, sobre o topo do corpo. Padrão `false`.
   *
   * @example
   * <Dialog title="Detalhes do pedido" titleHidden={{ mobile: true }}>…</Dialog>
   */
  titleHidden?: Responsive<boolean>;
  /**
   * No sheet do celular, se ele ocupa a tela inteira (o que a alça alterna).
   * Controlado com `onMaximizedChange`; sem ele, estado interno, que volta ao
   * `defaultMaximized` a cada abertura. Na caixa, não vale. O conteúdo lê e
   * muda o mesmo estado por `useDialogControls()` (ou pelo `children` em
   * função).
   */
  maximized?: boolean;
  /** O `maximized` de cada abertura sem controle. Padrão `false` (a altura do conteúdo). */
  defaultMaximized?: boolean;
  /** Avisa quando a alça ou o conteúdo maximiza ou volta à altura do conteúdo. */
  onMaximizedChange?: (maximized: boolean) => void;
  /**
   * Fundo atrás do painel inteiro (alça, cabeçalho, corpo e rodapé), no
   * formato dele: segue o raio da caixa e o do sheet (reto quando maximizado),
   * fica parado enquanto o corpo rola e não recebe toque. Para a capa borrada
   * de um item, um degradê da marca, uma textura. A camada é a parte
   * `background` (`classNames.background`); o conteúdo dela ocupa a camada
   * inteira (posicione dentro dela, como um `absolute` no topo).
   *
   * @example
   * <Dialog title="Pedido 1042" background={<div className="h-full bg-linear-to-b from-primary/30 to-transparent" />}>…</Dialog>
   */
  background?: ReactNode;
  /**
   * Pergunta "Descartar alterações?" antes de fechar por Esc, clique fora, o
   * gesto "voltar" do sistema (`close-watcher`), arrastar o sheet ou a alça
   * para baixo e o X (Fechar). A função é lida na hora de fechar (o estado
   * sujo do formulário, por exemplo). O `close()` do conteúdo, ações que
   * fecham por conta própria e o fechar programático (`open` controlado) não
   * perguntam.
   */
  confirmOnClose?: boolean | (() => boolean);
  /**
   * Largura máxima a partir de `sm`; não vale em tela cheia nem no sheet.
   * Aceita valor por breakpoint (`{ base: "md", lg: "lg" }`), sempre pela
   * tela: a caixa abre sobre a página, fora de qualquer contêiner (o escopo
   * de contêiner do Dialog vale para o conteúdo dela). Resolvido por CSS, sem
   * esperar a hidratação.
   */
  size?: Responsive<DialogSize>;
  /** Tela cheia em qualquer tamanho (`true`) ou só no celular (`"mobile"`). */
  fullscreen?: boolean | "mobile";
  /**
   * Forma no celular (abaixo de `md`): `"sheet"` é o bottom sheet com alça;
   * `"dialog"` mantém a caixa centrada.
   */
  mobile?: "sheet" | "dialog";
  /**
   * Nenhuma via implícita fecha: Esc, clique fora, o gesto "voltar" do
   * sistema (`close-watcher`), arrastar o sheet para baixo e arrastar a alça.
   * A cada tentativa o dialog pulsa para avisar (com movimento reduzido, o
   * anel do popup se reforça). Fecha só por um botão explícito (o Fechar ou
   * uma ação que chame `close()`). Com `confirmOnClose`, o Fechar ainda
   * pergunta antes. Com `closable={false}`, passe `actions` que fechem.
   */
  persistent?: boolean;
  /**
   * Trabalho em andamento (um envio): nenhuma via fecha nem pergunta. O X
   * fica desabilitado, e Esc, clique fora, o gesto e a alça pulsam como no
   * `persistent`. Só o `close()` e o fechar programático do app fecham.
   */
  loading?: boolean;
  /**
   * Papel do popup. `"alertdialog"` é das confirmações do próprio kit (o
   * `confirm()` e o "Descartar alterações?"); o padrão é `"dialog"`.
   */
  role?: "dialog" | "alertdialog";
  /**
   * Classes extras no popup (a caixa ou o sheet); vencem as do kit no merge.
   * A largura da caixa vem com `sm:` (`sm:max-w-md`): para trocá-la, use o
   * mesmo prefixo (`sm:max-w-xl`).
   */
  className?: string;
  /**
   * Classes por parte (`dialogParts`): `backdrop`, `background` (com o
   * `background`), `header`, `title`, `description`, `body`, `footer`,
   * `close` e `handle` (só no sheet). A
   * parte que não aparece não recebe classe. Os `data-*` de estado estão em
   * `dialogStates` (`data-fullscreen`, `data-maximized`, `data-refused`…).
   */
  classNames?: ClassNames<DialogPart>;
  /**
   * Conteúdo das partes. `header`: o conteúdo do cabeçalho inteiro (um selo
   * ou um ícone ao lado do título, um passo acima dele). Recebe o `title`, a
   * `description` e as peças do kit (`renderTitle`, `renderDescription`) e o
   * padrão (`renderDefault`, os dois juntos). O kit mantém a faixa do
   * cabeçalho (o recuo, o lugar do X) e a parte `header` do `classNames`.
   * Aceita padrão pelo `KitDefaults` (chave `Dialog`).
   *
   * @example
   * slots={{ header: ({ renderTitle, renderDescription }) => (
   *   <>
   *     <div className="flex items-center gap-2">{renderTitle()}<Badge>Rascunho</Badge></div>
   *     {renderDescription()}
   *   </>
   * ) }}
   */
  slots?: Slots<{ header: DialogHeaderSlot }>;
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DialogContent](https://geminexus.github.io/Reactify/api/tipos/DialogContent.md), [DialogControls](https://geminexus.github.io/Reactify/api/tipos/DialogControls.md), [DialogHeaderSlot](https://geminexus.github.io/Reactify/api/tipos/DialogHeaderSlot.md), [DialogPart](https://geminexus.github.io/Reactify/api/tipos/DialogPart.md), [DialogSize](https://geminexus.github.io/Reactify/api/tipos/DialogSize.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TriggerElement](https://geminexus.github.io/Reactify/api/tipos/TriggerElement.md).

## Citado pelos tipos

[ActionDialog](https://geminexus.github.io/Reactify/api/tipos/ActionDialog.md), [ConfirmationSlotProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlotProps.md), [FormDialogSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormDialogSlotProps.md), [TableFiltersDialogProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersDialogProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DialogProps.json](https://geminexus.github.io/Reactify/api/types/DialogProps.json).
