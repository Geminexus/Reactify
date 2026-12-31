# Reactify — atalhos do repositório.
#
# Você só precisa de `docker` e `make`. Todo comando do PROJETO roda dentro de
# container: node, pnpm e Chromium nunca são exigidos da máquina. Git e `gh`
# são a exceção natural e rodam direto no host.
#
# Primeiro uso:  make setup:init
# Ajuda:         make help (alvos no formato escopo:ação, agrupados por escopo)
#
# Os alvos usam `:` escapado (`code\:lint:`); na linha de comando é só
# `make code:lint`. O autocompletar do bash quebra no `:`; use `make help`.
SHELL := /bin/bash

PNPM_VERSION := 11.24.0
PLAYWRIGHT_VERSION := 1.62.1
PKG := @geminexus/reactify
STORYBOOK := @geminexus/reactify-storybook
STORYBOOK_PORT := 16106
PLAYGROUND := @geminexus/reactify-playground
PLAYGROUND_PORT := 16107
DOCS := @geminexus/reactify-docs
DOCS_PORT := 16108

UID := $(shell id -u)
GID := $(shell id -g)
TOOLS_IMAGE := reactify-tools:$(UID)-$(GID)

# Container descartável com o repo montado. O usuário vive na imagem.
# GIT_CONFIG_* evita "dubious ownership" nos alvos que chamam git.
# Teto de memória de cada container (`TOOLS_MEMORY=12g make …` para mais):
# um comando que estoura morre sozinho, sem levar a memória do host junto.
TOOLS_MEMORY ?= 8g
RUN := docker run --rm --memory=$(TOOLS_MEMORY) --memory-swap=$(TOOLS_MEMORY) -v $(CURDIR):/repo -w /repo \
	-e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/repo
PNPM := $(RUN) $(TOOLS_IMAGE) pnpm
# Comando pesado (testes, build, tipos, capturas) entra na fila da máquina:
# no máximo HEAVY_SLOTS (padrão 2) ao mesmo tempo, os outros esperam
# (`scripts/heavy-slot.sh`). Vários agentes na mesma árvore não somam
# containers de ~6 GB até derrubar o host.
HEAVY := bash scripts/heavy-slot.sh
HRUN := $(HEAVY) $(RUN)
HPNPM := $(HEAVY) $(PNPM)
# Estado do Storybook (registro de instâncias) em `.cache/`, fora do git.
SB_STATE := -e XDG_STATE_HOME=/repo/.cache/storybook-state

# Base de comparação: sem padrão global, cada alvo escolhe o dele. O
# `test:changed` e o `check:fast` usam HEAD (o que não foi commitado, o ciclo
# de cada edição); `REF=origin/main` cobre a branch inteira, e
# `REF=HEAD~3`, outro recorte. O `gate:plays` e o `fmt:changed` seguem em
# origin/main.

.DEFAULT_GOAL := help

.PHONY: help tools-image tools-image-rebuild fmt-file fmt-check-staged lint-files check-forbidden-msg test-durations \
        setup\:init setup\:hooks deps\:install \
        code\:verify code\:lint code\:format code\:typecheck code\:build code\:lint-workflows \
        test\:unit test\:changed test\:stories test\:exports test\:pack test\:types-consumer \
        test\:playground test\:docs test\:scripts \
        gate\:full gate\:forbidden gate\:changeset \
        storybook\:up storybook\:build storybook\:tools storybook\:browser storybook\:skills playground\:up \
        docs\:up docs\:build docs\:publish docs\:publish-build docs\:shots browser\:up browser\:cli browser\:down \
        release\:changeset release\:status release\:version release\:publish \
        primitives\:sync primitives\:check \
        repo\:status repo\:sync repo\:shell repo\:clean

# Lista `escopo:ação  descrição`, com um título por escopo, na ordem do arquivo.
# Só entra alvo com `##`; os internos (sem `##`) ficam de fora de propósito.
help: ## Lista os alvos disponíveis, agrupados por escopo
	@awk '/^[a-z]+\\:[a-z0-9-]+:.*## / { \
	  match($$0, /^[a-z]+\\:[a-z0-9-]+/); t = substr($$0, 1, RLENGTH); sub(/\\/, "", t); \
	  split(t, p, ":"); if (p[1] != s) { s = p[1]; printf "\n\033[1m%s\033[0m\n", s } \
	  d = $$0; sub(/^.*## /, "", d); printf "  \033[36m%-22s\033[0m %s\n", t, d }' $(MAKEFILE_LIST)

# ── internos (sem `##`: fora do help) ───────────────────────────────────────

# Constrói a imagem de ferramentas só quando falta (a tag carrega uid/gid, então
# trocar de usuário constrói a dele sozinho). `make tools-image-rebuild` força.
tools-image:
	@docker image inspect $(TOOLS_IMAGE) >/dev/null 2>&1 || { \
	  echo "==> construindo $(TOOLS_IMAGE) (primeira vez)"; \
	  docker build -q -f docker/tools.Dockerfile \
	    --build-arg UID=$(UID) --build-arg GID=$(GID) \
	    --build-arg PNPM_VERSION=$(PNPM_VERSION) -t $(TOOLS_IMAGE) . >/dev/null; }

# Força a reconstrução da imagem de ferramentas (node + pnpm + Chromium).
tools-image-rebuild:
	docker build -f docker/tools.Dockerfile \
	  --build-arg UID=$(UID) --build-arg GID=$(GID) --build-arg PNPM_VERSION=$(PNPM_VERSION) \
	  -t $(TOOLS_IMAGE) .

.cache .pnpm-store:
	mkdir -p $@

# Formata um arquivo (FILE=packages/reactify/src/...). O hook do agente chama.
fmt-file: tools-image
	@test -n "$(FILE)" || { echo "uso: make fmt-file FILE=<caminho>"; exit 1; }
	$(RUN) $(TOOLS_IMAGE) pnpm exec prettier --write "$(FILE)"

# Formatação do conteúdo staged, lista separada por NUL na entrada padrão (hook pre-commit).
fmt-check-staged: tools-image
	$(RUN) -i $(TOOLS_IMAGE) bash scripts/check-staged-format.sh

# ESLint só nos arquivos da lista separada por NUL na entrada padrão, cada um
# com o config do pacote dele (hook pre-commit).
lint-files: tools-image
	$(RUN) -i $(TOOLS_IMAGE) bash scripts/lint-files.sh

# Termo proibido na mensagem lida da entrada padrão (hook commit-msg).
check-forbidden-msg: tools-image
	$(RUN) -i $(TOOLS_IMAGE) bash scripts/check-forbidden.sh -

# Os 15 arquivos de teste unitário mais lentos (`<ms>\t<arquivo>`), pelo
# reporter JSON do Vitest. Serve para achar o teste fora da curva.
test-durations: tools-image .cache
	$(PNPM) --filter $(PKG) exec vitest run --project unit --reporter=json --outputFile=/repo/.cache/vitest-unit.json
	$(RUN) $(TOOLS_IMAGE) node scripts/test-durations.mjs .cache/vitest-unit.json

# ── setup ───────────────────────────────────────────────────────────────────
setup\:init: setup\:hooks deps\:install ## Primeiro uso: liga os hooks de git e instala as deps (constrói a imagem se faltar)
	@echo "pronto; agora: make storybook:up"

setup\:hooks: ## Aponta o git para os hooks versionados em .githooks
	git config core.hooksPath .githooks

# ── deps ────────────────────────────────────────────────────────────────────
deps\:install: tools-image .cache .pnpm-store ## Instala as dependências do workspace (lockfile único)
	$(PNPM) install

# ── code ────────────────────────────────────────────────────────────────────
# Pacote e apps (bancada, playground e site): formato e lint valem para todos.
APPS_FILTER := --filter $(PKG) --filter $(STORYBOOK) --filter $(PLAYGROUND) --filter $(DOCS)
TYPECHECK_FILTER := --filter $(PKG) --filter $(STORYBOOK) --filter $(DOCS)

code\:verify: tools-image ## Verificação rápida (formato + lint + tipos) do pacote e dos apps
	$(HPNPM) $(APPS_FILTER) run format:check
	$(HPNPM) $(APPS_FILTER) run lint
	$(HPNPM) $(TYPECHECK_FILTER) run typecheck

code\:lint: tools-image ## ESLint do pacote e dos apps
	$(HPNPM) $(APPS_FILTER) run lint

# O ciclo de cada edição, num container só: formata o que mudou e roda em
# paralelo lint, tipos, `docs:check` e os testes do que não foi commitado
# (REF=HEAD; REF=origin/main cobre a branch inteira). `PATHS="a b/"` restringe
# formato, lint, erros de tipo e testes aos seus caminhos: o modo de quem
# divide a árvore com outro agente. `--init`: o `bash` não é o PID 1 do
# container, então o TERM de um `timeout` (o hook de Stop usa um) derruba o
# container, que não segue formatando a árvore depois.
check\:fast: tools-image ## Ciclo rápido: formata o que mudou, lint, tipos, conteúdo do site e testes do afetado (PATHS="…" restringe)
	$(HRUN) --init -e REF -e PATHS="$(PATHS)" $(TOOLS_IMAGE) bash scripts/check-fast.sh

fmt\:changed: tools-image ## Formata só os arquivos que mudaram desde REF (origin/main)
	$(RUN) -e REF=$(or $(REF),origin/main) $(TOOLS_IMAGE) bash scripts/check-fast.sh fmt

code\:format: tools-image ## Prettier --write no pacote e nos apps
	$(PNPM) $(APPS_FILTER) run format

code\:typecheck: tools-image ## tsc --noEmit do pacote, da bancada e do site
	$(HPNPM) $(TYPECHECK_FILTER) run typecheck

code\:build: tools-image ## Builda o pacote em packages/reactify/dist (JS ESM, .d.ts e CSS)
	$(HPNPM) --filter $(PKG) run build

# actionlint oficial em container, sobre .github/workflows (sem workflows ele
# falha, de propósito). A tag é a mesma do `ci.yml`: mude as duas juntas.
ACTIONLINT_VERSION := 1.7.12
code\:lint-workflows: ## actionlint nos workflows do GitHub
	docker run --rm -v $(CURDIR):/repo -w /repo rhysd/actionlint:$(ACTIONLINT_VERSION) -color

# ── test ────────────────────────────────────────────────────────────────────
test\:unit: tools-image ## Testes unitários (vitest: projeto unit do pacote e os do site)
	$(HPNPM) --filter $(PKG) run test
	$(HPNPM) --filter $(DOCS) run test

# Padrão HEAD: só o que não foi commitado. Com a branch inteira (origin/main)
# o vitest carregava o grafo de quase todo o pacote, ~3,7 GB por rodada.
test\:changed: tools-image ## Unit, só o que o diff não commitado afeta (REF=origin/main cobre a branch)
	$(HPNPM) --filter $(PKG) run test:changed $(or $(REF),HEAD)
	$(HPNPM) --filter $(DOCS) exec vitest run --changed $(or $(REF),HEAD)

# Cada story vira teste (render, `play` e a11y) no Chromium da imagem de
# ferramentas, só no tema claro (o escuro fica no `contrast.test.ts` dos
# tokens). O `timeout` (10 min) faz o gate falhar em vez de pendurar.
# Estourou? Quase sempre é o cache de deps do Vite velho depois de dependência
# nova: apague `apps/storybook/node_modules/.vite/vitest` e rode de novo.
# Teto próprio (`STORIES_MEMORY`, padrão 10g): medido em 2026-12-06, o passo
# chega a ~7,5 GB com qualquer número de workers (4, 6 ou 11) e com teto de
# 12g, então os 8g do `TOOLS_MEMORY` deixavam meio GB de folga. A última
# `--memory` da linha do `docker run` vale.
STORIES_MEMORY ?= 10g
test\:stories: tools-image ## Stories como testes (play + a11y) no tema claro
	$(HRUN) --memory=$(STORIES_MEMORY) --memory-swap=$(STORIES_MEMORY) $(SB_STATE) $(TOOLS_IMAGE) timeout 600 pnpm --filter $(STORYBOOK) run test:stories

# Testes de fronteira: leem `dist` e o tarball (`pnpm pack --dry-run`), por
# isso cada um builda antes. Ficam fora do `test:unit`, que não depende do build.
test\:exports: code\:build ## Importa cada subcaminho público do dist pelo nome do pacote
	$(HPNPM) --filter $(PKG) run test:exports

test\:pack: code\:build ## Confere a lista de arquivos do pacote publicado
	$(HPNPM) --filter $(PKG) run test:pack

# Consumidor mínimo (scripts/consumer-types) compila contra o dist com
# moduleResolution nodenext e bundler, sem skipLibCheck.
test\:types-consumer: code\:build ## Compila um consumidor dos tipos publicados (nodenext e bundler)
	$(HPNPM) --filter $(PKG) run test:types-consumer

# Playground: app consumidor que resolve o pacote só pelo `exports` (o `dist`).
# O `vite preview` do teste sobe na 16107 dentro do container, sem publicar.
test\:playground: code\:build ## Build da lib, tsc e vite build do playground, e e2e (Playwright)
	$(HPNPM) --filter $(PLAYGROUND) run typecheck
	$(HPNPM) --filter $(PLAYGROUND) run build
	$(HRUN) $(TOOLS_IMAGE) timeout 300 pnpm --filter $(PLAYGROUND) run test:e2e

# Site: as jornadas críticas (navegação, componente, busca, tema e idioma), em
# paralelo, sobre o build do e2e (`apps/docs/build-e2e`: base `/Reactify/` do
# Pages e o idioma de teste `en`), fora do `build` publicável. O `vite preview`
# sobe na 16108 dentro do container, sem publicar: não briga com o `docs:up`.
# `--init`: o `bash` não é o PID 1 do container, então o TERM que o
# `gate:full` manda ao ser interrompido derruba o container de fato.
test\:docs: tools-image ## Build do site para o e2e e as jornadas críticas (Playwright)
	$(HRUN) --init $(TOOLS_IMAGE) bash -c 'pnpm --filter $(DOCS) run build:e2e && \
	  timeout 300 pnpm --filter $(DOCS) run test:e2e'

# Os testes dos scripts da raiz (release-guard, publicação, gate de termos), sem
# rede nem git de verdade: `npm view` e o estado do repo são simulados.
test\:scripts: tools-image ## Testa os scripts de scripts/ (node --test)
	$(RUN) $(TOOLS_IMAGE) node --test scripts/*.test.mjs

# ── primitives ──────────────────────────────────────────────────────────────

# A cópia do shadcn que os primitivos reexportam (`src/vendor/shadcn/`), pela
# CLI que o pacote declara, num rascunho fora do repo: precisa de rede e não
# mexe no lock. Fora da fila de pesados (só lê o registry e formata).
primitives\:sync: tools-image ## Gera a cópia do shadcn em src/vendor/shadcn (NAMES="card input"; sem NAMES, os converted)
	$(RUN) $(TOOLS_IMAGE) node scripts/primitives.mjs sync $(NAMES)

primitives\:check: tools-image ## Mostra o que o shadcn mudou desde a cópia (NAME=x: diff do legado)
	$(RUN) $(TOOLS_IMAGE) node scripts/primitives.mjs check $(if $(NAME),--name $(NAME))

# ── gate ────────────────────────────────────────────────────────────────────
# Sem CI ligada, este é o gate: o `pre-push` o roda. O `ci.yml` (atrás de
# `CI_ENABLED`) o espelha; ao mudar este alvo, mude o workflow (e o inverso).
#
# O site entra pelo `test:docs`: o build dele pré-renderiza toda rota que o
# `docs:build` gera, na base do Pages (e mais o idioma de teste), então um
# segundo build não provaria nada novo. Ele não depende de nenhum outro passo
# (lê o fonte do kit, não o `dist`): roda em paralelo aos outros, com o log em
# `.cache/gate-docs.log`, e o gate espera os dois. A única pasta que ele grava
# e outro passo lê é a da API (`apps/docs/generated/api`, lida pelo typecheck
# do site); o `build-api.mjs` a troca inteira por `rename`, sem meio-termo.
# Só o resumo das jornadas aparece; a falha do site (o fim do log) só aparece
# no fim do gate, depois dos outros passos. Ctrl-C ou `kill` no gate derruba
# também o `test:docs` (sessão própria, morta pelo `trap`).
# O `code:build` vem primeiro: o typecheck do pacote (no `code:verify`) lê o
# `dist` pelo nome do pacote (`src/exports.test.ts`), e num clone ou worktree
# novo, sem `dist`, o gate reprovava com TS2307 antes de chegar ao build.
GATE_STEPS := code\:build code\:verify test\:unit code\:lint-workflows test\:scripts gate\:forbidden gate\:secrets gate\:plays \
	gate\:changeset docs\:refs test\:stories test\:exports test\:pack test\:types-consumer \
	test\:playground

#
# Cada etapa roda até o fim mesmo que uma anterior falhe, e o resumo lista
# todas as que falharam: uma rodada mostra tudo o que há para corrigir. Só o
# `code:build` interrompe, porque sem `dist` as etapas seguintes não dizem nada.
#
# Selo: com a árvore de trabalho limpa no começo e no fim, e o mesmo commit, o
# gate verde grava a árvore do commit em `.cache/gate-ok`. O `pre-push` o lê
# (`scripts/gate-mode.sh`) para não rodar o gate de novo na mesma árvore, nem
# o completo quando só `*.md` de texto mudou depois dele.
gate\:full: tools-image .cache ## Gate completo, sem seleção: o que o pre-push cobra (sem CI)
	@tree0=$$(git rev-parse HEAD^{tree}); dirty0=$$(git status --porcelain); rm -f .cache/gate-ok; \
	setsid $(MAKE) --no-print-directory test:docs > .cache/gate-docs.log 2>&1 & docs=$$!; \
	trap 'kill -TERM -- -$$docs 2>/dev/null' EXIT; trap 'exit 130' INT TERM; \
	failed=""; for step in $(GATE_STEPS); do \
	  $(MAKE) --no-print-directory $$step || failed="$$failed $$step"; \
	  if [ "$$step" = "code:build" ] && [ -n "$$failed" ]; then break; fi; \
	done; \
	wait $$docs; site=$$?; trap - EXIT INT TERM; \
	echo "==> test:docs (em paralelo; log completo em .cache/gate-docs.log)"; \
	if [ $$site -eq 0 ]; then grep -E "^ +(✓|✘|-)|passed|failed|flaky" .cache/gate-docs.log; \
	else tail -n 80 .cache/gate-docs.log; failed="$$failed test:docs"; fi; \
	if [ -n "$$failed" ]; then echo "gate:full: falhou em:$$failed"; exit 1; fi; \
	if [ -z "$$dirty0" ] && [ -z "$$(git status --porcelain)" ] && [ "$$tree0" = "$$(git rev-parse HEAD^{tree})" ]; then \
	  echo "$$tree0" > .cache/gate-ok; echo "gate:full: selo gravado (.cache/gate-ok)"; \
	else echo "gate:full: árvore suja ou mudou durante o gate; sem selo"; fi; \
	echo "gate:full: ok"

# O gate do push que, desde o último `gate:full` verde, só mudou `*.md` de
# texto (`scripts/gate-mode.sh` decide): termos, segredos, changeset e as
# referências dos guias. Nada de código, build ou teste mudou.
gate\:light: ## Gate do push que só mudou *.md desde o último gate:full verde
	@$(MAKE) --no-print-directory gate:forbidden gate:secrets gate:changeset docs:refs && echo "gate:light: ok"

# Falha se algum arquivo versionável tiver termo proibido (lista em base64).
gate\:forbidden: tools-image ## Falha se achar termo proibido no texto público
	$(RUN) $(TOOLS_IMAGE) bash scripts/check-forbidden.sh

# Varredura de segredos no histórico inteiro (gitleaks, imagem de versão fixa,
# repositório montado só para leitura). `--redact` esconde o valor achado.
# `SECRETS_SOURCE=<caminho>` aponta outro repositório (usado para provar que a
# varredura reprova). Exceção de falso positivo: `.gitleaks.toml`, com o motivo.
GITLEAKS_IMAGE := zricethezav/gitleaks:v8.30.1
SECRETS_SOURCE ?= .
gate\:secrets: ## Falha se o histórico do git tiver segredo (gitleaks)
	docker run --rm -v $(abspath $(SECRETS_SOURCE)):/repo:ro -w /repo \
	  -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/repo \
	  $(GITLEAKS_IMAGE) git --redact --no-banner --verbose /repo

# Story com `play` removida só passa se o commit que a remove citar o teste que
# cobre o mesmo comportamento (REF padrão: origin/main).
docs\:refs: tools-image ## Confere os guias: alvo do make, caminho e lista gerada (ARGS=--write regenera)
	$(RUN) $(TOOLS_IMAGE) node scripts/check-docs.mjs $(ARGS)

gate\:plays: tools-image ## Falha se um commit tirar story com play sem citar o teste que cobre
	$(RUN) $(TOOLS_IMAGE) node scripts/check-removed-plays.mjs $(or $(REF),origin/main)

# Branch que muda packages/reactify sem `.changeset/*.md` novo reprova. Sem CI,
# é o gate local que cobra o changeset.
gate\:changeset: tools-image ## Falha se a branch muda o pacote sem changeset
	$(RUN) $(TOOLS_IMAGE) node scripts/check-changeset.mjs

# ── storybook ───────────────────────────────────────────────────────────────
storybook\:up: tools-image ## Sobe a bancada (Storybook) em http://localhost:16106
	$(RUN) $(SB_STATE) -p $(STORYBOOK_PORT):$(STORYBOOK_PORT) \
	  $(TOOLS_IMAGE) pnpm --filter $(STORYBOOK) run storybook

storybook\:build: tools-image ## Gera a bancada estática (apps/storybook/storybook-static)
	$(HRUN) $(SB_STATE) $(TOOLS_IMAGE) pnpm --filter $(STORYBOOK) run storybook:build

# `storybook:tools` acha a bancada pelo registro de instâncias em
# `.cache/storybook-state` e fala com ela pela rede do host.
#
# `test …` roda sem a bancada (`--no-attach`), no próprio container, que leva
# o Chromium junto ao terminar. Ligado à bancada, o teste rodava no Vitest que
# ela mantém vivo, e cada rodada deixava abas do Chromium lá dentro (10
# processos e ~4 GB depois de um dia de agentes).
SB_TEST := $(filter test,$(firstword $(ARGS)))
storybook\:tools: tools-image ## Ferramentas de agente do Storybook (ARGS="docs list"; "test run …" roda sem a bancada)
	$(if $(SB_TEST),$(HRUN),$(RUN)) --network host $(SB_STATE) $(TOOLS_IMAGE) \
	  pnpm --filter $(STORYBOOK) exec storybook tools $(if $(SB_TEST),--no-attach) $(ARGS)

# As stories em outro motor, sob pedido: fora do gate, que segue só no Chromium.
# A imagem de ferramentas (a do Playwright) já traz o Firefox e o WebKit.
# `ARGS` são arquivos ou pastas de story, relativos a `apps/storybook`
# (`stories/data`); sem `ARGS`, todas. O `timeout` (15 min) evita pendurar.
# Um arquivo por vez (`--no-file-parallelism`): no Firefox, arquivos em
# paralelo disputam o foco da janela, e o Tab de uma story não tira o foco da
# peça (a `Drawer` em rail ficava aberta). Em série a rodada inteira leva de 4
# a 6 min e ~3 GB no Firefox, ~6,5 GB no WebKit (medido em 2026-12-30).
BROWSER ?= firefox
storybook\:browser: tools-image ## Stories como testes em outro motor (BROWSER=firefox|webkit; ARGS="stories/data")
	$(HRUN) --memory=$(STORIES_MEMORY) --memory-swap=$(STORIES_MEMORY) $(SB_STATE) -e STORIES_BROWSER=$(BROWSER) $(TOOLS_IMAGE) \
	  timeout 900 pnpm --filter $(STORYBOOK) exec vitest run --project browsers-$(BROWSER) --no-file-parallelism $(ARGS)

storybook\:skills: tools-image ## Imprime o texto de uma skill do Storybook (ARGS="component-docs")
	$(PNPM) --filter $(STORYBOOK) exec storybook skills $(ARGS)

# ── playground ──────────────────────────────────────────────────────────────
playground\:up: tools-image ## Sobe o playground (dev server) em http://localhost:16107
	$(RUN) -p $(PLAYGROUND_PORT):$(PLAYGROUND_PORT) $(TOOLS_IMAGE) \
	  pnpm --filter $(PLAYGROUND) run dev

# ── docs ────────────────────────────────────────────────────────────────────
# O site de docs (apps/docs): React Router com pré-renderização estática.
# `DOCS_BASE=/Reactify/ make docs:build` gera o site para um subcaminho (Pages):
# `apps/docs/build/client` sai pronto para publicar nesse caminho.
docs\:up: tools-image ## Sobe o site de docs (dev server) em http://localhost:16108
	$(RUN) -p $(DOCS_PORT):$(DOCS_PORT) $(TOOLS_IMAGE) \
	  pnpm --filter $(DOCS) run dev

# A pasta de build é uma só: dois `docs:build` ao mesmo tempo esperam um pelo
# outro na trava de `.cache/`. A trava fica na árvore, não no /tmp: é a pasta
# desta árvore que se protege, e no /tmp o `fs.protected_regular` nega abrir a
# trava que outro usuário criou.
# `DOCS_SITE_URL=https://…` (opcional) põe a origem publicada nos links do
# `llms.txt` e dos `.md` (absolutos, como o llmstxt.org pede); sem ela, relativos.
docs\:build: tools-image .cache ## Gera o site estático, um HTML por rota (apps/docs/build/client)
	flock .cache/docs-build.lock $(HRUN) -e DOCS_BASE -e DOCS_SITE_URL $(TOOLS_IMAGE) pnpm --filter $(DOCS) run build

# Publicação do site no GitHub Pages pela branch `gh-pages` (sem CI): o git roda
# no host (o container não tem ~/.ssh) e o build, no container, em pasta própria
# (`build-pages`), sob a trava do `docs:build`, com a base e a origem que o
# `release.yml` usa. `DRY_RUN=1` ensaia sem recusas, commit nem push.
docs\:publish: ## Publica o site na branch gh-pages do GitHub Pages (DRY_RUN=1 ensaia)
	@DRY_RUN="$(DRY_RUN)" scripts/publish-docs.sh

docs\:publish-build: tools-image .cache
	flock .cache/docs-build.lock $(HRUN) -e DOCS_BASE=/Reactify/ -e DOCS_SITE_URL=https://geminexus.github.io -e DOCS_BUILD_DIR=build-pages $(TOOLS_IMAGE) pnpm --filter $(DOCS) run build

# O guia do agente (qual peça usar para quê, com o import e o exemplo mínimo)
# sai das páginas de componente: o build grava o `guia-do-agente.md`, e o
# script o põe no `AGENTS.md` do pacote, entre os marcadores. O `test:docs`
# reprova o `AGENTS.md` fora de sincronia. Pasta própria (`build-agent-guide`):
# não pisa no `docs:build` nem no `test:docs` que rodem ao mesmo tempo.
# `FROM=build` pula o build e copia o guia do último `make docs:build`
# (`apps/docs/build`): segundos em vez de ~30 s, quando o build é mais novo que
# as páginas (o `check:fast` diz quando).
docs\:agent-guide: tools-image ## Regrava o guia do agente do AGENTS.md do pacote a partir das páginas do site (FROM=build reusa o último build)
ifeq ($(FROM),build)
	$(RUN) $(TOOLS_IMAGE) pnpm --filter $(DOCS) exec node scripts/sync-agent-guide.mjs --write build/client/guia-do-agente.md
else
	$(HRUN) $(TOOLS_IMAGE) bash -c 'DOCS_BUILD_DIR=build-agent-guide pnpm --filter $(DOCS) run build && \
	  pnpm --filter $(DOCS) exec node scripts/sync-agent-guide.mjs --write build-agent-guide/client/guia-do-agente.md'
endif

# Checagem rápida do conteúdo do site (segundos): imports do MDX, exemplos,
# cercas de região. O que o build reprovaria, sem esperar o build.
docs\:check: tools-image ## Confere MDX, exemplos e regiões do site sem o build
	$(RUN) $(TOOLS_IMAGE) node apps/docs/scripts/check-content.mjs

# Captura canônica das páginas do site (o `docs:up` de pé): cada página em cada
# largura e tema, em `.cache/shots/` (com os exemplos em iframe carregados e a
# página longa também cortada em telas), e no fim a página vazia, a rolagem
# lateral, a rolagem dupla, o corte, a rolagem sem sinal, a miniatura que
# estoura o quadro e o erro de console. Antes, espera o site responder estável
# (WAIT segundos, padrão 90). PAGES é obrigatório; WIDTHS, THEMES, BASE, FULL,
# JOBS (capturas em paralelo, padrão 4) e KIT_SIZE (small, default, large ou
# x-large: grava o tamanho da interface antes da página abrir e acrescenta o
# degrau ao nome do arquivo; sem ele, o tamanho padrão) têm padrão.
#
# `STATIC=1` captura sobre o build estático, sem o dev: gera o site em
# `apps/docs/build-shots` (pasta própria, sob trava: não pisa no `docs:build`)
# e o serve numa porta livre do container. É a verificação de fim de task
# (~1 min a mais), imune ao dev compilando sob carga.
SHOTS_ENV = -e PAGES="$(PAGES)" -e WIDTHS="$(WIDTHS)" -e THEMES="$(THEMES)" -e BASE="$(BASE)" \
	-e FULL="$(FULL)" -e JOBS="$(JOBS)" -e WAIT="$(WAIT)" -e KIT_SIZE="$(KIT_SIZE)"
docs\:shots: tools-image .cache ## Captura páginas do site em 390/820/1440, claro e escuro (PAGES="/componentes /comecar"; STATIC=1 sobre o build)
	@test -n "$(PAGES)" || { echo 'uso: make docs:shots PAGES="/componentes/page /comecar"'; exit 1; }
ifeq ($(STATIC),1)
	flock .cache/docs-shots-build.lock $(HRUN) $(SHOTS_ENV) -e STATIC_DIR=apps/docs/build-shots/client \
	  $(TOOLS_IMAGE) bash -c 'DOCS_BUILD_DIR=build-shots pnpm --filter $(DOCS) run build > .cache/shots-build.log 2>&1 || \
	  { tail -n 40 .cache/shots-build.log; exit 1; }; node apps/docs/scripts/shots.mjs'
else
	$(HRUN) --network host $(SHOTS_ENV) $(TOOLS_IMAGE) node apps/docs/scripts/shots.mjs
endif

# ── browser ─────────────────────────────────────────────────────────────────
# Navegador de agente: o `playwright cli` (skill em .claude/skills/playwright-cli)
# num container que fica de pé, para a sessão do navegador durar entre um
# comando e outro. Config em `.playwright/cli.config.json`; saída (snapshot,
# console, captura sem caminho) em `.cache/playwright-cli/`.
BROWSER_CONTAINER := reactify-browser

browser\:up: tools-image ## Sobe o container do navegador de agente (o browser:cli sobe sozinho)
	@docker inspect -f '{{.State.Running}}' $(BROWSER_CONTAINER) 2>/dev/null | grep -q true || \
	  docker run -d --rm --name $(BROWSER_CONTAINER) --network host -v $(CURDIR):/repo -w /repo \
	  $(TOOLS_IMAGE) sleep infinity >/dev/null

browser\:cli: browser\:up ## Comando do navegador de agente (ARGS="open http://localhost:16108/componentes")
	@docker exec $(BROWSER_CONTAINER) node_modules/.bin/playwright cli $(ARGS)

browser\:down: ## Fecha o navegador de agente e o container dele
	-@docker exec $(BROWSER_CONTAINER) node_modules/.bin/playwright cli close-all >/dev/null 2>&1
	-@docker stop $(BROWSER_CONTAINER) >/dev/null 2>&1

# ── release ─────────────────────────────────────────────────────────────────
# Interativo (precisa de TTY): cria o .changeset/*.md da mudança.
release\:changeset: tools-image ## Cria um changeset (interativo)
	docker run --rm -it -v $(CURDIR):/repo -w /repo \
	  -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/repo \
	  $(TOOLS_IMAGE) pnpm changeset

release\:status: tools-image ## Mostra os changesets pendentes
	$(PNPM) changeset status

# Checagem do host antes de lançar: main, árvore limpa e igual ao origin/main
# depois de um fetch. Roda no host (o container não tem ~/.ssh nem fala com o
# origin) e recusa antes de qualquer efeito.
define RELEASE_HOST_CHECK
	@branch=$$(git rev-parse --abbrev-ref HEAD); \
	  [ "$$branch" = main ] || { echo "recusado: rode na main (branch atual: $$branch)."; exit 1; }; \
	  [ -z "$$(git status --porcelain --untracked-files=no)" ] || { echo "recusado: a árvore tem alterações não commitadas."; exit 1; }; \
	  git fetch origin main || { echo "recusado: o git fetch origin main falhou."; exit 1; }; \
	  [ "$$(git rev-parse HEAD)" = "$$(git rev-parse origin/main)" ] || { echo "recusado: a main local difere de origin/main (rode git pull ou git push)."; exit 1; }
endef

# Versão do pacote: o `ci:version` do Changesets consome os changesets e grava
# o bump e o CHANGELOG (gerador padrão, sem token); o commit sai no host e leva
# tudo o que o comando mudou, com a lista à vista antes. Sem push: o dono dá
# `git push` (o pre-push roda o gate).
release\:version: tools-image ## Sobe a versão do pacote e commita (depois: git push)
	$(RELEASE_HOST_CHECK)
	@[ -z "$$(git status --porcelain --untracked-files=all)" ] || { echo "recusado: há arquivos não rastreados na árvore:"; git status --short; exit 1; }
	@mkdir -p .cache && sed -n 's/^  "version": "\(.*\)",/\1/p' packages/reactify/package.json > .cache/release-version-before
	$(PNPM) ci:version
	@before=$$(cat .cache/release-version-before); rm -f .cache/release-version-before; \
	  version=$$(sed -n 's/^  "version": "\(.*\)",/\1/p' packages/reactify/package.json); \
	  if [ "$$version" = "$$before" ]; then \
	    echo "nada a versionar: não há changeset pendente (make release:changeset)."; \
	    [ -z "$$(git status --porcelain)" ] || { echo "o ci:version mexeu em arquivos sem subir a versão; confira com git status e desfaça se for o caso."; }; \
	    exit 1; \
	  fi; \
	  echo "Versão nova: $(PKG)@$$version"; echo; \
	  echo "── CHANGELOG ──"; awk -v v="$$version" '$$0 == "## " v {p=1; print; next} p && /^## / {exit} p' packages/reactify/CHANGELOG.md; echo; \
	  echo "── Arquivos no commit ──"; git status --short; echo; \
	  git add -A && \
	  git commit -m "chore(release) $(PKG)@$$version" && \
	  { [ -z "$$(git status --porcelain)" ] || { echo "sobrou alteração fora do commit:"; git status --short; exit 1; }; } && \
	  echo "Commit criado. Agora: git push, e depois make release:publish."

# Publicação no npm (scripts/release-publish.mjs). Interativo (-it).
#  - Host (o container não tem ~/.ssh): confere a árvore e o origin/main e a tag
#    da versão no origin, antes de qualquer efeito.
#  - `release-tag.sh prepare` cria a tag anotada local no HEAD ANTES do container:
#    ela é o registro do commit publicado (o registry não o guarda).
#  - NPM_TOKEN: do ambiente ou pedido aqui, sem eco e sem histórico (`read -rs`);
#    vai ao container por `-e NPM_TOKEN`, sem valor na linha de comando. O
#    código de 2FA é pedido pelo script, no momento do publish.
#  - Container: o script confere, confirma, publica e confere o registry, e
#    avisa o resultado em `.cache/release-signal`. Saídas: 0, 1, 2 (não
#    confirmou), 3 (nada a fazer).
#  - `release-tag.sh finish` (host): publicou, envia a tag (o pre-push não roda o
#    gate para push só de tags); não publicou, apaga a tag local criada agora;
#    resultado incerto, mantém a tag e diz como retomar.
# Repetir o alvo retoma: versão no npm e tag ausente no origin só envia a tag
# local; sem tag local, recusa e lista os commits do pacote.
release\:publish: tools-image ## Publica no npm e marca a tag (pede o NPM_TOKEN sem eco)
	$(RELEASE_HOST_CHECK)
	@version=$$(sed -n 's/^  "version": "\(.*\)",/\1/p' packages/reactify/package.json); \
	  tag="$(PKG)@$$version"; \
	  remote_tags=$$(git ls-remote --tags origin "refs/tags/$$tag") || { echo "recusado: o git ls-remote --tags origin falhou."; exit 1; }; \
	  on_origin=0; [ -z "$$remote_tags" ] || on_origin=1; \
	  if [ -z "$${NPM_TOKEN:-}" ]; then printf 'NPM_TOKEN (sem eco): '; read -rs NPM_TOKEN || true; echo; export NPM_TOKEN; fi; \
	  [ -n "$${NPM_TOKEN:-}" ] || { echo "recusado: falta o NPM_TOKEN."; exit 1; }; \
	  created=$$(bash scripts/release-tag.sh prepare "$$tag") || exit 1; \
	  docker run --rm -it -v $(CURDIR):/repo -w /repo \
	    -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/repo \
	    -e REACTIFY_TAG_ON_ORIGIN=$$on_origin -e REACTIFY_TAG_CREATED=$$created \
	    -e NPM_TOKEN -e NPM_OTP $(TOOLS_IMAGE) node scripts/release-publish.mjs; rc=$$?; \
	  bash scripts/release-tag.sh finish "$$tag" "$$created" "$$rc"

# ── repo ────────────────────────────────────────────────────────────────────
repo\:status: ## Estado do repositório (branch, working tree, x origin)
	@git status --short --branch

repo\:sync: ## Traz o que há em origin/main sem sobrescrever trabalho local
	git pull --ff-only origin main

repo\:shell: tools-image ## Shell interativo na imagem de ferramentas
	docker run --rm -it -v $(CURDIR):/repo -w /repo $(TOOLS_IMAGE) bash

repo\:clean: ## Remove node_modules, builds e artefatos de teste
	rm -rf node_modules packages/*/node_modules apps/*/node_modules \
	       packages/reactify/dist apps/storybook/storybook-static apps/playground/dist \
	       apps/docs/build apps/docs/build-e2e apps/docs/build-pages apps/docs/.react-router \
	       test-results playwright-report apps/*/test-results apps/*/playwright-report
