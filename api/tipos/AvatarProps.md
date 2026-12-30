# AvatarProps

```tsx
import type { AvatarProps } from "@geminexus/reactify";
```

## Definição

```ts
interface AvatarProps
  extends Omit<ComponentProps<"span">, "children" | "color">, KitCommonProps {
  /** Nome da pessoa ou da marca: nome acessível e fonte das iniciais. */
  name?: string;
  /** URL da foto. Sem ela (ou enquanto carrega, ou se falhar), aparece a reserva. */
  src?: string;
  /** As versões da foto por densidade ou largura, como no `<img>`. */
  srcSet?: string;
  /** A largura de exibição de cada versão do `srcSet`, como no `<img>`. */
  sizes?: string;
  /**
   * Texto alternativo. Padrão: `name`. `""` deixa o avatar decorativo (fora
   * do leitor de tela), para quando o nome já está escrito ao lado.
   */
  alt?: string;
  /**
   * Lado do quadrado (ou do círculo): `xs` 24px, `sm` 32, `md` 40, `lg` 64,
   * `xl` 96, `2xl` 128, `3xl` 160 e `4xl` 192. Aceita valor por breakpoint
   * (`{ base: "xl", md: "2xl" }`). Um número é o lado em px, para o caso
   * livre (`56`), seguindo a escala do kit como os nomeados; sem breakpoint.
   * Dentro de um `AvatarGroup`, o do grupo vale quando o avatar não diz o seu.
   *
   * @default "md"
   */
  size?: Responsive<AvatarSize> | number;
  /**
   * Destino ao tocar no avatar (o perfil da pessoa): o avatar vira o link,
   * pelo `linkRenderer` do `KitProvider`, com o nome dele (`alt`/`name`)
   * como nome do link e o anel de foco no raio do avatar.
   */
  href?: string | undefined;
  /**
   * Anel em volta, afastado por um fio da cor da superfície. `true`: a cor da
   * marca (`--brand`); um tom do kit usa o sólido dele, e uma cor livre, ela
   * mesma.
   */
  ring?: boolean | KitColor;
  /**
   * Tom do fundo das iniciais: um tom do kit ou uma cor livre, na superfície
   * do `variant`. No `tonal` com cor livre, o texto sai na própria cor sobre
   * ela clareada: o AA desse par fica com o app (o `flat` escolhe preto ou
   * branco pelo contraste).
   *
   * @default "neutral"
   */
  color?: KitColor;
  /**
   * Superfície da reserva: `tonal` (o par apagado do `color`), `flat` (a
   * cor cheia, para a amostra de uma cor da marca) ou `solo` (o fundo neutro
   * `muted`, com o `color` só nas iniciais).
   *
   * @default "tonal"
   */
  variant?: AvatarVariant;
  /**
   * Raio. `md` ou `xl` para o logo de uma marca.
   *
   * @default "full"
   */
  rounded?: KitRounded;
  /**
   * O que aparece sem imagem, enquanto ela carrega e se ela falhar. Padrão:
   * as iniciais de `name`; sem nome, o ícone `user` do `KitProvider`. Em
   * função, recebe `{ name, initials }` e o `renderDefault` (para somar algo
   * às iniciais). O nome acessível continua o `alt`.
   */
  fallback?: Slot<AvatarFallbackVars>;
  /**
   * Marca no canto do fim (presença, contagem), num anel da superfície. O
   * estado vai em texto, não só na cor (um `sr-only` com "Online").
   * A posição segue a prop `rounded` (na borda do círculo com `full`, no canto
   * com os outros): com o raio mudado só por `className`, passe também `rounded`.
   */
  badge?: ReactNode;
  /**
   * Classes por parte (`avatarParts`): `image` (a foto), `fallback` (a
   * reserva) e `badge` (a casa da marca). Cada parte aceita texto ou função
   * do estado (`AvatarClassState`). A raiz segue no `className`.
   */
  classNames?: ClassNames<AvatarPart, AvatarClassState>;
  /** Props das subpeças (`AvatarSlotProps`): o `<img>` em `image`. */
  slotProps?: SlotProps<AvatarSlotProps>;
}
```

Tipos do kit citados: [AvatarClassState](https://geminexus.github.io/Reactify/api/tipos/AvatarClassState.md), [AvatarFallbackVars](https://geminexus.github.io/Reactify/api/tipos/AvatarFallbackVars.md), [AvatarPart](https://geminexus.github.io/Reactify/api/tipos/AvatarPart.md), [AvatarSize](https://geminexus.github.io/Reactify/api/tipos/AvatarSize.md), [AvatarSlotProps](https://geminexus.github.io/Reactify/api/tipos/AvatarSlotProps.md), [AvatarVariant](https://geminexus.github.io/Reactify/api/tipos/AvatarVariant.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [KitColor](https://geminexus.github.io/Reactify/api/tipos/KitColor.md), [KitCommonProps](https://geminexus.github.io/Reactify/api/tipos/KitCommonProps.md), [KitRounded](https://geminexus.github.io/Reactify/api/tipos/KitRounded.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [Slot](https://geminexus.github.io/Reactify/api/tipos/Slot.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Citado pelos tipos

[PersonSlotProps](https://geminexus.github.io/Reactify/api/tipos/PersonSlotProps.md), [UserMenuSlotProps](https://geminexus.github.io/Reactify/api/tipos/UserMenuSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AvatarProps.json](https://geminexus.github.io/Reactify/api/types/AvatarProps.json).
