#!/usr/bin/env bash
# Extrai packages/ui-kit de um monorepo para um repo próprio, mantendo o histórico.
# Uso: extract-from-monorepo.sh <ref> <destino> --source <caminho-do-monorepo> [--force]
# Roda git-filter-repo num container descartável sobre um clone novo; a origem nunca é alterada.
#
# O trabalho todo acontece num diretório temporário, removido na saída (com
# sucesso ou não). Com --force, o destino existente só é trocado depois de o
# filtro dar certo: falhou antes, o destino fica como estava.
set -euo pipefail

SOURCE=""
REMOTE="git@github.com:geminexus/Reactify.git"
# Versão fixa: a reextração precisa dar o mesmo histórico de uma vez para outra.
FILTER_REPO_VERSION="2.47.0"

# Listas de termos proibidos, em base64 (decodificadas só em tempo de execução).
# RULES_B64 são as trocas do filter-repo; SCAN_B64 é a mesma lista do gate
# (PATTERNS_B64 de check-forbidden.sh): mudou lá, muda aqui.
RULES_B64='QHNraWxsLWZvcmdlL3VpLWtpdD09PkBnZW1pbmV4dXMvcmVhY3RpZnkKcmVnZXg6KD9pKXNraWxsWyBfLV0/Zm9yZ2U9PT5tb25vcmVwbyBkZSBvcmlnZW0KcmVnZXg6KD9pKXZ1ZXRpZnk9PT4KcmVnZXg6L3Zhci93d3dcUyo9PT4KcmVnZXg6KD9pKW5vbWUgcHJvdmlzXFMqPT0+bm9tZQpyZWdleDooP2kpcGRmWyBfLV0/bWFrZXI9PT4KcmVnZXg6KD9pKWNvcmRpeD09PgpyZWdleDooP2ltKV4uKnB1YmxpY2Eow6d8Yykow6N8YSlvLnswLDgwfWRlc2NhcnRhZC4qXG49PT4K'
SCAN_B64='dnVldGlmeQpza2lsbFsgXy1dP2ZvcmdlCi92YXIvd3d3Cm5vbWUgcHJvdmlzKG98w7MpcmlvCnB1YmxpY2Eow6d8Yykow6N8YSlvLnswLDgwfWRlc2NhcnRhZApwZGZbIF8tXT9tYWtlcgpjb3JkaXgK'

REF=""; DEST=""; FORCE=0
while [ $# -gt 0 ]; do
  case "$1" in
    --force) FORCE=1 ;;
    --source) SOURCE="$2"; shift ;;
    *) if [ -z "$REF" ]; then REF="$1"; elif [ -z "$DEST" ]; then DEST="$1"; else echo "argumento inesperado: $1" >&2; exit 2; fi ;;
  esac
  shift
done
[ -n "$REF" ] && [ -n "$DEST" ] && [ -n "$SOURCE" ] || { echo "uso: $0 <ref> <destino> --source <caminho> [--force]" >&2; exit 2; }

if [ -e "$DEST" ] && [ "$FORCE" != 1 ]; then
  echo "destino já existe: $DEST (use --force)" >&2
  exit 1
fi

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

git clone --no-local --single-branch --no-tags --branch "$REF" "$SOURCE" "$WORK/repo"

# Dentro do container: decodifica as regras, filtra o histórico e devolve o dono
# dos arquivos (também se falhar, para o `trap` do host conseguir apagar).
docker run --rm -e HOST_UID="$(id -u)" -e HOST_GID="$(id -g)" \
  -e RULES_B64="$RULES_B64" -e SCAN_B64="$SCAN_B64" \
  -e FILTER_REPO_VERSION="$FILTER_REPO_VERSION" \
  -v "$WORK:/work" -w /work/repo python:3.12-slim sh -ec '
    trap "chown -R \"\$HOST_UID:\$HOST_GID\" /work" EXIT
    apt-get update -qq && apt-get install -y -qq git >/dev/null
    pip install -q "git-filter-repo==$FILTER_REPO_VERSION"
    git config --global --add safe.directory "*"
    printf "%s" "$RULES_B64" | base64 -d > /work/rules.txt
    printf "%s" "$SCAN_B64" | base64 -d > /work/scan.txt
    # Nas mensagens, além dos termos, some a linha inteira de coautoria (ela
    # traz e-mail pessoal). Só nas mensagens: no conteúdo dos arquivos, não.
    { cat /work/rules.txt; printf "%s\n" "regex:(?im)^co-authored-by:.*\\n?==>"; } > /work/message-rules.txt
    # Passo 1: só o pacote, renomeado, com mensagens e conteúdo limpos.
    git filter-repo --force --path packages/ui-kit/ \
      --path-rename packages/ui-kit/:packages/reactify/ \
      --replace-message /work/message-rules.txt --replace-text /work/rules.txt
    # Passo 2: remove artefatos que não pertencem ao repo novo.
    git filter-repo --force --invert-paths \
      --path packages/reactify/.impeccable/ \
      --path-glob "*debug-storybook.log" \
      --path-glob "*/storybook-static/*" \
      --path-glob "*/dist/*"
  '

git -C "$WORK/repo" branch -M main
# O filter-repo já tira o `origin` do clone; o `remove` só garante.
git -C "$WORK/repo" remote remove origin 2>/dev/null || true
git -C "$WORK/repo" remote add origin "$REMOTE"

# Só agora, com o filtro pronto, o destino é trocado. O antigo sai para o lado
# (mesmo diretório pai) e volta se a troca falhar.
mkdir -p "$(dirname "$DEST")"
BACKUP=""
if [ -e "$DEST" ]; then
  BACKUP="$DEST.anterior.$$"
  mv "$DEST" "$BACKUP"
fi
if ! mv "$WORK/repo" "$DEST"; then
  [ -n "$BACKUP" ] && mv "$BACKUP" "$DEST"
  echo "não consegui mover o resultado para $DEST; o destino ficou como estava" >&2
  exit 1
fi
[ -n "$BACKUP" ] && rm -rf "$BACKUP"

echo "commits: $(git -C "$DEST" log --oneline | wc -l)"
echo "fora de packages/reactify: $(git -C "$DEST" ls-files | grep -vc '^packages/reactify/' || true)"
echo "termos nas mensagens: $(git -C "$DEST" log --all --format=%B | grep -Eic -f <(base64 -d <<<"$SCAN_B64") || true)"
echo "coautoria nas mensagens: $(git -C "$DEST" log --all --format=%B | grep -ic '^co-authored-by:' || true)"
echo "termos no histórico de arquivos: $(git -C "$DEST" grep -Ei -f <(base64 -d <<<"$SCAN_B64") $(git -C "$DEST" rev-list --all) | wc -l)"
