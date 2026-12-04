# Reactify — porta única de trabalho.
#
# Todo comando do projeto roda em container: não há node nem pnpm no host.
# Uso: `make help`. Alvos no formato escopo:ação (o `:` é escapado no Makefile).
SHELL := /bin/bash

PNPM_VERSION := 11.24.0
PLAYWRIGHT_VERSION := 1.62.1
PKG := @geminexus/reactify
DOCS := @geminexus/reactify-docs
DOCS_PORT := 16106
PLAYGROUND := @geminexus/reactify-playground
PLAYGROUND_PORT := 16107

UID := $(shell id -u)
GID := $(shell id -g)
TOOLS_IMAGE := reactify-tools:$(UID)-$(GID)

# Container descartável com o repo montado. O usuário vive na imagem.
# GIT_CONFIG_* evita "dubious ownership" nos alvos que chamam git.
RUN := docker run --rm -v $(CURDIR):/repo -w /repo \
	-e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/repo
PNPM := $(RUN) $(TOOLS_IMAGE) pnpm

.DEFAULT_GOAL := help

help: ## Lista os alvos
	@grep -hE '^[a-zA-Z_\\:-]+:.*## ' $(MAKEFILE_LIST) | tr -d '\\'

# Constrói a imagem de ferramentas só quando falta (a tag carrega uid/gid, então
# trocar de usuário constrói a dele sozinho). `make tools-image-rebuild` força.
tools-image:
	@docker image inspect $(TOOLS_IMAGE) >/dev/null 2>&1 || { \
	  echo "==> construindo $(TOOLS_IMAGE) (primeira vez)"; \
	  docker build -q -f docker/tools.Dockerfile \
	    --build-arg UID=$(UID) --build-arg GID=$(GID) \
	    --build-arg PNPM_VERSION=$(PNPM_VERSION) -t $(TOOLS_IMAGE) . >/dev/null; }

tools-image-rebuild: ## Reconstrói a imagem de ferramentas (node + pnpm + Chromium)
	docker build -f docker/tools.Dockerfile \
	  --build-arg UID=$(UID) --build-arg GID=$(GID) --build-arg PNPM_VERSION=$(PNPM_VERSION) \
	  -t $(TOOLS_IMAGE) .

.cache .pnpm-store:
	mkdir -p $@

install: tools-image .cache .pnpm-store ## Instala as dependências (gera o pnpm-lock.yaml)
	$(PNPM) install

lint: tools-image ## ESLint do pacote
	$(PNPM) --filter $(PKG) run lint

typecheck: tools-image ## tsc --noEmit do pacote e do app de docs
	$(PNPM) --filter $(PKG) --filter $(DOCS) run typecheck

test\:unit: tools-image ## Testes unitários (vitest, projeto unit)
	$(PNPM) --filter $(PKG) run test

# Vitrine (Storybook) do app de docs. O estado do Storybook (registro de
# instâncias) fica em `.cache/`, fora do git. A porta é publicada no host.
docs: tools-image ## Sobe a vitrine (Storybook) em http://localhost:16106
	$(RUN) -e XDG_STATE_HOME=/repo/.cache/storybook-state -p $(DOCS_PORT):$(DOCS_PORT) \
	  $(TOOLS_IMAGE) pnpm --filter $(DOCS) run storybook

docs\:build: tools-image ## Gera a vitrine estática (apps/docs/storybook-static)
	$(RUN) -e XDG_STATE_HOME=/repo/.cache/storybook-state $(TOOLS_IMAGE) \
	  pnpm --filter $(DOCS) run storybook:build

# Cada story vira teste (render, `play` e a11y) no Chromium da imagem de
# ferramentas, nos dois temas. O `timeout` (10 min) faz o gate falhar em vez
# de pendurar. Estourou? Quase sempre é o cache de deps do Vite velho depois de
# dependência nova: apague `apps/docs/node_modules/.vite/vitest` e rode de novo.
test\:stories: tools-image ## Roda as stories como testes (play + a11y) nos temas claro e escuro
	$(RUN) -e XDG_STATE_HOME=/repo/.cache/storybook-state $(TOOLS_IMAGE) \
	  timeout 600 pnpm --filter $(DOCS) run test:stories

# Testes de fronteira: leem `dist` e o tarball (`pnpm pack --dry-run`), por
# isso cada um builda antes. Ficam fora do `test:unit`, que não depende do build.
build: tools-image ## Builda o pacote em packages/reactify/dist (JS ESM, .d.ts e CSS)
	$(PNPM) --filter $(PKG) run build

test\:exports: build ## Importa cada subcaminho público do dist pelo nome do pacote
	$(PNPM) --filter $(PKG) run test:exports

test\:pack: build ## Confere a lista de arquivos do pacote publicado
	$(PNPM) --filter $(PKG) run test:pack

# Consumidor mínimo (scripts/consumer-types) compila contra o dist com
# moduleResolution nodenext e bundler, sem skipLibCheck.
test\:types-consumer: build ## Compila um consumidor dos tipos publicados (nodenext e bundler)
	$(PNPM) --filter $(PKG) run test:types-consumer

# Playground: app consumidor que resolve o pacote só pelo `exports` (o `dist`).
# O `vite preview` do teste sobe na 16107 dentro do container, sem publicar.
playground: tools-image ## Sobe o playground (dev server) em http://localhost:16107
	$(RUN) -p $(PLAYGROUND_PORT):$(PLAYGROUND_PORT) $(TOOLS_IMAGE) \
	  pnpm --filter $(PLAYGROUND) run dev

playground\:test: build ## Build da lib, tsc e vite build do playground, e e2e (Playwright)
	$(PNPM) --filter $(PLAYGROUND) run typecheck
	$(PNPM) --filter $(PLAYGROUND) run build
	$(RUN) $(TOOLS_IMAGE) timeout 300 pnpm --filter $(PLAYGROUND) run test:e2e

check: lint typecheck test\:unit ## lint + typecheck + unit

# Falha se algum arquivo versionável tiver termo proibido (lista em base64).
check\:forbidden: tools-image ## Falha se achar termo proibido no texto público
	$(RUN) $(TOOLS_IMAGE) bash scripts/check-forbidden.sh

# A mesma lista sobre uma mensagem de commit, pela entrada padrão (hook commit-msg).
check\:forbidden-msg: tools-image ## Termo proibido na mensagem lida da entrada padrão
	$(RUN) -i $(TOOLS_IMAGE) bash scripts/check-forbidden.sh -

# Ferramentas de agente do Storybook. `tools` acha a vitrine pelo registro de
# instâncias em `.cache/storybook-state` e fala com ela pela rede do host.
tools: tools-image ## Ferramentas de agente do Storybook (ARGS="docs list")
	$(RUN) --network host -e XDG_STATE_HOME=/repo/.cache/storybook-state $(TOOLS_IMAGE) \
	  pnpm --filter $(DOCS) exec storybook tools $(ARGS)

skills: tools-image ## Imprime o texto de uma skill do Storybook (ARGS="component-docs")
	$(PNPM) --filter $(DOCS) exec storybook skills $(ARGS)

# actionlint oficial em container, sobre .github/workflows (sem workflows ele
# falha, de propósito). A tag é a mesma do `ci.yml`: mude as duas juntas.
ACTIONLINT_VERSION := 1.7.12
lint\:workflows: ## actionlint nos workflows do GitHub
	docker run --rm -v $(CURDIR):/repo -w /repo rhysd/actionlint:$(ACTIONLINT_VERSION) -color

# Os testes dos scripts da raiz (release-guard, bootstrap, gate de termos), sem
# rede nem git de verdade: `npm view` e o estado do repo são simulados.
test\:scripts: tools-image ## Testa os scripts de scripts/ (node --test, em container)
	$(RUN) $(TOOLS_IMAGE) node --test scripts/*.test.mjs

# Primeira publicação do pacote, uso do dono, uma vez (scripts/bootstrap-npm-package.mjs).
# Interativo (-it). O token vem do ambiente do host (`-e NPM_TOKEN`, sem valor na
# linha de comando) e o container não monta ~/.ssh: fetch, tag e push ficam no
# host, e o script imprime os comandos.
npm-bootstrap: tools-image ## Primeira publicação no npm (NPM_TOKEN=<token> make npm-bootstrap)
	@test -n "$$NPM_TOKEN" || { echo "uso: NPM_TOKEN=<token> make npm-bootstrap"; exit 1; }
	docker run --rm -it -v $(CURDIR):/repo -w /repo \
	  -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/repo \
	  -e NPM_TOKEN $(TOOLS_IMAGE) node scripts/bootstrap-npm-package.mjs

# Formatação do conteúdo staged, lista separada por NUL na entrada padrão (hook pre-commit).
fmt-check-staged: tools-image ## Confere a formatação dos arquivos staged (lista NUL na entrada)
	$(RUN) -i $(TOOLS_IMAGE) bash scripts/check-staged-format.sh

# Espelho do CI: ao mudar este alvo, mude `.github/workflows/ci.yml` (e o inverso).
verify: check lint\:workflows test\:scripts check\:forbidden test\:stories build test\:exports test\:pack test\:types-consumer playground\:test docs\:build ## Gate completo: check + workflows + stories + build + fronteira + playground + vitrine estática

fmt: tools-image ## Formata o pacote com o prettier
	$(PNPM) --filter $(PKG) run format

fmt-file: tools-image ## Formata um arquivo (FILE=packages/reactify/src/...)
	@test -n "$(FILE)" || { echo "uso: make fmt-file FILE=<caminho>"; exit 1; }
	$(RUN) $(TOOLS_IMAGE) pnpm exec prettier --write "$(FILE)"

shell: tools-image ## Shell interativo na imagem de ferramentas
	docker run --rm -it -v $(CURDIR):/repo -w /repo $(TOOLS_IMAGE) bash

# Uma vez por clone: liga os hooks versionados em .githooks.
setup: ## Liga os hooks de git (core.hooksPath = .githooks)
	git config core.hooksPath .githooks

# Interativo (precisa de TTY): cria o .changeset/*.md da mudança.
changeset: tools-image ## Cria um changeset (interativo)
	docker run --rm -it -v $(CURDIR):/repo -w /repo \
	  -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/repo \
	  $(TOOLS_IMAGE) pnpm changeset

changeset-status: tools-image ## Mostra os changesets pendentes
	$(PNPM) changeset status

.PHONY: help tools-image tools-image-rebuild install setup changeset changeset-status lint\:workflows test\:scripts npm-bootstrap fmt-check-staged check\:forbidden-msg lint typecheck test\:unit docs docs\:build test\:stories build test\:exports test\:pack test\:types-consumer playground playground\:test check check\:forbidden tools skills verify fmt fmt-file shell
