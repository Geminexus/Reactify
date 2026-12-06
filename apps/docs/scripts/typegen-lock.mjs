// Antes do `react-router typegen`: apaga o `.react-router/.typegen.lock` que
// ficou de um processo que caiu (o servidor de dev morto no meio do typegen).
// Sem isso, todo typegen espera 30 s pelo lock e falha, e o `make check:fast`
// de todos trava nos tipos.
//
// O lock é do React Router: o typegen o cria (com o pid dentro) só enquanto
// gera os tipos, em segundos, e o apaga ao terminar. Lock mais velho que
// `MAX_AGE_MS` não é de processo vivo. O pid não serve para conferir: cada
// `make` roda num container próprio, com pids próprios, e o do servidor de
// dev não aparece no do typecheck.
//
// Vários processos podem ver o mesmo lock órfão ao mesmo tempo. Por isso o
// lock é tomado por `rename` antes de apagar (só um vence) e a idade é medida
// de novo no arquivo tomado: se outro processo já apagou o velho e o typegen
// dele criou um novo, o tomado é o novo, e ele volta para o lugar.
import { linkSync, readFileSync, renameSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Acima disso o lock é órfão: o typegen o segura por segundos, e quem espera
 * desiste em 30 s; então o limite fica acima da espera (60 s > 30 s).
 */
export const MAX_AGE_MS = 60_000;

/** O lock com essa idade (em ms) ficou de um processo que caiu. */
export function isStale(ageMs, maxAgeMs = MAX_AGE_MS) {
  return ageMs > maxAgeMs;
}

function ageOf(file, now) {
  try {
    return now - statSync(file).mtimeMs;
  } catch {
    return undefined;
  }
}

/**
 * Apaga o lock órfão e devolve a mensagem do que fez; lock ausente ou de um
 * typegen em curso fica, e devolve `undefined`. `hooks.afterCheck` roda entre
 * a checagem da idade e a posse do lock: é o ponto em que o teste encena a
 * corrida com outro processo.
 */
export function clearStaleLock(lockPath, now = Date.now(), hooks = {}) {
  const age = ageOf(lockPath, now);
  if (age === undefined || !isStale(age)) return undefined;
  hooks.afterCheck?.();
  const claimed = `${lockPath}.${process.pid}.${Math.random().toString(36).slice(2)}`;
  try {
    renameSync(lockPath, claimed);
  } catch {
    // Outro processo tomou o lock antes: ele cuida.
    return undefined;
  }
  const claimedAge = ageOf(claimed, now);
  if (claimedAge === undefined || !isStale(claimedAge)) {
    // O tomado é de um typegen vivo: volta para o lugar sem sobrescrever um
    // lock mais novo que já esteja lá (o `link` falha se o nome existe).
    try {
      linkSync(claimed, lockPath);
    } catch {
      // Já há outro lock no lugar; o tomado sai, o vivo fica.
    }
    rmSync(claimed, { force: true });
    return undefined;
  }
  let pid = "?";
  try {
    pid = readFileSync(claimed, "utf8").trim() || "?";
  } catch {
    // Sem o pid, a mensagem diz só a idade.
  }
  rmSync(claimed, { force: true });
  return `typegen: lock órfão removido (${path.basename(lockPath)}, pid ${pid}, de ${Math.round(claimedAge / 1000)} s atrás; o processo que o criou caiu).`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lock = path.resolve(import.meta.dirname, "..", ".react-router", ".typegen.lock");
  const message = clearStaleLock(lock);
  if (message) console.warn(message);
}
