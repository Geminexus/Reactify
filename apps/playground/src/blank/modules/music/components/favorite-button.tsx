import type { ReactElement } from "react";

import { Button } from "@geminexus/reactify";

import { Icon } from "../../../core/ui/icon";
import { toggleFavorite, useIsFavorite } from "../favorites/favorites-store";

/**
 * Favoritar ou desfavoritar: o coração cheio quando é favorita. Lê e muda o
 * próprio estado pelo store: tocar renderiza só este botão.
 */
export function FavoriteButton({ songId, title }: { songId: string; title: string }): ReactElement {
  const active = useIsFavorite(songId);
  return (
    <Button
      variant="text"
      size="icon"
      aria-label={`Favoritar ${title}`}
      aria-pressed={active}
      onClick={() => toggleFavorite(songId)}
      className={active ? "text-primary-outline" : "text-muted-foreground"}
    >
      <Icon name="favorites" filled={active} />
    </Button>
  );
}
