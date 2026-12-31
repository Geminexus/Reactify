import { ImageCompare } from "@geminexus/reactify";

import { stockPlan } from "./photos";

export default function Vertical() {
  return (
    <ImageCompare
      before={stockPlan.before}
      after={stockPlan.after}
      orientation="vertical"
      // A divisa começa mais acima: o depois é o que a pessoa vê primeiro.
      defaultValue={35}
      beforeLabel="Em março"
      afterLabel="Em dezembro"
      aspect="photo"
      rounded="lg"
      className="w-full max-w-md"
    />
  );
}
