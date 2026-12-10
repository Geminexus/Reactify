import type { ReactElement } from "react";

// Os ícones do app (traço de 24px). O kit os desenha com 16px (`size-4`); o
// `size-*` explícito vence e os deixa com 19px antes da escala (20px com ela),
// como o protótipo.
const paths = {
  home: "M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
  artists:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  genres: "M4 9h16M4 15h16M10 3 8 21M16 3l-2 18",
  explore: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  venues:
    "M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12ZM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  partyRoom:
    "M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h-2zM19 15h2v2h-2zM15 19h2v2h-2zM19 19h2v2h-2z",
  favorites:
    "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
  profile: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  chevronLeft: "m15 18-6-6 6-6",
  plus: "M12 5v14M5 12h14",
  undo: "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11",
  chevronDown: "m6 9 6 6 6-6",
} as const;

export type IconName = keyof typeof paths;

/**
 * Com `filled`, o ícone sai preenchido (o ativo do menu): as formas fechadas
 * ganham o preenchimento, o furo (o alfinete) fica vazado e o traço engrossa
 * nos ícones só de linha (o #).
 */
export function Icon({ name, filled = false }: { name: IconName; filled?: boolean }): ReactElement {
  return (
    <svg
      aria-hidden="true"
      className="size-[calc(var(--spacing)*4.75)]"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      fillRule="evenodd"
      stroke="currentColor"
      strokeWidth={filled && name === "genres" ? 3 : 2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
