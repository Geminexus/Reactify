import { Grid } from "@geminexus/reactify";

const categories = ["Cozinha", "Iluminação", "Viagem", "Papelaria", "Áudio", "Jardim"];

function Tiles() {
  return categories.map((category) => (
    <div
      key={category}
      className="rounded-md border border-border bg-card px-3 py-2 text-ui text-foreground"
    >
      {category}
    </div>
  ));
}

export default function MinItemWidth() {
  return (
    <div className="flex w-full flex-col gap-6">
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">minItemWidth={"{8}"}</p>
        <Grid minItemWidth={8} gap="sm">
          <Tiles />
        </Grid>
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">minItemWidth={"{16}"}</p>
        <Grid minItemWidth={16} gap="sm">
          <Tiles />
        </Grid>
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">minItemWidth="220px"</p>
        <Grid minItemWidth="220px" gap="sm">
          <Tiles />
        </Grid>
      </section>
    </div>
  );
}
