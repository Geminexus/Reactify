---
name: diagnosticar
description: Disciplina para bug difícil e regressão de performance — construir um loop de feedback vermelho, minimizar, hipóteses ranqueadas, instrumentar, corrigir com teste de regressão. Use ao investigar bug, algo quebrado, erro, exceção, comportamento errado, teste intermitente ou lentidão.
---

# Diagnosticar

Para bug difícil. Pule fase só com justificativa explícita.

Antes de tudo: **nada de segredo no que você mostrar**. Saída capturada pode
levar token ou caminho local — cite só as linhas que carregam sinal, e escreva
`<REDACTED>` no resto.

## Fase 1 — construir o loop de feedback

**Esta fase é o skill.** O resto é mecânico. Com um sinal pass/fail **tight**
(que fica **vermelho neste bug**), você acha a causa: bisseção, hipótese e
instrumentação apenas consomem esse sinal. Sem ele, olhar código não salva.

Gaste esforço desproporcional aqui. Seja agressivo, criativo, e não desista.

Formas de construir, mais ou menos nesta ordem:

1. **Teste unitário que falha** na costura que alcança o bug (`make test:unit`):
   lógica, estado, composição de classe.
2. **`play` de story que falha** (`make storybook:tools ARGS="test run <arquivo>"`), no
   Chromium: tudo que depende de layout, foco, teclado ou medida de caixa
   (algo cortado, coberto, fora da moldura).
3. **Playwright headless contra a bancada viva** (`make storybook:up`, porta 16106),
   afirmando sobre DOM, `getBoundingClientRect` e console de uma story.
4. **O playground** (`make test:playground`) quando o bug só aparece em quem
   consome o `dist`: `exports`, tipos, CSS que o Tailwind do consumidor gera.
5. **Loop de propriedade** — saída às vezes errada (máscara, formatação, regra
   de validação): rode 1000 entradas e procure o modo de falha.
6. **Bisseção** — se apareceu entre dois estados conhecidos, automatize
   "posiciona em X, checa, repete" e use `git bisect run`.
7. **Loop diferencial** — mesma entrada em duas versões/configs (tema claro e
   escuro, dois breakpoints de viewport), diff da saída.

**Aperte o loop.** Trate-o como produto: mais rápido (pule init que não importa),
sinal mais afiado (afirme o sintoma específico, não "não estourou"), mais
determinístico (fixe tempo, semeie RNG, isole rede). Loop instável de 30s mal
supera nenhum loop; um determinístico de 2s é superpoder.

**Bug não determinístico:** o objetivo não é repro limpo, é **taxa de reprodução
maior**. Repita o gatilho 100×, paralelize, injete sleep, estreite a janela.
Falha em 50% se depura; em 1%, não.

**Critério de conclusão:** existe **um comando** — caminho de script, invocação
de teste, `curl` — que você **já rodou pelo menos uma vez** (mostre a invocação
e a saída), e que é:

- [ ] **vermelho-capaz**: percorre o caminho real do bug e afirma o **sintoma
      exato que o usuário relatou** — não "roda sem erro";
- [ ] **determinístico**: mesmo veredito toda execução;
- [ ] **rápido**: segundos;
- [ ] **executável sem humano**.

Se você se pegar lendo código para montar teoria antes desse comando existir,
**pare**: pular direto para a hipótese é exatamente a falha que este skill evita.

Não conseguiu construir o loop? Diga isso explicitamente, liste o que tentou e
peça ao dono o ambiente que reproduz ou um artefato capturado. **Não siga para
hipótese sem loop.**

## Fase 2 — reproduzir e minimizar

Rode o loop e veja ficar vermelho. Confirme que a falha é a que o **usuário**
descreveu, não uma parecida na vizinhança — bug errado, correção errada.

Depois **encolha** até o menor cenário que ainda fica vermelho: corte entrada,
chamador, config e passo **um de cada vez**, rodando o loop após cada corte.
Pronto quando todo elemento restante for portante — tirar qualquer um deixa
verde. O repro mínimo encolhe o espaço de hipótese da Fase 3 e vira o teste de
regressão da Fase 5.

## Fase 3 — hipóteses

Gere **3 a 5 hipóteses ranqueadas antes de testar qualquer uma** — gerar uma só
ancora na primeira ideia plausível. Cada uma precisa ser falseável:

> "Se X é a causa, então mudar Y faz o bug sumir / mudar Z o piora."

Sem previsão declarada, é palpite: descarte ou afie. **Mostre a lista ao dono
antes de testar** — ele costuma rerranquear na hora ("acabamos de mexer no #3").
Checkpoint barato. Não bloqueie: se ele estiver ausente, siga pela sua ordem.

## Fase 4 — instrumentar

Cada sonda mapeia para uma previsão da Fase 3, e **muda uma variável por vez**.
Prefira inspeção em REPL/debugger a log; depois log dirigido às fronteiras que
distinguem as hipóteses. Nunca "loga tudo e grep".

**Marque todo log de depuração** com prefixo único — `[DEBUG-a4f2]` — para a
limpeza no fim ser um `grep` só. Log sem marca sobrevive; log marcado morre.

**Regressão de performance:** log costuma enganar. Estabeleça baseline medido
(harness de tempo, profiler, plano de query) e bisecione. Meça primeiro, corrija
depois.

## Fase 5 — corrigir com teste de regressão

Escreva o teste **antes da correção**, na costura certa — aquela onde o teste
exercita o padrão real do bug como ele ocorre no call site (skill `tdd`). Se a
única costura disponível for rasa demais para reproduzir a cadeia que disparou o
bug, **isso é o achado**: registre que a arquitetura impede travar o bug.

Havendo costura certa: transforme o repro mínimo em teste que falha → veja
falhar → aplique a correção → veja passar → rode o loop da Fase 1 contra o
cenário **original**, não minimizado.

## Fase 6 — limpeza

- [ ] O repro original não reproduz mais (rode o loop da Fase 1)
- [ ] O teste de regressão passa (ou a ausência de costura está registrada)
- [ ] Nenhum `[DEBUG-...]` sobrou (`grep` o prefixo)
- [ ] Protótipos descartáveis apagados
- [ ] **A hipótese que se confirmou está no commit ou no PR** — é o que ensina
      quem for depurar a próxima
