# Reactify — porta única de trabalho.
#
# Todo comando do projeto roda em container: não há node nem pnpm no host.
# Uso: `make help`. Alvos no formato escopo:ação (o `:` é escapado no Makefile).
SHELL := /bin/bash

PNPM_VERSION := 11.24.0
PLAYWRIGHT_VERSION := 1.62.1
PKG := @geminexus/reactify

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

typecheck: ## tsc --noEmit do pacote
	$(PNPM) --filter $(PKG) run typecheck

test\:unit: ## Testes unitários (vitest, projeto unit)
	$(PNPM) --filter $(PKG) run test

# Por ora o `verify` é só o `check`. As próximas tasks o ampliam com
# test:stories, build, test:exports, test:pack, playground:test, check:forbidden
# e docs:build, conforme esses alvos passam a existir.
check: lint typecheck test\:unit ## lint + typecheck + unit

verify: check ## Gate completo (por ora igual ao check)

fmt: ## Formata o pacote com o prettier
	$(PNPM) --filter $(PKG) run format

fmt-file: ## Formata um arquivo (FILE=packages/reactify/src/...)
	@test -n "$(FILE)" || { echo "uso: make fmt-file FILE=<caminho>"; exit 1; }
	$(RUN) $(TOOLS_IMAGE) pnpm exec prettier --write $(FILE)

shell: ## Shell interativo na imagem de ferramentas
	docker run --rm -it -v $(CURDIR):/repo -w /repo $(TOOLS_IMAGE) bash

.PHONY: help image install lint typecheck test\:unit check verify fmt fmt-file shell
