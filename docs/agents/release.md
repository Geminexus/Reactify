# Scripts, hooks, release e extração

Guia sob demanda do `AGENTS.md` da raiz: leia ao mexer nos scripts da raiz,
nos hooks de git, na publicação ou na reextração do histórico.

## Scripts da raiz

| Script                     | O que faz                                                                                                                                                              | Alvo                                                                  |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `check-forbidden.sh`       | Gate de termos proibidos no repo ou numa mensagem de commit                                                                                                            | `make gate:forbidden`, `make check-forbidden-msg` (hook `commit-msg`) |
| `check-staged-format.sh`   | Confere o prettier do conteúdo staged, sem reescrever                                                                                                                  | `make fmt-check-staged` (hook `pre-commit`)                           |
| `lint-files.sh`            | ESLint só nos arquivos dados, cada um com o config do pacote dele                                                                                                      | `make lint-files` (hook `pre-commit`), `make check:fast PATHS=…`      |
| `heavy-slot.sh`            | Fila da máquina para comando pesado (`HEAVY_SLOTS`, `HEAVY_WAIT`); lugar que não abre diz a causa                                                                      | `HRUN`/`HPNPM` do `Makefile` (alvos pesados)                          |
| `release-guard.mjs`        | Antes do `changeset publish`: pacote inexistente no npm reprova com orientação                                                                                         | `pnpm ci:publish` (no `release.yml`)                                  |
| `release-mode.mjs`         | Decide o modo do `release.yml` (`version`, `publish` ou `none`), sem instalar nada                                                                                     | primeiro passo do `release.yml`                                       |
| `release-tag.sh`           | Tag local como registro do commit publicado: cria antes do publish, apaga se não publicou, envia se publicou                                                           | `make release:publish`                                                |
| `release-publish.mjs`      | Publicação local no npm: recusa o que está fora do trilho antes de qualquer efeito; token só por ambiente                                                              | `make release:publish`                                                |
| `extract-from-monorepo.sh` | Reextrai o histórico do pacote do monorepo de origem                                                                                                                   | à mão (seção abaixo)                                                  |
| `check-changeset.mjs`      | Branch que muda `packages/reactify` sem `.changeset/*.md` novo reprova                                                                                                 | `make gate:changeset` (no `gate:full`)                                |
| `.gitleaks.toml`           | Configuração do gitleaks: regras padrão e exceção de falso positivo, cada uma com o motivo                                                                             | `make gate:secrets` (no `gate:full`, depois do `gate:forbidden`)      |
| `test-durations.mjs`       | Lista os arquivos de unitário mais lentos, do reporter JSON do Vitest                                                                                                  | `make test-durations`                                                 |
| `*.test.mjs`               | Testes de `check-forbidden.sh`, `check-changeset.mjs`, `release-guard.mjs`, `release-mode.mjs`, `release-publish.mjs`, `release-tag.sh` e do hook `pre-push`, sem rede | `make test:scripts`                                                   |

Fora da raiz, `apps/docs/scripts/typegen-lock.mjs` roda antes do typegen do
site (`dev` e typecheck) e apaga o lock órfão de um processo que caiu (detalhes
em [`site-de-docs.md`](site-de-docs.md)).

## Commits, changesets e release

- Commits em pt-BR, no formato `tipo(escopo) descrição`, até 72 caracteres,
  sem atribuição de coautoria. `git add` por caminho; nunca `--no-verify`.
- Todo PR que muda `packages/reactify` leva um changeset (Changesets); o
  `gate:changeset`, parte do `gate:full`, reprova a branch sem ele. Sem node no
  host, crie-o com `make release:changeset` (interativo, em container) ou,
  sem TTY (agente), escreva o arquivo à mão em `.changeset/<nome-em-kebab-case>.md`:

  ```markdown
  ---
  "@geminexus/reactify": patch
  ---

  Uma linha em pt-BR, que vai para o CHANGELOG.
  ```

  O bump é `patch` (correção sem mudança de API), `minor` (recurso novo ou
  mudança de API compatível) ou `major` (quebra). Enquanto a versão for 0.x,
  quebra vai como `minor`, com "quebra" na linha. Confira com
  `make release:status`.

- `make setup:hooks` liga os hooks: o `pre-commit` confere a formatação dos staged
  (sem reescrever: se algum precisar, aborta e pede `make fmt-file FILE=…` e um
  novo stage) e roda o lint só neles, cada um com o config do pacote dele
  (`scripts/lint-files.sh`): o arquivo pela metade de outro agente na mesma
  árvore não reprova o seu commit; o `commit-msg` passa a mensagem pelo gate de
  termos; o `pre-push` roda `make gate:full` (menos no push que só apaga refs ou leva só tags ou a `gh-pages`,
  do `make docs:publish`; e menos quando o último `gate:full` verde já passou
  na mesma árvore, pelo selo `.cache/gate-ok`, ou quando desde ele só mudou
  `*.md` de texto, caso em que roda o `make gate:light`; `scripts/gate-mode.sh`
  decide, e `GATE_SKIP="motivo"` é o pulo explícito do dono), que inclui a varredura de
  segredos no histórico (`make gate:secrets`, gitleaks em container com a
  imagem de versão fixa; `SECRETS_SOURCE=<caminho>` aponta outro repositório).
  Falso positivo vai para o `.gitleaks.toml`, com o motivo; achado real não se
  esconde: o dono decide o que fazer com o histórico.
- O hook de Stop do agente (`.claude/hooks/verify-on-stop.sh`) roda
  `make check:fast PATHS=…` só nos arquivos que a sessão principal editou e não
  commitou. Espera a fila no máximo 60 s e o ciclo 270 s (o hook tem 300 s);
  fila ocupada ou prazo estourado avisam sem bloquear o turno, e o próximo Stop
  tenta de novo.
- Não há CI de testes: o `ci.yml` e o `changeset-check.yml` só rodam com a
  variável `CI_ENABLED` em `true` (desligada; o dono não tem orçamento de
  Actions). O gate é o `make gate:full` local, no `pre-push`.
- **Release pelo GitHub Actions** (`release.yml`, ligado por `RELEASE_ENABLED`
  em `true`). A 0.1.0 saiu da máquina do dono; as seguintes seguem o fluxo
  do Changesets, a cargo da skill `release`:
  1. cada PR que muda o pacote leva seu changeset;
  2. em push na `main` com `.changeset/**` ou o `package.json` do pacote, o
     `scripts/release-mode.mjs` decide o modo, antes de instalar qualquer
     coisa: `version` (há changeset: o `changesets/action` abre ou atualiza o
     PR "Version Packages", só com a raiz instalada e sem build), `publish`
     (sem changeset e a versão fora do npm: instala só o pacote, builda e roda
     `pnpm ci:publish`, por OIDC Trusted Publisher, com provenance, tag e
     GitHub Release) ou `none`;
  3. mesclar o PR "Version Packages" (`gh pr merge --rebase`) cai no modo
     `publish`; depois de publicar, o job `site` monta o `apps/docs` e o
     empurra em `gh-pages` (o Pages segue em "Deploy from a branch");
  4. o site à mão: `workflow_dispatch` com `site_only` publica só o site da
     `main`, sem tocar no npm.
- **PR de sync do shadcn com mudança visual.** O `make primitives:check` marca
  como `visual` o primitivo cuja cópia do shadcn mudou numa classe. O PR que
  traz essa mudança leva capturas de antes e depois (`make docs:shots`) e só é
  mesclado com o sim explícito do dono, dado na hora, como o PR "Version
  Packages": a permissão geral de mesclar PRs não o cobre. Mudança só de
  estrutura ou comportamento segue o fluxo normal. O roteiro está na skill
  `shadcn-sync`.
- **Release local** (plano B, se o Actions falhar). Na `main` limpa e igual
  ao `origin/main`:
  1. `make release:changeset` em cada PR que muda o pacote;
  2. para lançar:
     `make release:version` (roda o `ci:version` em container, com o gerador
     de changelog padrão, que não pede token; mostra a versão nova, o trecho
     novo do CHANGELOG e a lista de arquivos, e commita `chore(release)
@geminexus/reactify@<versão>` com tudo o que o comando mudou; não faz
     push), depois `git push` (o `pre-push` roda o gate) e, por fim,
     `make release:publish`.
  - **Token.** O `make release:publish` pede o `NPM_TOKEN` no terminal, sem eco
    e sem histórico (`read -rs`): é o uso principal. Se a variável já estiver
    no ambiente, ele a usa; evite digitar `NPM_TOKEN=<token> make …`, que grava
    o token no `~/.bash_history`. O token vai ao container por `-e NPM_TOKEN`,
    sem valor na linha de comando, e a um `.npmrc` temporário (modo 600) apagado
    no fim; nunca ao argv nem ao log. Enquanto o container roda, `docker
inspect` mostra o token a quem está no grupo `docker`: use um token granular
    e revogue-o depois.
  - **Checagens, antes de qualquer efeito.** O host confere branch `main`,
    árvore limpa e `main` igual ao `origin/main` (depois de um `git fetch`) e
    se a tag já está no `origin`. O host cria a tag anotada no `HEAD` antes do
    container (`release-tag.sh prepare`). O container (sem `~/.ssh`) roda o
    `scripts/release-publish.mjs`, que recusa falta do `NPM_TOKEN`, token
    inválido, versão 0.0.0, arquivo não rastreado em `packages/reactify` (o
    build o poria no tarball) e tag local noutro commit (a mensagem traz o
    `git tag -d` e manda conferir o `npm view` antes de apagar), pede
    confirmação, roda `pnpm publish` (o `prepublishOnly` constrói o `dist`) e
    confere a versão no registry. De volta ao host, o `finish` envia a tag ao
    `origin` se publicou. O `pre-push` não roda o gate quando todas as refs do push são
    tags (ou só a `gh-pages`); qualquer mistura com uma branch roda o gate.
  - **A tag local é o registro do commit publicado** (o registry não guarda o
    commit: o pnpm grava `gitHead: null`). O `release:publish` a cria no `HEAD`,
    no host, antes do container (`scripts/release-tag.sh prepare`); se nada foi
    publicado (sinal ausente ou `none`), a apaga; se publicou, a envia ao
    `origin`; com qualquer outro sinal (`publishing`, `published` com saída
    diferente de 0, arquivo vazio ou desconhecido), a mantém e manda conferir o
    `npm view` antes de retomar. O script avisa o que aconteceu em
    `.cache/release-signal`.
  - **Retomada.** Se o publish deu certo e a tag não subiu (rede ou push
    falhou), rode `make release:publish` de novo: com a versão já no npm e a tag
    ausente no `origin`, ele só confirma e envia a tag local, no commit que ela
    já marca. Sem tag local (outra máquina, tag apagada), recusa: lista os
    commits que mexeram em `packages/reactify` desde o último `chore(release)`
    e imprime o comando da tag manual com `<commit publicado>` a preencher; o
    commit, quem diz é você. Com a tag já no `origin`, sai com "nada a fazer".
  - **2FA.** Se a conta pede 2FA, o script pede o código no terminal, sem eco,
    só quando o publish o exige (erro `EOTP` ou `ERR_PNPM_OTP`), e repete o
    publish sem reconstruir o `dist`; o código vale ~30 s. `NPM_OTP` no
    ambiente segue como alternativa, mas chega vencido quando há demora.
  - A provenance fica desligada no publish local
    (`pnpm_config_provenance=false`): ela exige OIDC, que só existe no CI. O
    `publishConfig` do pacote não a pede.
  - A provenance só existe no Actions (o `release.yml` a exige por
    `pnpm_config_provenance`).
- Termo proibido em texto público é barrado por `make gate:forbidden` (e, na
  mensagem de commit, pelo hook `commit-msg`).

### Volta do `gate:changeset` (feita)

Depois da 0.1.0, o `gate:changeset` voltou ao `GATE_STEPS` do `Makefile`, e as
frases "até a primeira publicação não há changeset" saíram do `AGENTS.md`, do
`CONTRIBUTING.md` e deste guia.

## Extração do monorepo de origem

O histórico do pacote vem do monorepo de origem, extraído por
`scripts/extract-from-monorepo.sh <ref> <destino> --source <caminho>`: clone
novo, `git filter-repo` (versão fixa) num container descartável, limpeza dos
termos proibidos e das linhas `Co-authored-by:` das mensagens. O trabalho fica
num diretório temporário, apagado na saída; com `--force`, o destino só é
trocado depois de o filtro dar certo. É reaplicável: depois de o monorepo de origem mudar, rode de novo e
reaplique os commits daqui com `git rebase --onto <base-nova> <base-velha>`.
A origem nunca é alterada pelo script.
