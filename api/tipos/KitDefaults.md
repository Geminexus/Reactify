# KitDefaults

Padrões de props para uma subárvore: uma seção de botões tonais, um
formulário todo compacto. Aninha: cada `KitDefaults` vale por cima do de
fora, prop a prop (`global` com `global`, `Button` com `Button`); o que ele
não diz continua vindo de fora. As props de valor e os `slots` do nível
interno substituem os de fora; os `slotProps` somam subpeça a subpeça, pelas
regras do `mergeSlotProps`; `className` e `classNames` somam às de fora
(`Card: { classNames: { title: "…" } }` aqui e no `KitProvider` dão as
duas classes ao título), e a instância soma por último.
Padrões de props do kit: `global` para o vocabulário comum e uma chave por
componente. Chave de componente desconhecida, ou prop que a chave do
componente não lista em `KitComponentDefaults`, não compila.

Precedência das props de valor (vocabulário e configuráveis), da que vence
para a que perde: a prop escrita no uso; o `KitDefaults` mais interno; os
externos; os `defaults` do `KitProvider`; o padrão do próprio componente.
Em cada nível, a chave do componente vence a `global`. Valor `undefined`
(na prop ou aqui) conta como não passado.

`className` e cada parte de `classNames` não substituem: somam pelo `cn`
do kit, dos `defaults` do `KitProvider` para dentro e por último a
instância. No conflito (`p-2` e `p-6`), vence o nível mais interno. Na peça
que declara estado nas classes (`ClassNames<P, S>`), cada parte aceita aqui
também uma função do estado, como na instância; a soma avalia cada nível
com o estado. Valor por breakpoint numa prop vai como veio (`Stack: {
gap: { base: "sm", md: "lg" } }`), e a peça o resolve; na `global`, a prop que a
peça só aceita em parte recebe o objeto só se todo valor dele couber. Os
`slots` substituem parte a parte, como as props de valor: vence o nível mais
específico que define a parte (`undefined` conta como não passado; `null`
é "sem conteúdo" e vence). Os `slotProps` somam subpeça a subpeça, pelas
regras do `mergeSlotProps` (a instância por último). A `global` não leva classes, slots nem `slotProps`.

```tsx
import type { KitDefaults } from "@geminexus/reactify";
```

## Definição

```ts
function KitDefaults({ value, children }: KitDefaultsProps) {
  const parent = useContext(KitDefaultsContext);
  const levels = useMemo(() => [...parent, value], [parent, value]);
  return <KitDefaultsContext.Provider value={levels}>{children}</KitDefaultsContext.Provider>;
}
```

Tipos do kit citados: [KitDefaultsProps](https://geminexus.github.io/Reactify/api/tipos/KitDefaultsProps.md).

## Usado em

- [Card](https://geminexus.github.io/Reactify/api/Card.md): `defaults`
- [KitDefaults](https://geminexus.github.io/Reactify/api/KitDefaults.md): `value`
- [KitProvider](https://geminexus.github.io/Reactify/api/KitProvider.md): `defaults`

## Citado pelos tipos

[CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [KitConfig](https://geminexus.github.io/Reactify/api/tipos/KitConfig.md), [KitDefaultsProps](https://geminexus.github.io/Reactify/api/tipos/KitDefaultsProps.md), [KitProviderProps](https://geminexus.github.io/Reactify/api/tipos/KitProviderProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitDefaults.json](https://geminexus.github.io/Reactify/api/types/KitDefaults.json).
