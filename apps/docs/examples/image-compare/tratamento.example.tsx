import { ImageCompare } from "@geminexus/reactify";

import { productPhoto } from "./photos";

export default function Tratamento() {
  return (
    <ImageCompare
      before={productPhoto.before}
      after={productPhoto.after}
      aspect="video"
      rounded="xl"
      className="w-full max-w-xl"
    />
  );
}
