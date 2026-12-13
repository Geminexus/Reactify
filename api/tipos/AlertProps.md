# AlertProps

As props do Alert. As nativas de `div` (`id`, `data-*`, `aria-*`, eventos,
`ref`) chegam à raiz; o arrasto e a animação ficam com o kit.

```tsx
import type { AlertProps } from "@geminexus/reactify";
```

## Definição

```ts
interface AlertProps extends AlertNativeProps, KitCommonProps {
  /**
   * Tom do aviso: escolhe o ícone padrão, a cor e o anúncio (`danger` e
   * `warning` são anunciados na hora). Padrão: `info`.
   */
  tone?: AlertTone;
  /**
   * Cor no lugar da cor do tom: outro tom do kit (`primary`, `neutral`,
   * `progress`...) ou uma cor CSS livre. O ícone e o anúncio continuam os do
   * `tone`. Com cor livre, o contraste AA do texto fica com quem passa a cor.
   */
  color?: KitColor;
  /** Superfície. Padrão: `tonal`. */
  variant?: AlertVariant;
  /**
   * Ícone no lugar do ícone do tom (elemento de qualquer biblioteca), ou
   * `false` para tirar o ícone. Sem ícone, o título carrega o tom sozinho:
   * escreva-o de modo que o sentido não dependa da cor.
   */
  icon?: ReactNode | false;
  /** Frase curta do que aconteceu, em destaque. */
  title?: ReactNode;
  /** Nível do título (`h1`…`h6`). Sem ele, o título é um `div`. */
  headingLevel?: HeadingLevel;
  /** Detalhe e próximo passo. */
  children?: ReactNode;
  /**
   * Ações do aviso, abaixo do texto (botões do kit, links). Para a ação herdar
   * a cor do aviso em qualquer variante, use `color="currentColor"` no Button.
   */
  actions?: ReactNode | ((api: { close: () => void }) => ReactNode);
  /**
   * Respiro e vão do aviso. Sem a prop nem padrão (`KitDefaults`), segue a
   * densidade da subárvore (`data-density` num ancestral, `data-kit-density` do
   * `<html>`; `default` sem nenhum). Aceita valor por breakpoint
   * (`{ base: "compact", md: "default" }`), resolvido por CSS; com
   * `{ mobile: v }`, acima do celular volta à da subárvore.
   */
  density?: Responsive<KitDensity>;
  /** Raio dos cantos. Padrão: `xl`. */
  rounded?: KitRounded;
  /**
   * `start`: faixa de 4px na cor sólida do tom (a do traço do `Progress`) na
   * borda inicial. Sem ela, o aviso só tem o contorno da variante.
   */
  border?: "start";
  /** Classes extras na raiz do aviso (margem, largura). */
  className?: string;
  /**
   * Classes por parte (`alertParts`): `icon` (a casa do ícone), `title`,
   * `content` (o detalhe), `actions` e `close` (o X). O `close` já tem classes
   * responsivas de margem (`sm:-my-2 sm:-me-2`): para trocá-las, use o mesmo
   * prefixo (`sm:my-0`).
   */
  classNames?: ClassNames<AlertPart>;
  /**
   * Torna o aviso dispensável: aparece o X e arrastar para o lado (toque ou
   * mouse) além de 80px pede o fechamento; abaixo disso, volta ao lugar.
   * Espace os avisos com `gap` no contêiner: o vão recolhe junto; com
   * `space-y-*`, os vizinhos saltam esse espaço.
   */
  closable?: boolean;
  /** Aviso visível (controlado). Padrão: aberto, sem estado no app. */
  open?: boolean;
  /** Estado inicial do modo não controlado. Padrão: `true`. */
  defaultOpen?: boolean;
  /**
   * Chamado quando o X, o arrasto ou o `close` de `actions` pedem fechar
   * (`false`). Controlado, quem usa decide: se o `open` não mudar, o aviso
   * fica e o X segue valendo.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Chamado uma vez, ao fim da saída (depois de deslizar e de a altura
   * recolher): é onde o app tira o aviso da lista.
   */
  onExited?: () => void;
  /** Nome acessível do X. Padrão: o `dismissAlert` das mensagens do kit. */
  dismissLabel?: string;
  /**
   * Conteúdo das partes, com o padrão em `renderDefault`: `icon` (o que vai
   * na casa do ícone, que o kit mantém com a medida e o alinhamento), `title`
   * (o texto, dentro do elemento do título) e `close` (o X inteiro, com o
   * `close` do kit). O slot desenha a parte mesmo sem a prop (`icon` com
   * `false`, sem `title`); `null` a tira. Aceita padrão pelo `KitDefaults`
   * (chave `Alert`): um ícone próprio por tom em todo o app, por exemplo.
   * Atenção ao `title` no padrão: ele roda em todo aviso da subárvore, também
   * nos sem `title`; devolva `renderDefault()` (vazio sem título) quando não
   * houver o que acrescentar.
   *
   * @example
   * slots={{ icon: ({ tone }, renderDefault) => (tone === "danger" ? <ShieldAlertIcon /> : renderDefault()) }}
   */
  slots?: Slots<AlertSlotMap>;
}
```

Tipos do kit citados: [AlertNativeProps](https://geminexus.github.io/Reactify/api/tipos/AlertNativeProps.md), [AlertPart](https://geminexus.github.io/Reactify/api/tipos/AlertPart.md), [AlertSlotMap](https://geminexus.github.io/Reactify/api/tipos/AlertSlotMap.md), [AlertTone](https://geminexus.github.io/Reactify/api/tipos/AlertTone.md), [AlertVariant](https://geminexus.github.io/Reactify/api/tipos/AlertVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Citado pelos tipos

[ConfirmationSlotProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlotProps.md), [FormBuilderSlotProps](https://geminexus.github.io/Reactify/api/tipos/FormBuilderSlotProps.md), [PageAlert](https://geminexus.github.io/Reactify/api/tipos/PageAlert.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AlertProps.json](https://geminexus.github.io/Reactify/api/types/AlertProps.json).
