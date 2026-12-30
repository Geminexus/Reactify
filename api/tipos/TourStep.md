# TourStep

Um passo do passeio.

```tsx
import type { TourStep } from "@geminexus/reactify";
```

## Definição

```ts
interface TourStep {
  /** Chave estável do passo; sem ela, vale a posição. */
  id?: string;
  /**
   * O que o passo mostra: um seletor CSS (`"#novo-pedido"`), um `ref` ou uma
   * função que devolve o elemento. Sem alvo, o cartão fica no centro da tela
   * (a abertura e o fim do passeio). Alvo que não existe na tela é pulado, com
   * aviso em dev.
   */
  target?: TourTarget;
  /** O título do cartão; é o nome acessível do passo. */
  title: ReactNode;
  /** O texto do `title` quando ele é nó: é o que o leitor de tela anuncia. */
  textValue?: string;
  /** A frase que explica o que a pessoa vê. */
  description?: ReactNode;
  /** Conteúdo próprio entre o texto e os botões (uma imagem, um atalho). */
  content?: ReactNode;
  /** O lado do alvo em que o cartão fica; sem espaço, o kit troca de lado. Padrão: `bottom`. */
  placement?: TourPlacement;
  /**
   * Ações extras do passo, antes de Voltar e Próximo ("Ver um exemplo", "Abrir
   * a ajuda"), no formato das ações do kit.
   */
  actions?: ReadonlyArray<IdlessAction>;
  /**
   * Deixa clicar e digitar no alvo com o passeio aberto ("clique aqui para
   * criar o primeiro pedido"). Vence o `interactive` do `Tour`.
   */
  interactive?: boolean;
}
```

Tipos do kit citados: [IdlessAction](https://geminexus.github.io/Reactify/api/tipos/IdlessAction.md), [TourPlacement](https://geminexus.github.io/Reactify/api/tipos/TourPlacement.md), [TourTarget](https://geminexus.github.io/Reactify/api/tipos/TourTarget.md).

## Usado em

- [Tour](https://geminexus.github.io/Reactify/api/Tour.md): `steps`

## Citado pelos tipos

[TourCardVars](https://geminexus.github.io/Reactify/api/tipos/TourCardVars.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TourStep.json](https://geminexus.github.io/Reactify/api/types/TourStep.json).
