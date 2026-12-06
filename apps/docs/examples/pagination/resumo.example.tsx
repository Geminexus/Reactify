import { Pagination } from "@geminexus/reactify";

export default function Summary() {
  return (
    <Pagination
      layout="compact"
      pageCount={14}
      defaultPage={3}
      // #region slot
      slots={{
        summary: ({ page, pageCount }) => (
          <span className="tabular-nums">
            Faturas {(page - 1) * 20 + 1}–{Math.min(page * 20, 271)} de 271 ·{" "}
            <span className="text-muted-foreground">
              página {page}/{pageCount}
            </span>
          </span>
        ),
      }}
      // #endregion
    />
  );
}
