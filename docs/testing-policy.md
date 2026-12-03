# Política de testes

Fonte única do que se testa neste repositório e de como. Vale na escrita e na
revisão de código, para teste novo e para a área que a mudança toca.

## O que testar

Comportamento observável pela **interface pública**: função pura, hook,
componente pelo que o usuário vê e faz, subcaminho publicado. O código de
dentro pode mudar inteiro; o teste, não.

Prioridade, nesta ordem:

- lógica com ramificação (validação, formatação, estado, composição de
  `className` e `classNames`);
- a fronteira do pacote: o que o `exports` promete e o que o tarball leva;
- o caminho crítico de quem consome o kit (provider, formulário, tabela).

O valor esperado vem de fonte independente do código (literal conhecido,
exemplo trabalhado, o contrato), nunca recalculado pela mesma regra.

## Proibido

A revisão barra:

- teste que passaria se a função devolvesse um valor fixo;
- teste de marcação, rótulo, classe CSS ou texto estático ("a label é a
  label");
- teste que só reafirma o mock (mock de colaborador interno);
- snapshot de árvore de componente;
- teste duplicado em duas camadas para o mesmo comportamento.

## Pirâmide do repositório

| Camada | O que cobre | Alvo |
| --- | --- | --- |
| Unitário (a maioria) | função, hook, componente com lógica, por role e nome acessível | `make test:unit` |
| Stories como testes | render, `play` e a11y de cada story, nos temas claro e escuro | `make test:stories` |
| Fronteira do pacote | subcaminhos do `exports` importáveis, tarball sem fonte nem stories, consumidor de tipos | `make test:exports`, `make test:pack`, `make test:types-consumer` |
| Playground (e2e) | o pacote consumido só pelo `dist`, com estilo computado medido | `make playground:test` |

`make verify` roda tudo, sem seleção, antes do push.

A story não substitui o teste unitário de um componente com lógica. O e2e do
playground não cresce além de provar que o consumo pelo `dist` funciona e que o
estilo chega; comportamento de componente se prova nas camadas de baixo.

## Correção de bug

Toda correção carrega o teste que reproduz o bug, e ele foi visto falhar antes
da correção. Sem esse teste, a correção não está pronta.

## Referência

O guia `writing-good-tests.md` da skill `test-driven-development` do plugin
superpowers detalha como manter teste honesto (nomear a mudança que faria o
teste falhar, asserção sobre comportamento real, dublê só onde entende o efeito
colateral). É referência citada, não copiada: onde divergir, vale este arquivo.
