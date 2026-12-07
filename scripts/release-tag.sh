    signal="none"
    # Arquivo presente mas vazio ou desconhecido é sinal incerto, não ausente.
    [ ! -f "$SIGNAL" ] || signal="$(tr -d '[:space:]' < "$SIGNAL")"#!/usr/bin/env bash
# release-tag.sh: a tag local como registro do commit publicado (host).
#
# O `make release:publish` chama este script no host, em volta do container
# que publica (`scripts/release-publish.mjs`), que não tem ~/.ssh:
#
#   release-tag.sh prepare <tag>                 # antes do container
#   release-tag.sh finish <tag> <created> <rc>   # depois: rc é a saída do container
#
# `prepare` cria a tag anotada no HEAD, se ainda não existir, e imprime `1`
# (criada agora) ou `0` (já existia). Assim a tag marca o commit publicado
# mesmo que a `main` ande antes de uma retomada: o registry do npm não guarda o
# commit (o pnpm grava `gitHead: null`).
#
# O script de publicação avisa o que aconteceu pelo arquivo
# `.cache/release-signal` (nunca se deduz):
#   (ausente) nada foi publicado; `publishing` o publish começou e o resultado é
#   incerto; `published` a versão está no npm; `tag-only` retomada confirmada.
#
# `finish`: com `published` ou `tag-only` e rc 0, envia a tag ao origin; com
# qualquer outro sinal (`publishing`, `published`, vazio, desconhecido) e rc ≠ 0,
# mantém a tag e diz como retomar; com sinal ausente ou `none`, apaga a tag que
# `prepare` criou. Ctrl+C no container não chega ao make (o terminal fica em
# modo cru), então o `finish` roda mesmo assim.
set -euo pipefail

SIGNAL=".cache/release-signal"

cmd="${1:-}"
tag="${2:-}"
[ -n "$tag" ] || { echo "uso: release-tag.sh prepare <tag> | finish <tag> <created> <rc>" >&2; exit 2; }

case "$cmd" in
  prepare)
    mkdir -p .cache
    rm -f "$SIGNAL"
    if git rev-parse -q --verify "refs/tags/$tag" > /dev/null; then
      echo 0
    else
      git tag -a "$tag" -m "$tag" > /dev/null
      echo 1
    fi
    ;;
  finish)
    created="${3:?created}"
    rc="${4:?rc}"
    signal="none"
    # Arquivo presente mas vazio ou desconhecido é sinal incerto, não ausente.
    [ ! -f "$SIGNAL" ] || signal="$(tr -d '[:space:]' < "$SIGNAL")"
    rm -f "$SIGNAL"

    drop_created_tag() {
      if [ "$created" = 1 ]; then git tag -d "$tag" > /dev/null; fi
    }

    if [ "$rc" = 3 ]; then
      drop_created_tag
      echo "Nada a fazer: $tag já está no npm e no origin."
      exit 0
    fi

    case "$signal" in
      published | tag-only)
        if [ "$rc" = 0 ]; then
          git push origin "refs/tags/$tag" || {
            echo "o push da tag falhou; o pacote já está no npm. Rode make release:publish de novo, ou: git push origin refs/tags/$tag" >&2
            exit 1
          }
          echo "Tag $tag enviada ao origin."
          exit 0
        fi
        ;;
    esac

    # Só o sinal ausente ou `none` prova que nada foi publicado; qualquer outro
    # valor (inclusive vazio ou desconhecido) mantém a tag.
    case "$signal" in
      none) ;;
      *)
        echo "o publish pode ter acontecido (saída $rc): a tag local $tag foi mantida. Confira com \`npm view @geminexus/reactify versions\` e rode make release:publish de novo para retomar." >&2
        exit 1
        ;;
    esac

    drop_created_tag
    exit "$rc"
    ;;
  *)
    echo "uso: release-tag.sh prepare <tag> | finish <tag> <created> <rc>" >&2
    exit 2
    ;;
esac
