# CodeTheme

Tema do realce: um para o modo claro e outro para o escuro. O shiki colore
por token de gramática, e só o tema sabe essas cores; por isso o tema é uma
prop configurável, não um token do kit. O AA das cores de um tema próprio
sobre a superfície do bloco é de quem o escolhe.

Os loaders precisam ter identidade estável (constante de módulo): cada
loader novo carrega o tema de novo e recolore o bloco.

O tema precisa ter `name`, e um `name` só dele: o shiki registra o tema por
esse nome, num registro único para o app. Dois temas diferentes com o mesmo
`name` colidem (vale o último carregado), e um tema sem `name` não carrega
(o bloco fica sem cor).

```tsx
import type { CodeTheme } from "@geminexus/reactify";
```

## Definição

```ts
interface CodeTheme {
  light: CodeThemeLoader;
  dark: CodeThemeLoader;
}
```

Tipos do kit citados: [CodeThemeLoader](https://geminexus.github.io/Reactify/api/tipos/CodeThemeLoader.md).

## Usado em

- [CodeBlock](https://geminexus.github.io/Reactify/api/CodeBlock.md): `theme`

## Citado pelos tipos

[MarkdownSlotProps](https://geminexus.github.io/Reactify/api/tipos/MarkdownSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CodeTheme.json](https://geminexus.github.io/Reactify/api/types/CodeTheme.json).
