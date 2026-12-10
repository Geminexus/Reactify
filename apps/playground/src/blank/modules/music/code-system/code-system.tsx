import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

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

interface CodeSystemState {
  system: CodeSystem;
  setSystem: (value: string) => void;
}

const CodeSystemContext = createContext<CodeSystemState | null>(null);

/** O sistema de código escolhido, para o app inteiro. */
export function CodeSystemProvider({ children }: { children: ReactNode }): ReactElement {
  const [value, setValue] = useState(codeSystems[0]!.value);
  const state = useMemo<CodeSystemState>(
    () => ({
      system: codeSystems.find((item) => item.value === value) ?? codeSystems[0]!,
      setSystem: setValue,
    }),
    [value],
  );
  return <CodeSystemContext value={state}>{children}</CodeSystemContext>;
}

export function useCodeSystem(): CodeSystemState {
  const state = useContext(CodeSystemContext);
  if (!state) throw new Error("useCodeSystem precisa do CodeSystemProvider em volta.");
  return state;
}
