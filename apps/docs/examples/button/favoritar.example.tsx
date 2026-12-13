import { Button } from "@geminexus/reactify";
import { HeartIcon } from "lucide-react";

export default function FavoritarProduto() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-lg border border-border bg-card px-4 py-2">
      <div className="min-w-0 flex-1">
        <p className="m-0 font-semibold">Cafeteira italiana, 6 xícaras</p>
        <p className="m-0 text-meta text-muted-foreground">14 unidades no estoque</p>
      </div>
      {/* #region favoritar */}
      <Button
        size="icon"
        variant="text"
        color="primary"
        aria-label="Favoritar produto"
        defaultPressed={false}
        pressedIcon={<HeartIcon fill="currentColor" aria-hidden />}
        feedback={{ haptic: "tap", animation: "pop" }}
        slots={{
          // Um anel que se expande uma vez a cada vez que o produto vira favorito.
          feedbackEffect: ({ reducedMotion, done }) =>
            reducedMotion ? null : (
              <span
                onAnimationEnd={done}
                className="absolute inset-1 animate-ping rounded-full border-2 border-current [animation-iteration-count:1]"
              />
            ),
        }}
      >
        <HeartIcon aria-hidden />
      </Button>
      {/* #endregion */}
    </div>
  );
}
