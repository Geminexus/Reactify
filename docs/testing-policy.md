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

| Camada               | O que cobre                                                                                                        | Alvo                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Unitário (a maioria) | função, hook, componente com lógica, por role e nome acessível                                                     | `make test:unit`                                                  |
| Stories como testes  | render, `play` e a11y de cada story, no tema claro (o escuro fica no `contrast.test.ts` dos tokens)                | `make test:stories`                                               |
| Fronteira do pacote  | subcaminhos do `exports` importáveis, tarball sem fonte nem stories, consumidor de tipos                           | `make test:exports`, `make test:pack`, `make test:types-consumer` |
| Playground (e2e)     | o pacote consumido só pelo `dist`, com estilo computado medido                                                     | `make test:playground`                                            |
| Site (e2e)           | as 5 jornadas críticas (navegação, componente, busca, tema, idioma) sobre o build pré-renderizado na base do Pages | `make test:docs`                                                  |

`make gate:full` roda tudo, sem seleção, antes do push.

Fora do gate, sob pedido: `make storybook:browser BROWSER=firefox` (ou
`webkit`) roda as mesmas stories em outro motor. O gate fica só no Chromium
para não triplicar a rodada; a passada nos outros motores cabe antes de uma
versão e ao mexer em arrasto, foco, rolagem ou medida de elemento. Story que
não roda num motor por limite do ambiente de teste é pulada por story, com o
motivo escrito ao lado, nunca com timeout maior.

A story não substitui o teste unitário de um componente com lógica. O e2e do
playground não cresce além de provar que o consumo pelo `dist` funciona e que o
estilo chega; comportamento de componente se prova nas camadas de baixo. O e2e
do site não cresce além das jornadas críticas (V22).

## Esteira

Poucos testes, úteis e rápidos: a esteira não pode atrasar o desenvolvimento.

- **Unitário só onde há lógica com ramificação** (estado, teclado, filtro,
  ordem, tradução de prop para classe) ou bug corrigido. Peça só visual fica
  na story.
- **Stories:** só os estados que importam (variantes, carregando,
  desabilitado, vazio, erro, celular), sem uma story por combinação de prop.
  Bug de layout se prova por story com `play` medindo
  `getBoundingClientRect`: o unitário roda em jsdom, sem layout.
- **e2e só jornada crítica**, um arquivo por jornada, sem espera fixa. O do
  playground não cresce.
- **Ciclo local só no afetado:** `make test:changed` e
  `make storybook:tools ARGS="test run --changed"`. Nada de suíte inteira nem e2e
  no `pre-commit`.
- **Suíte cheia no `pre-push`:** `make gate:full`. Não há CI (os workflows
  ficam atrás de `CI_ENABLED`): o gate local é o que vale, inclusive o
  `gate:changeset`.
- **Orçamento:** o `make gate:full` fica em até 1,2× a linha de base medida no
  início do programa da vitrine (2m47s, medida com a máquina carregada; com
  carga normal e as stories só no claro, a referência prática é 2m12s), e o
  `make test:changed` não fica mais lento. Estourou: uma tarefa de corte entra
  antes do merge. `make test-durations` lista os 15 arquivos de unitário mais
  lentos.
- Máquina com carga: teste instável roda de novo uma vez; nunca aumente
  timeout nem retries.

## Correção de bug

Toda correção carrega o teste que reproduz o bug, e ele foi visto falhar antes
da correção. Sem esse teste, a correção não está pronta.
