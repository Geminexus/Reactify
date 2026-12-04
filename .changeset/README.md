# Changesets

Toda mudança em `packages/reactify` que chega ao consumidor precisa de um
changeset: um `.md` curto que diz o tipo do bump (patch, minor ou major) e o
que mudou, em pt-BR.

- Crie com `make release:changeset` e commite o `.md` gerado.
- Veja o que está pendente com `make release:status`.
- O CI (`changeset-check`) reprova o PR que mexe no pacote sem changeset novo.
- No merge na `main`, o release abre o PR "Version Packages"; mergeá-lo publica.

`apps/docs` e `apps/playground` não são publicados e ficam fora (`ignore`).
