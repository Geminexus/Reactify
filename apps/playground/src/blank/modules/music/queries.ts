import { queryOptions } from "@tanstack/react-query";

import { songRepository } from "./repositories/song-repository";

/** As consultas do módulo de músicas: a chave do cache e a busca, num lugar só. */
export const songQueries = {
  /** As mais cantadas, em ordem. */
  top: () =>
    queryOptions({
      queryKey: ["songs", "top"],
      queryFn: () => songRepository.top(),
    }),
};
