# Movimento

Movimento para mostrar o que mudou, curto e com teto, e troca direta quando o sistema pede movimento reduzido.

O movimento mostra o que mudou; não enfeita. Nenhuma transição passa de `--duration-slow`; só a animação contínua (a borda de carregamento) usa `--duration-loop`.

| Token | Valor |
| --- | --- |
| `--duration-press` | `90ms` |
| `--duration-fast` | `150ms` |
| `--duration-base` | `220ms` |
| `--duration-slow` | `320ms` |
| `--duration-loop` | `1600ms` |
| `--ease-enter` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--ease-exit` | `cubic-bezier(0.32, 0, 0.67, 0)` |
| `--ease-shake` | `cubic-bezier(0.37, 0, 0.63, 1)` |
| `--ease-loop` | `linear` |

- **Entrar** usa `--ease-enter` e `--duration-base`; **sair** usa `--ease-exit` e `--duration-fast`: sair é sempre mais curto.
- **`press`** para a resposta ao toque; **`fast`** para a saída e a mudança pequena (cor, ✓, switch); **`base`** para a entrada de menus, painéis e sobreposições; **`slow`** para a mudança maior de layout e o tremor do campo com erro.
- **Sem transição de rota.**

## Movimento reduzido

Com `prefers-reduced-motion`, todas as durações viram 0ms: tudo vira troca direta, e nenhum estado espera o fim de uma animação. O campo com erro não treme, o botão não afunda no toque, e o progresso sem valor fica parado. Ligue o movimento reduzido no sistema e veja a tabela acima zerar.

## O que se move

As peças aplicam classes de `foundations/motion.css`; o app só as usa numa peça própria.

| Peça                                      | Classe                  | Movimento                                      |
| ----------------------------------------- | ----------------------- | ---------------------------------------------- |
| Menu, select, autocomplete, popover, dica | `motion-pop`            | fade, escala de 0,96 e 4px vindos do gatilho   |
| Fundo de diálogo, sheet e paleta          | `motion-overlay`        | fade                                           |
| Diálogo e paleta de comandos              | `motion-dialog`         | fade com escala de 0,97, do centro             |
| Sheet                                     | `motion-sheet-*`        | desliza inteiro da borda de onde vem           |
| Seção recolhível                          | `motion-height`         | anima a altura                                 |
| Painel de aba                             | `motion-fade-in`        | fade com 4px de subida                         |
| Radio                                     | `motion-indicator`      | o ponto cresce de 50% com fade                 |
| Campo com erro no envio                   | `motion-shake`          | treme 4px na horizontal, uma vez por tentativa |
| Botão e campo carregando (`border`)       | `motion-loading-border` | um traço percorre a borda, em ritmo constante  |
| Toque                                     | `motion-press`          | afunda 3% enquanto pressionado                 |
| Botão ao ativar (`feedback`)              | `motion-activate-pop`   | o conteúdo cresce a 1,25 e volta, como mola    |

Para um item de lista que entra e sai, use `listItemPresence()` com o `motion` (ver [Utilitários](https://geminexus.github.io/Reactify/recursos/utilitarios.md)).
