import {
  createContext,
  Suspense,
  useContext,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactElement,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { lazyPart } from "../../../lib/lazy-part";
import { withOpenOnClick, type TriggerElement } from "../../../lib/trigger";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";

/** Um item da galeria: a imagem grande, o texto dela e a legenda. */
export interface LightboxItem {
  /** A imagem em tela cheia (a versão em alta, quando há). */
  src: string;
  /** O texto da imagem, como no `<img>`; `""` quando a legenda já a descreve. */
  alt: string;
  /** Candidatos por densidade ou largura, como no `<img>`. */
  srcSet?: string;
  /** As larguras em que a imagem aparece, como no `<img>`. */
  sizes?: string;
  /** Legenda sob a imagem: o nome do produto, o crédito da foto. */
  caption?: ReactNode;
  /**
   * A imagem pequena da faixa de miniaturas (`thumbnails`). Sem ela, a
   * miniatura usa o próprio `src`.
   */
  thumb?: string;
}

/**
 * As partes do `Lightbox` que aceitam classe em `classNames`: `backdrop` (o
 * fundo escuro), `header` (a faixa do contador, do zoom e do fechar),
 * `counter`, `toolbar` (os botões de zoom), `close`, `slide` (a caixa de cada
 * imagem), `image`, `caption`, `thumbnails` (a faixa de miniaturas) e
 * `thumbnail` (cada miniatura). A raiz (o painel de tela cheia) é o
 * `className`.
 */
export const lightboxParts = [
  "backdrop",
  "header",
  "counter",
  "toolbar",
  "close",
  "slide",
  "image",
  "caption",
  "thumbnails",
  "thumbnail",
] as const;
export type LightboxPart = (typeof lightboxParts)[number];

/** Os atributos `data-*` estáveis do `Lightbox`, para o CSS e os testes de quem usa. */
export const lightboxStates = [
  {
    part: "root",
    attr: "data-single",
    when: "A galeria tem uma imagem só: sem setas nem contador.",
  },
  {
    part: ["root", "slide", "image"],
    attr: "data-zoomed",
    when: "A imagem à vista está ampliada (o nível passou do ajuste à tela).",
  },
  { part: "slide", attr: "data-active", when: "A imagem à vista." },
  {
    part: "image",
    attr: "data-panning",
    when: "A imagem ampliada está sendo arrastada.",
  },
  { part: "thumbnail", attr: "data-active", when: "A miniatura da imagem à vista." },
] as const satisfies readonly StateAttribute<LightboxPart>[];

/** As props nativas do painel de tela cheia: `data-*`, eventos, `style` e `ref`. */
export type LightboxRootProps = Omit<
  ComponentPropsWithRef<"div">,
  "children" | "className" | "defaultValue" | "role"
>;

export interface LightboxProps extends LightboxRootProps {
  /** As imagens da galeria, na ordem. Uma só vira o "ampliar" de uma imagem. */
  items: readonly LightboxItem[];
  /** Aberto (controlado). */
  open?: boolean;
  /** Começa aberto (não controlado). Padrão `false`. */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (o X, Esc, o clique fora da imagem). */
  onOpenChange?: (open: boolean) => void;
  /** A imagem à vista, de 0 (controlado). */
  index?: number;
  /** A imagem à vista ao abrir (não controlado). Padrão `0`. */
  defaultIndex?: number;
  /** Chamado com a posição da imagem à vista (setas, gesto, teclado). */
  onIndexChange?: (index: number) => void;
  /**
   * O elemento que abre a galeria (um `Button`, uma miniatura em botão): o
   * `onClick` dele é preservado e o foco volta a ele ao fechar. Para abrir
   * pelas próprias imagens, use `<Image zoom />` dentro de um `LightboxGroup`.
   */
  trigger?: TriggerElement;
  /** Depois da última imagem, a seta volta à primeira (e o contrário). Padrão `false`. */
  loop?: boolean;
  /**
   * O zoom da imagem à vista: pinça com dois dedos, toque duplo e duplo
   * clique, roda com Ctrl, as teclas `+`, `-` e `0`, e os botões de aproximar,
   * afastar e ajustar à tela na faixa de cima. Ampliada, a imagem se desloca
   * pelo arrasto e pelas setas. `false` tira os gestos e os botões. Padrão
   * `true`.
   */
  zoomable?: boolean;
  /** O maior nível de zoom (1 é o ajuste à tela). Padrão `4`. */
  maxZoom?: number;
  /**
   * A faixa de miniaturas sob a legenda (com mais de uma imagem): a da
   * imagem à vista fica marcada, e o clique leva à foto. Cada miniatura usa
   * o `thumb` do item (ou o `src`). Some na tela baixa demais para ela.
   * Padrão `false`.
   */
  thumbnails?: boolean;
  /**
   * Nome acessível da galeria ("Fotos da mochila de lona"). Sem ele, vale o
   * das mensagens ("Imagem ampliada").
   */
  label?: string;
  /** Classes do painel de tela cheia. */
  className?: string;
  /** Classes por parte (`lightboxParts`); somam às do kit. */
  classNames?: ClassNames<LightboxPart>;
}

/** O que a vista baixada sob demanda recebe. @internal */
export interface LightboxViewProps extends Pick<
  LightboxProps,
  "items" | "loop" | "zoomable" | "maxZoom" | "thumbnails" | "label" | "className" | "classNames"
> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  index: number;
  onIndexChange: (index: number) => void;
  /** A saída terminou: quem monta pode tirar a vista da árvore. */
  onExited: () => void;
  /** A vista entra animada (a galeria que já nasce aberta com a página, não). */
  animateOpen: boolean;
  /** As props nativas do painel de tela cheia (`data-*`, eventos, `ref`). */
  rootProps: LightboxRootProps;
}

// O diálogo de tela cheia e o carrossel ficam fora do pacote de quem só
// desenha uma `Image`: baixam na primeira abertura (ou quando o ponteiro
// chega à miniatura).
const LightboxView = lazyPart<LightboxViewProps>(() =>
  import("./lightbox-view").then((module) => module.LightboxView),
);

/** Baixa a vista do `Lightbox` antes da primeira abertura. @internal */
export function preloadLightbox(): Promise<unknown> {
  return LightboxView.preload();
}

/**
 * Galeria em tela cheia: uma imagem por vez sobre o fundo escuro, com setas,
 * gesto de arrastar, teclado (← e →, Home e End), contador e legenda. A
 * imagem à vista amplia por pinça, toque duplo, roda com Ctrl, teclas e
 * botões (`zoomable`), e `thumbnails` põe a faixa de miniaturas. Fecha no X,
 * no Esc e no clique fora da imagem; o foco fica preso na galeria e volta a
 * quem a abriu. Com uma imagem só, é o "ampliar": sem setas nem contador.
 *
 * Abre por `open` (controlado), por `trigger` ou, sem estado nenhum no app,
 * por `<Image zoom />` dentro de um `LightboxGroup`. A imagem à vista é o
 * `index`, também controlado ou não. A galeria é baixada na primeira
 * abertura: não pesa em quem só desenha as miniaturas.
 *
 * `loop`, `zoomable`, `maxZoom`, `thumbnails`, `className` e `classNames`
 * aceitam padrão pelo `KitDefaults` (chave `Lightbox`).
 *
 * @example
 * <Lightbox items={photos} trigger={<Button>Ver fotos</Button>} />
 */
export function Lightbox(allProps: LightboxProps) {
  const {
    items,
    open: givenOpen,
    defaultOpen = false,
    onOpenChange,
    index: givenIndex,
    defaultIndex = 0,
    onIndexChange,
    trigger,
    loop,
    zoomable,
    maxZoom,
    thumbnails,
    label,
    className,
    classNames,
    ...rootProps
  } = useKitDefaults("Lightbox", allProps);
  const [open, setOpen] = useControllableState({
    value: givenOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "Lightbox.open",
  });
  const [index, setIndex] = useControllableState({
    value: givenIndex,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
    name: "Lightbox.index",
  });
  // A vista entra na árvore na primeira abertura e sai quando a saída termina.
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  // A galeria que nasce aberta com a página não anima a entrada; depois de
  // fechada uma vez, toda abertura anima.
  const bornOpen = useRef(open);
  const last = Math.max(0, items.length - 1);

  return (
    <>
      {trigger && withOpenOnClick(trigger, () => setOpen(true), open)}
      {mounted && items.length > 0 && (
        <Suspense fallback={null}>
          <LightboxView
            items={items}
            open={open}
            onOpenChange={setOpen}
            // Posição fora da lista (itens que mudaram) cai na ponta.
            index={Math.min(Math.max(0, index), last)}
            onIndexChange={setIndex}
            onExited={() => {
              bornOpen.current = false;
              setMounted(false);
            }}
            animateOpen={!bornOpen.current}
            loop={loop}
            zoomable={zoomable}
            maxZoom={maxZoom}
            thumbnails={thumbnails}
            label={label}
            className={className}
            classNames={classNames}
            rootProps={rootProps}
          />
        </Suspense>
      )}
    </>
  );
}

/** Uma imagem inscrita no grupo: o item dela e onde ela está na página. */
interface Member {
  id: string;
  item: LightboxItem;
  element: Element | null;
}

interface GroupApi {
  register: (member: Member) => () => void;
  open: (id: string) => void;
}

const LightboxGroupContext = createContext<GroupApi | null>(null);

/** A galeria do grupo: as imagens na ordem da página e a que está à vista. */
interface Shown {
  members: Member[];
  /** A imagem à vista, por quem a inscreveu: a posição muda quando outras entram ou saem. */
  id: string;
  index: number;
}

// As imagens na ordem em que aparecem na página.
function inPageOrder(members: readonly Member[]): Member[] {
  return [...members].sort((first, second) => {
    if (!first.element || !second.element) return 0;
    const position = first.element.compareDocumentPosition(second.element);
    return position & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });
}

export interface LightboxGroupProps extends Pick<
  LightboxProps,
  "loop" | "zoomable" | "maxZoom" | "thumbnails" | "label" | "className" | "classNames"
> {
  /** O conteúdo com as imagens (`<Image zoom />`), em qualquer profundidade. */
  children: ReactNode;
}

/**
 * Liga as imagens de dentro numa galeria só: cada `<Image zoom />` abre o
 * `Lightbox` nela mesma, e as setas passam pelas outras, na ordem em que
 * aparecem na página. Não desenha nada em volta: o layout das miniaturas é
 * do app (uma `Grid`, uma `ScrollRow`). Com a galeria aberta, a imagem que
 * entra ou sai da página entra ou sai da galeria: a que está à vista segue à
 * vista; se é ela que sai, fica a vizinha; sem nenhuma, a galeria fecha.
 *
 * @example
 * <LightboxGroup label="Fotos da mochila">
 *   <Grid minItemWidth="8rem">
 *     {photos.map((photo) => (
 *       <Image key={photo.src} src={photo.thumb} zoomSrc={photo.src} alt={photo.alt} zoom />
 *     ))}
 *   </Grid>
 * </LightboxGroup>
 */
export function LightboxGroup({ children, ...lightbox }: LightboxGroupProps) {
  const members = useRef<Member[]>([]);
  const [shown, setShown] = useState<Shown | null>(null);
  const [open, setOpen] = useState(false);
  // Com a galeria aberta, a imagem que entra ou sai da página pede nova conta.
  const live = useRef(false);
  live.current = open;
  const [version, bump] = useReducer((count: number) => count + 1, 0);
  const api = useMemo<GroupApi>(
    () => ({
      register: (member) => {
        members.current = [...members.current.filter((other) => other.id !== member.id), member];
        if (live.current) bump();
        return () => {
          members.current = members.current.filter((other) => other.id !== member.id);
          if (live.current) bump();
        };
      },
      open: (id) => {
        // A ordem da galeria é a da página, lida na hora de abrir.
        const ordered = inPageOrder(members.current);
        const index = Math.max(
          0,
          ordered.findIndex((member) => member.id === id),
        );
        setShown({ members: ordered, id, index });
        setOpen(true);
      },
    }),
    [],
  );
  // As imagens mudaram com a galeria aberta. A conta roda depois de todas as
  // inscrições do mesmo commit: a imagem que só trocou de props (sai e entra
  // de novo) não conta como saída.
  useEffect(() => {
    if (version === 0 || !live.current) return;
    const ordered = inPageOrder(members.current);
    // Não sobrou nenhuma: a galeria fecha, ainda com as imagens de antes na saída.
    if (ordered.length === 0) {
      setOpen(false);
      return;
    }
    setShown((current) => {
      if (!current) return current;
      const found = ordered.findIndex((member) => member.id === current.id);
      // A imagem à vista segue à vista, na posição nova; se foi ela que saiu,
      // fica a vizinha que tomou o lugar (ou a última).
      const index = found >= 0 ? found : Math.min(current.index, ordered.length - 1);
      return { members: ordered, id: (ordered[index] as Member).id, index };
    });
  }, [version]);
  const items = useMemo(() => shown?.members.map((member) => member.item) ?? [], [shown]);
  return (
    <LightboxGroupContext.Provider value={api}>
      {children}
      {shown && (
        <Lightbox
          {...lightbox}
          items={items}
          open={open}
          onOpenChange={setOpen}
          index={shown.index}
          onIndexChange={(index) =>
            setShown(
              (current) =>
                current && { ...current, index, id: current.members[index]?.id ?? current.id },
            )
          }
        />
      )}
    </LightboxGroupContext.Provider>
  );
}

/**
 * O botão que cobre a `Image` com `zoom`: abre a imagem grande, sozinha ou na
 * galeria do `LightboxGroup` em volta. Fica por cima da imagem, sem mudar a
 * caixa dela, e é o que recebe o foco, o Enter e o toque.
 *
 * @internal
 */
export function ImageZoomTrigger({
  item,
  className,
}: {
  item: LightboxItem;
  className?: string;
}): ReactElement {
  const { messages } = useKit();
  const group = useContext(LightboxGroupContext);
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  // O item mais recente, sem inscrever de novo a cada render.
  const latest = useRef(item);
  useEffect(() => {
    latest.current = item;
  });
  const { src, alt, srcSet, sizes, caption, thumb } = item;
  useEffect(() => {
    if (!group) return;
    return group.register({
      id,
      item: { src, alt, srcSet, sizes, thumb, caption: latest.current.caption },
      element: button.current,
    });
    // A legenda em nó muda de identidade a cada render: entra pelo `latest`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group, id, src, alt, srcSet, sizes, thumb, typeof caption === "string" ? caption : null]);

  return (
    <>
      <button
        ref={button}
        type="button"
        data-slot="image-zoom"
        aria-haspopup="dialog"
        aria-label={messages.zoomImage(alt)}
        // Adianta a galeria quando o ponteiro ou o foco chegam à miniatura.
        onPointerEnter={() => void preloadLightbox()}
        onFocus={() => void preloadLightbox()}
        onClick={() => (group ? group.open(id) : setOpen(true))}
        className={cn(
          "absolute inset-0 cursor-zoom-in rounded-[inherit] outline-hidden focus-visible:focus-outline-inset",
          className,
        )}
      />
      {!group && (
        <Lightbox items={[item]} open={open} onOpenChange={setOpen} label={alt || undefined} />
      )}
    </>
  );
}
