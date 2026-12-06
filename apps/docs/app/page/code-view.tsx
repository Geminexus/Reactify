import { CodeBlock } from "@geminexus/reactify/components/content/code-block/code-block";
import { Tabs } from "@geminexus/reactify/components/navigation/tabs/tabs";
import { cn } from "@geminexus/reactify/helpers";

import { useSiteLocale } from "../i18n";

/**
 * Um arquivo mostrado: o nome (`acoes-do-pedido.tsx`) e o código. Sem nome
 * (um bloco de código do MDX), o cabeçalho mostra a linguagem.
 */
export interface CodeFile {
  name?: string;
  source: string;
  /**
   * A linguagem do realce; sem ela, a da extensão do nome (ou `tsx`). Vazia
   * (`""`), o bloco sai sem cor e sem rótulo.
   */
  language?: string;
}

// A linguagem do realce: a dada ou a da extensão do arquivo.
function languageOf(file: CodeFile): string {
  if (file.language !== undefined) return file.language;
  const extension = file.name?.includes(".") ? file.name.split(".").pop() : undefined;
  return extension ?? "tsx";
}

// O bloco sem a moldura própria: quem mostra o código já está num quadro.
export const flush = "rounded-none border-0 bg-transparent dark:bg-transparent";

export interface CodeViewProps {
  files: readonly CodeFile[];
  /** Com a moldura do `CodeBlock`: o bloco solto no texto, fora de um quadro. */
  framed?: boolean;
  className?: string;
}

/**
 * O código de um exemplo no `CodeBlock` do kit (realce e copiar): um arquivo
 * direto, com o nome no cabeçalho; mais de um, em abas.
 *
 * @example <CodeView files={[{ name: "pedido.tsx", source }]} />
 */
export function CodeView({ files, framed = false, className }: CodeViewProps) {
  const { messages } = useSiteLocale();
  const frame = framed ? undefined : flush;
  if (files.length === 1) {
    const [file] = files;
    return (
      <CodeBlock
        code={file.source}
        language={languageOf(file)}
        title={file.name}
        className={cn(frame, className)}
      />
    );
  }
  return (
    <Tabs
      label={messages.componentDoc.example.files}
      defaultValue={files[0]?.name ?? "0"}
      className={className}
      classNames={{ list: "px-2", tab: "font-mono text-meta", panel: "pt-0" }}
      tabs={files.map((file, index) => ({
        value: file.name ?? String(index),
        label: file.name ?? languageOf(file),
        content: (
          <CodeBlock
            code={file.source}
            language={languageOf(file)}
            title={file.name}
            className={frame}
          />
        ),
      }))}
    />
  );
}
