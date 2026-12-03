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

image: ## Constrói a imagem de ferramentas (node + pnpm + Chromium)
	docker build -f docker/tools.Dockerfile \
	  --build-arg UID=$(UID) --build-arg GID=$(GID) --build-arg PNPM_VERSION=$(PNPM_VERSION) \
	  -t $(TOOLS_IMAGE) .

.cache .pnpm-store:
	mkdir -p $@

install: image .cache .pnpm-store ## Instala as dependências (gera o pnpm-lock.yaml)
	$(PNPM) install

lint: ## ESLint do pacote
	$(PNPM) --filter $(PKG) run lint

typecheck: ## tsc --noEmit do pacote e do app de docs
	$(PNPM) --filter $(PKG) --filter $(DOCS) run typecheck

test\:unit: ## Testes unitários (vitest, projeto unit)
	$(PNPM) --filter $(PKG) run test

# Vitrine (Storybook) do app de docs. O estado do Storybook (registro de
# instâncias) fica em `.cache/`, fora do git. A porta é publicada no host.
docs: ## Sobe a vitrine (Storybook) em http://localhost:16106
	$(RUN) -e XDG_STATE_HOME=/repo/.cache/storybook-state -p $(DOCS_PORT):$(DOCS_PORT) \
	  $(TOOLS_IMAGE) pnpm --filter $(DOCS) run storybook

docs\:build: ## Gera a vitrine estática (apps/docs/storybook-static)
	$(RUN) -e XDG_STATE_HOME=/repo/.cache/storybook-state $(TOOLS_IMAGE) \
	  pnpm --filter $(DOCS) run storybook:build

# Cada story vira teste (render, `play` e a11y) no Chromium da imagem de
# ferramentas, nos dois temas. O `timeout` (10 min) faz o gate falhar em vez
# de pendurar. Estourou? Quase sempre é o cache de deps do Vite velho depois de
# dependência nova: apague `apps/docs/node_modules/.vite/vitest` e rode de novo.
test\:stories: ## Roda as stories como testes (play + a11y) nos temas claro e escuro
	$(RUN) -e XDG_STATE_HOME=/repo/.cache/storybook-state $(TOOLS_IMAGE) \
	  timeout 600 pnpm --filter $(DOCS) run test:stories

# Testes de fronteira: leem `dist` e o tarball (`pnpm pack --dry-run`), por
# isso cada um builda antes. Ficam fora do `test:unit`, que não depende do build.
build: ## Builda o pacote em packages/reactify/dist (JS ESM, .d.ts e CSS)
	$(PNPM) --filter $(PKG) run build

test\:exports: build ## Importa cada subcaminho público do dist pelo nome do pacote
	$(PNPM) --filter $(PKG) run test:exports

test\:pack: build ## Confere a lista de arquivos do pacote publicado
	$(PNPM) --filter $(PKG) run test:pack

# Consumidor mínimo (scripts/consumer-types) compila contra o dist com
# moduleResolution nodenext e bundler, sem skipLibCheck.
test\:types-consumer: build ## Compila um consumidor dos tipos publicados (nodenext e bundler)
	$(PNPM) --filter $(PKG) run test:types-consumer

# O `verify` ganha playground:test e check:forbidden nas próximas tasks,
# conforme esses alvos passam a existir.
check: lint typecheck test\:unit ## lint + typecheck + unit

verify: check test\:stories build test\:exports test\:pack test\:types-consumer docs\:build ## Gate completo: check + stories + build + fronteira + vitrine estática

fmt: ## Formata o pacote com o prettier
	$(PNPM) --filter $(PKG) run format

fmt-file: ## Formata um arquivo (FILE=packages/reactify/src/...)
	@test -n "$(FILE)" || { echo "uso: make fmt-file FILE=<caminho>"; exit 1; }
	$(RUN) $(TOOLS_IMAGE) pnpm exec prettier --write $(FILE)

shell: ## Shell interativo na imagem de ferramentas
	docker run --rm -it -v $(CURDIR):/repo -w /repo $(TOOLS_IMAGE) bash

.PHONY: help image install lint typecheck test\:unit docs docs\:build test\:stories build test\:exports test\:pack test\:types-consumer check verify fmt fmt-file shell
