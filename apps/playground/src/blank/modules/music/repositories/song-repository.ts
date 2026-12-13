import { Repository } from "../../../core/http/repository";
import type { Song } from "../types";

class SongRepository extends Repository {
  constructor() {
    super("/songs");
  }

  /** As mais cantadas, em ordem. */
  top(): Promise<Song[]> {
    return this.get("top");
  }
}

export const songRepository = new SongRepository();
