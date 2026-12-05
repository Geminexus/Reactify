import { CodeBlock } from "@geminexus/reactify/components/content/code-block/code-block";
import { Tabs } from "@geminexus/reactify/components/navigation/tabs/tabs";
import { cn } from "@geminexus/reactify/helpers";
import { useState } from "react";

import { useSiteLocale } from "../i18n";

/** Um arquivo mostrado: o nome (`acoes-do-pedido.tsx`) e o código. */
export interface CodeFile {
  name: string;
  source: string;
}

// A linguagem do realce pela extensão do arquivo.
function languageOf(name: string): string {
  return name.split(".").pop() ?? "tsx";
}

// O bloco sem a moldura própria: quem mostra o código já está num quadro.
export const flush = "rounded-none border-0 bg-transparent dark:bg-transparent";

export interface CodeViewProps {
  files: readonly CodeFile[];
  className?: string;
}

/**
 * O código de um exemplo no `CodeBlock` do kit (realce e copiar): um arquivo
 * direto, com o nome no cabeçalho; mais de um, em abas.
 *
 * @example <CodeView files={[{ name: "pedido.tsx", source }]} />
 */
export function CodeView({ files, className }: CodeViewProps) {
  const { messages } = useSiteLocale();
  const [open, setOpen] = useState(files[0]?.name ?? "");
  if (files.length === 1) {
    const [file] = files;
    return (
      <CodeBlock
        code={file.source}
        language={languageOf(file.name)}
        title={file.name}
        className={cn(flush, className)}
      />
    );
  }
  return (
    <Tabs
      label={messages.componentDoc.example.files}
      value={open}
      onValueChange={setOpen}
      className={className}
      classNames={{ list: "px-2", tab: "font-mono text-meta", panel: "pt-0" }}
      tabs={files.map((file) => ({
        value: file.name,
        label: file.name,
        content: (
          <CodeBlock
            code={file.source}
            language={languageOf(file.name)}
            title={file.name}
            className={flush}
          />
        ),
      }))}
    />
  );
}
