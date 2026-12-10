import type { ReactElement } from "react";

import { Button } from "@geminexus/reactify";

import { Icon } from "../../../core/ui/icon";

/** Favoritar ou desfavoritar: o coração cheio quando é favorita. */
export function FavoriteButton({
  title,
  active,
  onToggle,
}: {
  title: string;
  active: boolean;
  onToggle: () => void;
}): ReactElement {
  return (
    <Button
      variant="text"
      size="icon"
      aria-label={`Favoritar ${title}`}
      aria-pressed={active}
      onClick={onToggle}
      className={active ? "text-primary-outline" : "text-muted-foreground"}
    >
      <Icon name="favorites" filled={active} />
    </Button>
  );
}
