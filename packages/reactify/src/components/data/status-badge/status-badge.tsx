import type { ReactNode } from "react";
import {
  CircleCheckIcon,
  CircleDotIcon,
  CircleMinusIcon,
  HourglassIcon,
  LoaderCircleIcon,
  OctagonXIcon,
} from "lucide-react";

import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import type { KitColor } from "../../../foundations/vocabulary";
import { Chip, type ChipProps } from "../../content/chip/chip";

/** Como um status aparece: o papel da cor, o ícone e o rótulo. */
export interface StatusDefinition {
  color: KitColor;
  /** Ícone decorativo; o rótulo carrega o sentido, e a cor nunca é a única pista. */
  icon: ReactNode;
  label: string;
}

/** Mapa status → aparência. A chave é o valor que a tela tem em mãos. */
export type StatusMap = Record<string, StatusDefinition>;

/** As chaves do mapa padrão: estados genéricos de qualquer processo. */
export const defaultStatusKeys = [
  "neutral",
  "running",
  "waiting",
  "success",
  "danger",
  "muted",
] as const;

export type DefaultStatus = (typeof defaultStatusKeys)[number];

/**
 * Cor e ícone de cada status padrão, sem o rótulo. Para montar o próprio mapa
 * com a aparência do kit: `{ paid: { ...statusPresets.success, label: "Pago" } }`.
 *
 * `danger` usa a via rosada de erro, nunca o vermelho da marca (que é o da
 * ação principal); `waiting` é a via amarela e `running`, o azul de
 * andamento, com o ícone girando (parado com movimento reduzido). `muted`
 * tinge o fundo com o texto apagado do tema (a 14%); o par passa AA nos dois
 * temas, sobre o fundo e sobre o cartão (`mutedBadgePairs` em `contrast.ts`).
 */
export const statusPresets: Record<DefaultStatus, Omit<StatusDefinition, "label">> = {
  neutral: { color: "neutral", icon: <CircleDotIcon className="size-3.5" /> },
  running: {
    color: "progress",
    icon: (
      <LoaderCircleIcon className="size-3.5 animate-spin [animation-duration:2.4s] motion-reduce:animate-none" />
    ),
  },
  waiting: { color: "warning", icon: <HourglassIcon className="size-3.5" /> },
  success: { color: "success", icon: <CircleCheckIcon className="size-3.5" /> },
  danger: { color: "danger", icon: <OctagonXIcon className="size-3.5" /> },
  muted: { color: "var(--muted-foreground)", icon: <CircleMinusIcon className="size-3.5" /> },
};

function defaultStatuses(messages: KitMessages): Record<DefaultStatus, StatusDefinition> {
  return {
    neutral: { ...statusPresets.neutral, label: messages.statusNeutral },
    running: { ...statusPresets.running, label: messages.statusRunning },
    waiting: { ...statusPresets.waiting, label: messages.statusWaiting },
    success: { ...statusPresets.success, label: messages.statusSuccess },
    danger: { ...statusPresets.danger, label: messages.statusDanger },
    muted: { ...statusPresets.muted, label: messages.statusMuted },
  };
}

export interface StatusBadgeProps extends Pick<
  ChipProps,
  "variant" | "density" | "appendIcon" | "className"
> {
  /** A chave do status no mapa (padrão mesclado com `statuses`). */
  status: string;
  /**
   * Mapa próprio, mesclado sobre o padrão: chave nova estende, chave padrão
   * sobrescreve. Status fora do mapa resultante lança erro.
   */
  statuses?: StatusMap;
  /**
   * Carimbo: caixa alta, fio em volta e letra menor, como o carimbo de uma
   * etapa num formulário de papel. Para o estado de um pedido; sem ele, um
   * selo discreto para atributos.
   */
  stamp?: boolean;
}

/**
 * Preset do `Chip` para estado: ícone e rótulo vindos de um mapa status →
 * cor, ícone e rótulo. O kit traz um mapa padrão genérico (`DefaultStatus`,
 * rótulos nas mensagens do kit); a tela estende ou sobrescreve com
 * `statuses`.
 *
 * Como no `Chip`, o rótulo cresce numa linha e, sem espaço, quebra quantas
 * linhas precisar, trocando a pílula por cantos de cartão; nunca é cortado
 * (sem limite de linhas). Numa linha flex ao lado de texto que pode truncar,
 * passe `shrink-0` para o texto vizinho ceder espaço.
 */
export function StatusBadge({
  status,
  statuses,
  stamp = false,
  variant,
  density = "compact",
  appendIcon,
  className,
}: StatusBadgeProps) {
  const { messages } = useKit();
  const map: StatusMap = { ...defaultStatuses(messages), ...statuses };
  // Valor desconhecido falha explícito: o mapa é a fonte de todo status
  // possível. `hasOwn` evita que "toString" e afins passem pelo protótipo.
  const definition = Object.hasOwn(map, status) ? map[status] : undefined;
  if (!definition) throw new Error(`StatusBadge: status "${status}" fora do mapa de statuses.`);
  return (
    <Chip
      variant={variant}
      color={definition.color}
      density={density}
      prependIcon={definition.icon}
      appendIcon={appendIcon}
      className={cn(
        // Fio de 1px na cor da tinta do estado: o contorno do carimbo.
        stamp ? "border-current/60 text-caption uppercase" : "text-meta font-medium",
        className,
      )}
    >
      {definition.label}
    </Chip>
  );
}
