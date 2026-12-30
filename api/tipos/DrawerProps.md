# DrawerProps

As props da Drawer. As nativas e o `ref` são os de `HTMLElement`: a raiz é o
`aside` na permanente e no rail e, na temporária, o painel (`div`) do sheet,
que recebe as props nativas e o `ref`.

```tsx
import type { DrawerProps } from "@geminexus/reactify";
```

## Definição

```ts
interface DrawerProps
  extends Omit<HTMLAttributes<HTMLElement>, "children">, KitCommonProps, ContainerScopeProps {
  /** Ref da raiz: o `aside` (permanente e rail) ou o painel da temporária. */
  ref?: Ref<HTMLElement>;
  /** Lado da tela. Padrão: `start`. Dentro do `AppShell`, as duas seguem o shell no celular. */
  location?: DrawerLocation;
  /**
   * Padrão: `permanent`. Aceita um valor por breakpoint
   * (`{ base: "rail", xl: "permanent" }`): vale o do maior breakpoint ativo,
   * da tela ou do contêiner em volta (um painel do `SplitLayout`, um cartão).
   * `{ mobile: "temporary" }` vale no celular e, acima, o padrão (o do
   * `KitDefaults` ou `permanent`). Resolvido por JS, porque troca o painel
   * fixo pela sobreposição: no servidor vale o da `base`, e a troca acontece
   * na hidratação. Dentro do `AppShell`, no celular, a `start` e a `end`
   * viram `temporary`.
   */
  mode?: Responsive<DrawerMode>;
  /**
   * O fundo da temporária. `screen` (padrão) escurece e desfoca a tela toda,
   * e só o painel recebe toque e foco. `content` cobre só o conteúdo: a
   * drawer `start` permanente ou rail do `AppShell` fica nítida por cima e
   * continua clicável (o clique nela fecha esta, como um clique fora); o foco
   * continua preso no painel. `none` não desenha fundo nem prende o foco: o
   * conteúdo segue visível e usável, e o clique fora ainda fecha. Vale também
   * pela chave `Drawer` do `KitDefaults`.
   *
   * @example
   * <Drawer location="end" mode="temporary" backdrop="content" open={open} onOpenChange={setOpen} />
   */
  backdrop?: DrawerBackdrop;
  /**
   * Mostra o X da `temporária`. Aceita valor por breakpoint (`closable={{
   * mobile: false }}` tira o X só no celular), resolvido por CSS: o X fica
   * montado e some; sem `header`, a linha do topo some junto, sem faixa vazia.
   * Esc, clique fora e gesto não mudam. Vale também pela chave `Drawer` do
   * `KitDefaults`. Padrão: `true`.
   */
  closable?: Responsive<boolean>;
  /**
   * No rail, se o hover expande o painel. Padrão: `true`. Com `false`, só o
   * foco e o botão expandem (o teclado continua chegando nos itens).
   */
  expandOnHover?: boolean;
  /**
   * Na temporária, arrastar na tela abre a drawer: da esquerda para a direita
   * a `start`, da direita para a esquerda a `end`. Só toque, com trava de
   * direção (o vertical segue rolando), fora de campo de texto e de área que
   * rola na horizontal; o painel segue o dedo e fica aberto ao soltar depois
   * de ~40% da largura ou num arrasto rápido (com movimento reduzido, só
   * decide ao soltar). O toque que nasce a menos de `edgeOffset` px da borda
   * (padrão `24`) fica com o "voltar" do sistema. Padrão: ligado na
   * temporária do `AppShell` no celular; fora disso, `true` liga. Fechar
   * arrastando vale sempre: na temporária aberta (pelo gesto ou pelo botão),
   * arrastar o painel para o lado de onde veio a fecha, pela mesma regra.
   *
   * @example
   * <Drawer mode="temporary" swipeToOpen={{ edgeOffset: 32 }} />
   */
  swipeToOpen?: boolean | { edgeOffset?: number };
  /**
   * Na temporária, se está aberta; no rail, se a expansão está fixa (empurra
   * o conteúdo). Na permanente, ignorado. Sem ela, estado interno.
   *
   * Dentro do `AppShell` o estado mora no shell, e um `open` controlado é
   * empurrado para ele quando muda: o da temporária vai para `open` (`start`)
   * ou `endOpen` (`end`), em qualquer largura; o do rail `start`, no desktop,
   * vai para `railPinned`. No celular, onde toda drawer do shell vira
   * temporária, só a de modo `temporary` empurra: o `open` do rail ou da
   * permanente não abre a temporária do celular.
   */
  open?: boolean;
  /**
   * Estado inicial do `open` sem controle. Padrão: `false`. Dentro do
   * `AppShell`, só o rail `start` o lê, no desktop: fixa a expansão na
   * primeira vez. A temporária do shell começa fechada.
   */
  defaultOpen?: boolean;
  /**
   * Avisa toda mudança de `open`: a feita pela drawer (botão, Esc, link) e,
   * dentro do `AppShell`, a que vem do shell (o botão da `AppBar`, o
   * `setEndOpen(true)` do app, a volta ao desktop que fecha a temporária).
   * Um `open` controlado que muda não é avisado de volta.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Topo (a logo). Vai num `div`, nunca num `<header>`. Função: recebe
   * `{ collapsed }` para trocar o conteúdo no rail recolhido (a linha centraliza
   * e perde o `px`).
   */
  header?: ReactNode | ((state: DrawerRenderState) => ReactNode);
  /** Rodapé (o usuário). Função: como no `header`. */
  footer?: ReactNode | ((state: DrawerRenderState) => ReactNode);
  /**
   * A navegação por config; no lugar dela, o `children`. A `start` dentro do
   * `AppShell` sem `children` usa a `nav` dele quando não passa a própria.
   */
  nav?: NavConfig;
  /**
   * `id` do item da página aberta. Sem ele, o do `AppShell` (quando a `nav`
   * vem dele) ou o item cujo `href` casa o `currentPath` do `KitProvider`.
   */
  activeId?: string;
  /**
   * Como o grupo da `nav` abre os filhos. Padrão: `accordion`. Sem a prop,
   * valem o da chave `Drawer` e, depois, o da chave `NavList` dos padrões.
   */
  submenu?: "flyout" | "accordion";
  /**
   * Troca o `icon` pelo `activeIcon` no item ativo da `nav` (ver
   * `NavItemIcons`). `false` mantém o ícone normal. Sem a prop, valem o da
   * chave `Drawer` e, depois, o da chave `NavList` dos padrões (padrão: `true`).
   *
   * @example
   * <Drawer nav={nav} activeIcon={false} />
   */
  activeIcon?: boolean;
  /**
   * Raio dos itens da `nav` (o fundo do ativo e do hover). Sem a prop, valem o
   * da chave `Drawer` e, depois, o da chave `NavList` dos padrões (padrão: `sm`).
   *
   * @example
   * <Drawer nav={nav} itemRounded="full" />
   */
  itemRounded?: KitRounded;
  /**
   * Props do elemento interativo de cada item da `nav` (o link, o botão do
   * grupo ou da ação): pré-carregar a rota no hover, marcar para teste. Vai
   * à `NavList` (ver `NavItemPropsFn`). Sem ele, vale o `navItemProps` do
   * `AppShell` (quando a `nav` vem dele).
   *
   * @example
   * itemProps={(item) => ({ onPointerEnter: () => preload(item.id) })}
   */
  itemProps?: NavListProps["itemProps"];
  /**
   * Nome da navegação e título da temporária (este, só para leitor de tela).
   * Padrão: a mensagem `mainNavigation` do kit, que só serve à navegação do
   * app: a drawer `end` (detalhes, filtros) deve passar o próprio
   * (`"Detalhes do pedido"`).
   *
   * Permanente e rail são `aside` (região `complementary`), com este nome
   * (ou o padrão) também no `aside`; um `aria-label` próprio o substitui. Com
   * duas na mesma tela, dê a cada uma um nome distinto, para as regiões não
   * terem o mesmo nome.
   */
  label?: string;
  /** Classes extras da raiz (o `aside`, ou o painel da temporária). */
  className?: string;
  /**
   * Classes por parte (`drawerParts`); somam às do kit. As partes da lista
   * (`nav`, `sectionLabel`, `item`, `submenu`) aceitam também função do
   * estado (`NavListClassState`), como na `NavList`:
   * `{ item: ({ active }) => (active ? "text-primary" : undefined) }`.
   */
  classNames?: DrawerClassNames;
  /** Conteúdo livre no lugar da `nav` (detalhes, filtros). */
  children?: ReactNode;
  /**
   * Fundo atrás do painel inteiro (header, conteúdo e footer), na permanente
   * e na temporária: fica parado enquanto o conteúdo rola e não recebe toque.
   * Para a capa borrada de um item, um degradê da marca. A camada é a parte
   * `background` (`classNames.background`); o conteúdo dela ocupa a camada
   * inteira (posicione dentro dela, como um `absolute` no topo). O rail não
   * desenha fundo.
   *
   * @example
   * <Drawer location="end" background={<div className="h-full bg-linear-to-b from-primary/30 to-transparent" />}>…</Drawer>
   */
  background?: ReactNode;
}
```

Tipos do kit citados: [ContainerScopeProps](https://geminexus.github.io/Reactify/api/tipos/ContainerScopeProps.md), [DrawerBackdrop](https://geminexus.github.io/Reactify/api/tipos/DrawerBackdrop.md), [DrawerClassNames](https://geminexus.github.io/Reactify/api/tipos/DrawerClassNames.md), [DrawerLocation](https://geminexus.github.io/Reactify/api/tipos/DrawerLocation.md), [DrawerMode](https://geminexus.github.io/Reactify/api/tipos/DrawerMode.md), [DrawerRenderState](https://geminexus.github.io/Reactify/api/tipos/DrawerRenderState.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [NavConfig](https://geminexus.github.io/Reactify/api/tipos/NavConfig.md), [NavListProps](https://geminexus.github.io/Reactify/api/tipos/NavListProps.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Citado pelos tipos

[AppBarMobileMenuProps](https://geminexus.github.io/Reactify/api/tipos/AppBarMobileMenuProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DrawerProps.json](https://geminexus.github.io/Reactify/api/types/DrawerProps.json).
