import { useCallback, useContext, useMemo } from "react";

import { haptic, type HapticPattern, type HapticSequence } from "./haptics";
import { ownValues } from "./kit-defaults-classes";
import { KitDefaultsContext } from "./kit-defaults-context";

/**
 * O `haptic` ligado ao `KitDefaults.Haptics` da subárvore: os nomes do app
 * (`patterns`, somados entre os níveis; o mais interno vence por nome) e o
 * `enabled`. A função tem identidade estável enquanto os padrões não mudam.
 *
 * Chame a função devolvida dentro do tratador de um gesto (`onClick`): os
 * navegadores ignoram a vibração sem gesto recente. Ver `haptic` para o que
 * cada plataforma faz.
 *
 * @example
 * const vibrate = useHaptic();
 * <Button onClick={() => vibrate("double")}>Confirmar entrega</Button>
 */
export function useHaptic(): (pattern?: HapticPattern) => boolean {
  const levels = useContext(KitDefaultsContext);
  const { patterns, enabled } = useMemo(() => {
    const merged: Record<string, HapticSequence> = {};
    for (const level of ownValues(levels, "Haptics", "patterns")) {
      if (typeof level === "object" && level !== null) Object.assign(merged, level);
    }
    const flags = ownValues(levels, "Haptics", "enabled").filter((value) => value !== undefined);
    return { patterns: merged, enabled: flags.at(-1) as boolean | undefined };
  }, [levels]);
  return useCallback(
    (pattern: HapticPattern = "tap") => haptic(pattern, { patterns, enabled }),
    [patterns, enabled],
  );
}
