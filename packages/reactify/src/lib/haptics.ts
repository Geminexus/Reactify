import { warnOnce } from "./dev-warning";

/*
 * Vibração do aparelho, a peça crua do retorno tátil do kit. Pura, sem React:
 * o `useHaptic` a liga aos padrões do `KitDefaults` (`Haptics`).
 */

/** Os nomes de vibração que o kit traz (`hapticPresets`). */
export type HapticName = "tap" | "double" | "triple" | "long";

/**
 * Uma vibração no formato da Vibration API: milissegundos de uma vibração só
 * (`20`) ou uma série que alterna vibração e pausa (`[30, 40, 30]`: vibra 30,
 * para 40, vibra 30).
 */
export type HapticSequence = number | readonly number[];

/**
 * O que o `haptic` aceita: um nome (do kit ou acrescentado em
 * `KitDefaults.Haptics.patterns`) ou a vibração crua (`HapticSequence`).
 */
export type HapticPattern = HapticName | (string & {}) | HapticSequence;

/** Opções do `haptic`; o `useHaptic` as preenche com o `KitDefaults.Haptics`. */
export interface HapticOptions {
  /**
   * Nomes de vibração: trocam o valor de um nome do kit (`tap: 25`) ou
   * acrescentam nomes (`heart: [10, 30, 60]`). Os nomes do kit que não vierem
   * seguem com o valor de `hapticPresets`.
   */
  patterns?: Readonly<Record<string, HapticSequence>>;
  /** `false` desliga a vibração (preferência do app ou da pessoa). Padrão: `true`. */
  enabled?: boolean;
}

/**
 * Os nomes de vibração do kit, em ms: `tap` (um toque curto), `double` (dois
 * toques rápidos), `triple` (três) e `long` (uma vibração longa).
 */
export const hapticPresets: Readonly<Record<HapticName, HapticSequence>> = {
  tap: 15,
  double: [15, 70, 15],
  triple: [15, 70, 15, 70, 15],
  long: 200,
};

/**
 * Vibra o aparelho, se ele deixa. Chame dentro do tratador de um gesto da
 * pessoa (`onClick`, `onPointerDown`): os navegadores ignoram a vibração
 * sem gesto recente.
 *
 * - **Android e Chrome**: `navigator.vibrate` com a série inteira.
 * - **iOS 18+ (Safari)**: sem Vibration API; o kit clica num `<input
 *   type="checkbox" switch>` escondido, que dá o toque do sistema. O iOS só
 *   faz o toque curto: cada trecho de vibração da série vira um toque, no
 *   tempo em que ele começaria (`long` é um toque). Os toques depois do
 *   primeiro saem fora do gesto, por timer, e o sistema pode ignorá-los.
 * - **Desktop e sem suporte**: não faz nada.
 *
 * Nunca lança, e importar no servidor é seguro (nada toca o `window` antes
 * da chamada). O movimento reduzido não desliga a vibração (não é
 * movimento); quem desliga é o `enabled: false`. Nome desconhecido ou série
 * inválida avisa em dev e não vibra.
 *
 * Nos componentes, prefira o `useHaptic()`, que lê o `KitDefaults.Haptics`.
 *
 * @param pattern O nome (`"tap"`, `"double"`…) ou a série crua. Padrão: `"tap"`.
 * @returns `true` quando o aparelho recebeu a vibração (ou o primeiro toque
 *   do iOS), `false` quando nada vibrou.
 *
 * @example
 * <button onClick={() => haptic("double")}>Confirmar entrega</button>
 */
export function haptic(pattern: HapticPattern = "tap", options: HapticOptions = {}): boolean {
  if (options.enabled === false) return false;
  const sequence = resolveSequence(pattern, options.patterns);
  if (sequence === undefined) return false;
  try {
    if (typeof navigator === "undefined") return false;
    if (typeof navigator.vibrate === "function") {
      return navigator.vibrate(typeof sequence === "number" ? sequence : [...sequence]);
    }
    if (isAppleTouch()) return tickSequence(sequence);
  } catch {
    // Navegador que recusa lançando (política de permissão, iframe): sem vibração.
  }
  return false;
}

// O nome vira a série (o do app vence o do kit); a série crua passa se for válida.
function resolveSequence(
  pattern: HapticPattern,
  patterns: HapticOptions["patterns"],
): HapticSequence | undefined {
  if (typeof pattern === "string") {
    const named = patterns?.[pattern] ?? (hapticPresets as Record<string, HapticSequence>)[pattern];
    if (named === undefined) {
      warnOnce(
        `haptic: o nome "${pattern}" não existe; use ${Object.keys(hapticPresets).join(", ")} ou acrescente-o em \`KitDefaults.Haptics.patterns\`.`,
      );
      return undefined;
    }
    return validSequence(named, pattern);
  }
  return validSequence(pattern, JSON.stringify(pattern));
}

function validSequence(sequence: HapticSequence, label: string): HapticSequence | undefined {
  const values = typeof sequence === "number" ? [sequence] : sequence;
  if (Array.isArray(values) && values.every((ms) => Number.isFinite(ms) && ms >= 0)) {
    return sequence;
  }
  warnOnce(
    `haptic: a vibração ${label} é inválida; use milissegundos (\`20\`) ou uma série de vibração e pausa (\`[30, 40, 30]\`), sem negativos.`,
  );
  return undefined;
}

// iPhone e iPad (que se apresenta como Mac, mas com toque).
function isAppleTouch(): boolean {
  const agent = navigator.userAgent;
  return (
    /iP(hone|ad|od)/.test(agent) || (agent.includes("Macintosh") && navigator.maxTouchPoints > 1)
  );
}

// O rótulo com o switch, criado uma vez e reaproveitado (recriado se o app o
// tirou do documento).
let switchLabel: HTMLLabelElement | null = null;

function hapticSwitch(): HTMLLabelElement {
  if (switchLabel?.isConnected) return switchLabel;
  const label = document.createElement("label");
  label.dataset.kitHaptic = "";
  label.setAttribute("aria-hidden", "true");
  label.style.display = "none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  input.tabIndex = -1;
  label.append(input);
  // O clique do rótulo (e o que ele repassa ao switch) não sobe ao app: um
  // "clique fora" do app não deve fechar nada por causa da vibração.
  label.addEventListener("click", (event) => event.stopPropagation());
  document.body.append(label);
  switchLabel = label;
  return label;
}

// Um toque do sistema. O do timer roda fora do `try` do `haptic`: não lança.
function tick(): void {
  try {
    hapticSwitch().click();
  } catch {
    // Documento indisponível (desmontado, sandbox): sem toque.
  }
}

// Um toque por trecho de vibração (índices pares maiores que zero), no
// instante em que ele começaria. O primeiro sai na hora, dentro do gesto.
function tickSequence(sequence: HapticSequence): boolean {
  const steps = typeof sequence === "number" ? [sequence] : sequence;
  let offset = 0;
  let ticked = false;
  steps.forEach((ms, index) => {
    if (index % 2 === 0 && ms > 0) {
      if (offset === 0 && !ticked) tick();
      else setTimeout(tick, offset);
      ticked = true;
    }
    offset += ms;
  });
  return ticked;
}
