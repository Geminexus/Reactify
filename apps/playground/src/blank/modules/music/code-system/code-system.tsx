import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

import { notifyCodeSystemChanged } from "../notices";

/** Um sistema de código de karaokê: a numeração das músicas na máquina. */
export interface CodeSystem {
  value: string;
  label: string;
  /** Quantas músicas do catálogo têm código nesse sistema. */
  songCount: number;
}

// Os sistemas do app (depois vêm do backend).
export const codeSystems: readonly CodeSystem[] = [
  { value: "raf", label: "RAF", songCount: 18 },
  { value: "karaoke", label: "Karaokê", songCount: 15 },
  { value: "sustenido", label: "Sustenido", songCount: 12 },
];

function systemOf(value: string): CodeSystem {
  return codeSystems.find((item) => item.value === value) ?? codeSystems[0]!;
}

interface CodeSystemState {
  system: CodeSystem;
  /** Troca o sistema e avisa, com "Desfazer" para voltar ao anterior. */
  setSystem: (value: string) => void;
}

const CodeSystemContext = createContext<CodeSystemState | null>(null);

/** O sistema de código escolhido, para o app inteiro. */
export function CodeSystemProvider({ children }: { children: ReactNode }): ReactElement {
  const [value, setValue] = useState(codeSystems[0]!.value);
  const setSystem = useCallback(
    (next: string) => {
      if (next === value) return;
      const previous = value;
      setValue(next);
      notifyCodeSystemChanged(systemOf(next).label, () => setValue(previous));
    },
    [value],
  );
  const state = useMemo<CodeSystemState>(
    () => ({ system: systemOf(value), setSystem }),
    [value, setSystem],
  );
  return <CodeSystemContext value={state}>{children}</CodeSystemContext>;
}

export function useCodeSystem(): CodeSystemState {
  const state = useContext(CodeSystemContext);
  if (!state) throw new Error("useCodeSystem precisa do CodeSystemProvider em volta.");
  return state;
}
