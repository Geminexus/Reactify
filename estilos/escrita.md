# Escrita

Texto de interface em português simples, com verbo no botão, erro que diz o que fazer e nenhum beco sem saída.

Vale para rótulo, mensagem de erro, estado vazio, aviso e confirmação, em qualquer produto que use o kit. O vocabulário de cada produto (os nomes das coisas dele) fica no produto. O texto que o kit escreve sozinho ("Salvo", "Tentar de novo") vem das `messages` do `KitProvider` e pode ser trocado ([Idioma e formatação](https://geminexus.github.io/Reactify/recursos/idioma-e-formatacao.md)).

## Regras

- **Português simples, com acentuação.** Frase curta, voz ativa, sem abreviação inventada.
- **Sem jargão.** Termo de infraestrutura (protocolo, fila, código de status) fica fora da tela: use as palavras de quem usa o produto.
- **Diga o que está acontecendo.** Carregando, esperando resposta ou com erro: a tela nunca fica muda.
- **Erro com causa e próxima ação.** "Algo deu errado" não basta: diga o que falhou e o que fazer agora.
- **Nenhum beco sem saída.** O estado vazio explica o que aparece ali e oferece o próximo passo.
- **Um verbo por ação.** O botão que cria diz "Criar" em todas as telas; o que guarda diz "Salvar".
- **Verbo no botão.** O rótulo diz o que acontece ("Enviar pedido"), nunca "OK" nem "Confirmar".
- **O rótulo não muda enquanto carrega.** "Salvar" continua "Salvar": o indicador diz que está em andamento, e o resultado se anuncia depois.
- **Motivo no desabilitado.** O botão bloqueado diz por quê ("Escolha a transportadora antes de fechar.").
- **Dados plausíveis.** Exemplo usa conteúdo real do domínio, nunca "Item 1" nem métrica inventada.

## Em vez de

| Em vez de                  | Escreva                                                  |
| -------------------------- | -------------------------------------------------------- |
| Falha na requisição (500)  | Não deu para salvar as alterações. Tente de novo.        |
| Nenhum registro encontrado | Nenhum pedido ainda. Crie o primeiro pedido.             |
| Erro: campo obrigatório    | Informe o e-mail para continuar.                         |
| Tem certeza? \[OK]         | Excluir a fatura? Ela some para todos. \[Excluir fatura] |
| Carregando...              | Carregando pedidos                                       |
