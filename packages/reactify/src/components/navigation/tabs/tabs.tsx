import type { ReactNode } from "react";

import { Tabs as TabsRoot, TabsContent, TabsList, TabsTrigger } from "../../../primitives/tabs";
import { IconSlot } from "../../../lib/icon-slot";

export interface TabConfig {
  value: string;
  label: string;
  icon?: ReactNode;
  /** Contagem ao lado do rótulo (execuções, arquivos); número tabular. */
  count?: number;
  disabled?: boolean;
  /** Painel da aba. Sem ele, a tela mostra o conteúdo por conta própria. */
  content?: ReactNode;
}

export interface TabsProps {
  tabs: ReadonlyArray<TabConfig>;
  /** Controlado. Sem `value`, a primeira aba começa ativa. */
  value?: string;
  onValueChange?: (value: string) => void;
  variant?: "default" | "line";
  /** Nome acessível da lista de abas. */
  label: string;
}

/**
 * Abas a partir de uma lista de configuração. Com muitas abas ou tela estreita,
 * a lista rola na horizontal em vez de quebrar ou espremer os rótulos.
 */
export function Tabs({ tabs, value, onValueChange, variant = "line", label }: TabsProps) {
  const first = tabs[0]?.value;
  return (
    <TabsRoot
      {...(value === undefined ? { defaultValue: first } : { value })}
      onValueChange={(next) => onValueChange?.(String(next))}
    >
      <TabsList
        variant={variant}
        aria-label={label}
        className="h-auto w-full max-w-full justify-start overflow-x-auto"
      >
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            disabled={tab.disabled}
            className="h-11 flex-none px-3 text-ui md:h-9"
          >
            {tab.icon && <IconSlot>{tab.icon}</IconSlot>}
            {tab.label}
            {tab.count !== undefined && (
              <span className="text-meta tabular-nums text-muted-foreground">{tab.count}</span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(
        (tab) =>
          tab.content !== undefined && (
            <TabsContent key={tab.value} value={tab.value}>
              {tab.content}
            </TabsContent>
          ),
      )}
    </TabsRoot>
  );
}
