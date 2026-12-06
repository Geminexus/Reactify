#!/usr/bin/env bash
# Roda um comando pesado (testes, build, typecheck, capturas) num dos
# HEAVY_SLOTS lugares da máquina (padrão 2). Com vários agentes na mesma
# árvore, cada um chamando `make check:fast` ou `make docs:build`, os
# containers se somavam até a memória do host acabar (cada `check:fast` chega
# a ~6 GB). Aqui o terceiro espera um lugar vagar em vez de derrubar a máquina.
#
# O lugar é um `flock` num arquivo de /tmp (some no reboot e é liberado sozinho
# quando o processo termina, mesmo morto). `HEAVY_SLOTS=0` desliga a fila.
#
# A fila é da MÁQUINA, não do usuário: a memória que ela protege é uma só, e
# os containers de todos os usuários disputam a mesma. Por isso a pasta é
# fixa e compartilhada (não `$TMPDIR` nem `$XDG_RUNTIME_DIR`, que são por
# usuário e dobrariam os lugares). Ela nasce com modo 1777 (como o /tmp) e os
# arquivos com 666; o lugar é aberto só para leitura, que basta ao `flock` e
# não esbarra no `fs.protected_regular` (que nega abrir com O_CREAT o arquivo
# de outro usuário numa pasta com sticky bit).
#
# Variáveis:
#   HEAVY_SLOTS       quantos comandos pesados ao mesmo tempo (padrão 2; 0 desliga)
#   HEAVY_WAIT        prazo da espera em segundos (padrão 0 = sem prazo); ao
#                     estourar, desiste com o código 75 e diz por quê
#   HEAVY_SLOTS_DIR   pasta dos lugares (padrão /tmp/reactify-heavy-slots)
#
# Uso: scripts/heavy-slot.sh <comando> [args…]
set -uo pipefail

slots=${HEAVY_SLOTS:-2}
wait_max=${HEAVY_WAIT:-0}
dir=${HEAVY_SLOTS_DIR:-/tmp/reactify-heavy-slots}

# Valor inválido fazia o `seq` falhar e o laço dormir para sempre.
for pair in "HEAVY_SLOTS=$slots" "HEAVY_WAIT=$wait_max"; do
  if ! [[ "${pair#*=}" =~ ^[0-9]+$ ]]; then
    echo "heavy-slot: ${pair%%=*}=\"${pair#*=}\" não é um número inteiro ≥ 0." >&2
    exit 2
  fi
done

if [ "$slots" -eq 0 ]; then
  exec "$@"
fi

# Sem a fila, o comando ainda roda: o teto de memória de cada container
# continua valendo, e travar todo alvo pesado por um problema da fila é pior.
# Mas sempre com a causa e a correção, nunca em silêncio.
unqueued() {
  echo "heavy-slot: $1" >&2
  shift
  echo "heavy-slot: rodando SEM a fila (o teto de memória do container continua valendo)." >&2
  exec "$@"
}

command -v flock >/dev/null || unqueued "o comando \`flock\` (util-linux) não existe nesta máquina." "$@"

# Quem roda primeiro cria a pasta e os arquivos abertos a todos. A pasta antiga
# (775, de antes desta correção) é consertada pelo dono na próxima rodada dele.
# shellcheck disable=SC2174 # o modo vale só para a pasta da fila, de propósito
if [ ! -d "$dir" ]; then
  mkdir -p -m 1777 "$dir" 2>/dev/null
fi
[ -O "$dir" ] && chmod 1777 "$dir" 2>/dev/null

describe() {
  stat -c '%n (dono %U, modo %a)' "$1" 2>/dev/null || echo "$1 (não existe)"
}
fix_hint="o dono corrige com \`chmod 1777 $dir && chmod 666 $dir/*\`, ou use outra pasta com HEAVY_SLOTS_DIR=…"

# Abre o lugar $1 só para leitura no descritor `fd` (global).
open_slot() {
  local file="$dir/$1"
  if [ ! -e "$file" ]; then
    # `set -C` (O_EXCL): se outro usuário criou no mesmo instante, falha sem
    # tocar no arquivo dele.
    (umask 000 && set -C && : >"$file") 2>/dev/null
  fi
  # Só arquivo regular que não seja link: na pasta compartilhada, um lugar
  # trocado por symlink levaria o `chmod` ao arquivo para onde ele aponta.
  [ -f "$file" ] && [ ! -L "$file" ] && [ -O "$file" ] && chmod 666 "$file" 2>/dev/null
  { exec {fd}<"$file"; } 2>/dev/null
}

start=$(date +%s)
waited=0
while :; do
  for i in $(seq 1 "$slots"); do
    if ! open_slot "$i"; then
      unqueued "não consigo abrir o lugar $(describe "$dir/$i") nem criá-lo em $(describe "$dir"); $fix_hint." "$@"
    fi
    flock -n -E 75 "$fd"
    rc=$?
    if [ "$rc" -eq 0 ]; then
      [ "$waited" -eq 1 ] && echo "heavy-slot: lugar $i livre depois de $(($(date +%s) - start))s, seguindo" >&2
      # O descritor fica aberto no comando: o lugar vale até ele terminar.
      "$@"
      exit $?
    fi
    exec {fd}<&-
    if [ "$rc" -ne 75 ]; then
      unqueued "o \`flock\` falhou (código $rc) no lugar $(describe "$dir/$i"); $fix_hint." "$@"
    fi
  done
  elapsed=$(($(date +%s) - start))
  if [ "$wait_max" -gt 0 ] && [ "$elapsed" -ge "$wait_max" ]; then
    echo "heavy-slot: os $slots lugares de comando pesado seguem ocupados depois de ${elapsed}s (HEAVY_WAIT=$wait_max); desisti sem rodar." >&2
    echo "heavy-slot: outro \`make\` pesado (gate:full, docs:build, testes) está rodando; tente de novo quando ele terminar." >&2
    exit 75
  fi
  if [ "$waited" -eq 0 ]; then
    deadline=""
    [ "$wait_max" -gt 0 ] && deadline=" até ${wait_max}s"
    echo "heavy-slot: os $slots lugares de comando pesado estão ocupados; esperando$deadline…" >&2
    waited=1
  fi
  sleep 2
done
