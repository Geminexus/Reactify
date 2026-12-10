import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

/**
 * Primitivo: abas do Base UI por partes (`TabsList` com `variant` `default`,
 * `line` ou `pill`, `TabsTrigger`, `TabsContent`), com o indicador que
 * desliza. Prefira as `Tabs` de `components/navigation/tabs` (lista por
 * config, contagem, rolagem com botões nas pontas); use o primitivo para abas
 * verticais ou o trilho segmentado (`default`).
 *
 * Primitivo `owned`: não acompanha o shadcn (o indicador que desliza, a variante
 * `pill` e o visual do kit divergem demais da cópia dele).
 */
function Tabs({ className, orientation = "horizontal", ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn("group/tabs flex gap-2 data-horizontal:flex-col", className)}
      {...props}
    />
  );
}

// O `p-0.75` da lista e o desconto do raio do gatilho (`--spacing` × 0,75) em `TabsTrigger`
// andam juntos: raio interno = raio da lista (md) menos o padding. O padding
// também dá espaço ao anel de foco (3px) quando a lista rola.
//
// Variantes: `default` é o trilho segmentado (fundo `muted`, aba ativa em
// cartão); `line` é o fio sob a aba ativa; `pill` são abas soltas em pílula,
// a ativa em papel batido (`accent`) com fio interno.
const tabsListVariants = cva(
  "group/tabs-list relative isolate inline-flex w-fit items-center justify-center rounded-md p-0.75 text-muted-foreground group-data-horizontal/tabs:h-9 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
        pill: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function TabsList({
  className,
  indicatorClassName,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props &
  VariantProps<typeof tabsListVariants> & {
    /** Classes do indicador da aba ativa (as `Tabs` do kit expõem como `classNames.indicator`). */
    indicatorClassName?: string;
  }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      <TabsIndicator className={indicatorClassName} />
    </TabsPrimitive.List>
  );
}

/**
 * Marca da aba ativa, que desliza entre as abas. O Base UI mede a aba ativa e
 * expõe a posição em `--active-tab-*`; `default` é o fundo da aba, `line` é o
 * fio sob ela (ou ao lado, na vertical) e `pill` é a pílula sob ela.
 */
function TabsIndicator({ className }: { className?: string }) {
  return (
    <TabsPrimitive.Indicator
      data-slot="tabs-indicator"
      className={cn(
        "absolute -z-1 transition-[left,top,width,height] duration-(--duration-base) ease-enter motion-reduce:transition-none",
        "group-data-[variant=default]/tabs-list:top-(--active-tab-top) group-data-[variant=default]/tabs-list:left-(--active-tab-left) group-data-[variant=default]/tabs-list:h-(--active-tab-height) group-data-[variant=default]/tabs-list:w-(--active-tab-width)",
        "group-data-[variant=default]/tabs-list:rounded-[calc(var(--radius-md)-var(--spacing)*0.75)] group-data-[variant=default]/tabs-list:bg-background group-data-[variant=default]/tabs-list:shadow-sm dark:group-data-[variant=default]/tabs-list:border dark:group-data-[variant=default]/tabs-list:border-input dark:group-data-[variant=default]/tabs-list:bg-input/30",
        "group-data-[variant=pill]/tabs-list:top-(--active-tab-top) group-data-[variant=pill]/tabs-list:left-(--active-tab-left) group-data-[variant=pill]/tabs-list:h-(--active-tab-height) group-data-[variant=pill]/tabs-list:w-(--active-tab-width)",
        "group-data-[variant=pill]/tabs-list:rounded-full group-data-[variant=pill]/tabs-list:bg-accent group-data-[variant=pill]/tabs-list:ring-1 group-data-[variant=pill]/tabs-list:ring-muted-foreground group-data-[variant=pill]/tabs-list:ring-inset",
        "group-data-[variant=line]/tabs-list:bg-foreground",
        "group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:bottom-0 group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:left-(--active-tab-left) group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:h-0.5 group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:w-(--active-tab-width)",
        "group-data-vertical/tabs:group-data-[variant=line]/tabs-list:top-(--active-tab-top) group-data-vertical/tabs:group-data-[variant=line]/tabs-list:right-0 group-data-vertical/tabs:group-data-[variant=line]/tabs-list:h-(--active-tab-height) group-data-vertical/tabs:group-data-[variant=line]/tabs-list:w-0.5",
        className,
      )}
    />
  );
}

// O desconto de `--spacing` × 0,75 no raio acompanha o `p-0.75` de `tabsListVariants`. O foco é a
// borda em `ring` com o anel e o contorno sólido rente (`focus-outline-flush`,
// ver `foundations/focus.css`), que também aparece no modo de cores forçadas.
function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-[calc(var(--radius-md)-var(--spacing)*0.75)] border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-(--duration-fast) ease-enter motion-reduce:transition-none group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush group-data-[variant=pill]/tabs-list:rounded-full disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "data-active:text-foreground dark:data-active:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("motion-fade-in flex-1 text-sm focus-visible:focus-outline", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
