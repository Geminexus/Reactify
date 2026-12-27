import { Grid } from "@geminexus/reactify";

const shelves = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3", "D1", "D2", "D3"];

export default function GridGap() {
  return (
    // 8px entre as colunas e 24px entre as linhas: as prateleiras leem por fileira.
    <Grid minItemWidth={5} gap={{ x: "sm", y: "lg" }} className="w-full">
      {shelves.map((shelf) => (
        <div
          key={shelf}
          className="rounded-md bg-muted px-3 py-2 text-center text-ui font-semibold tabular-nums"
        >
          {shelf}
        </div>
      ))}
    </Grid>
  );
}
