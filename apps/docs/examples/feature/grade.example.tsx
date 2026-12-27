import { Feature, Grid } from "@geminexus/reactify";

import { features } from "./recursos";

export default function FeatureGrid() {
  return (
    // #region grade
    <Grid minItemWidth={15} maxColumns={3} gap="lg" className="w-full">
      {features.map((feature) => (
        <Feature key={feature.title} {...feature} />
      ))}
    </Grid>
    // #endregion
  );
}
