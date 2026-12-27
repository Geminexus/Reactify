---
"@geminexus/reactify": minor
---

`SaveBar`: depois de um salvar que deu certo, confirma "Alterações salvas" por `Timing.success` antes de sair; `persistent` a mantém à vista sem alteração pendente; com `dirty`, o navegador pergunta antes de fechar ou recarregar a aba (`warnOnUnload={false}` desliga). Helper novo `useUnsavedChanges(dirty)`: o mesmo aviso do navegador e `confirmLeave()`, a confirmação do kit para ligar ao bloqueador do roteador.
