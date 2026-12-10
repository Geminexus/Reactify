/** O código de uma música num sistema: o número na máquina e o pacote. */
export interface SongCode {
  code: string;
  pack?: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  /** Quantas vezes foi cantada. */
  plays: number;
  /** Duração, em segundos. */
  duration: number;
  /** Matiz da capa gerada enquanto não há imagem. */
  hue: number;
  coverUrl?: string;
  /** O código em cada sistema (`raf`, `karaoke`, `sustenido`); ausente quando não há. */
  codes: Partial<Record<string, SongCode>>;
}
