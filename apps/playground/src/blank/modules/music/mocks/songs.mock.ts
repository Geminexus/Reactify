import type MockAdapter from "axios-mock-adapter";

import type { Song } from "../types";

const songs: Song[] = [
  {
    id: "s1",
    title: "In the End",
    artist: "Linkin Park",
    album: "Hybrid Theory",
    plays: 18420,
    duration: 216,
    hue: 215,
    codes: {
      raf: { code: "1010", pack: "15B" },
      karaoke: { code: "100231", pack: "LI-01A" },
      sustenido: { code: "4045" },
    },
  },
  {
    id: "s9",
    title: "Bohemian Rhapsody",
    artist: "Queen",
    album: "A Night at the Opera",
    plays: 17210,
    duration: 355,
    hue: 8,
    codes: {
      raf: { code: "1002", pack: "01A" },
      karaoke: { code: "100066", pack: "QU-01A" },
      sustenido: { code: "4001" },
    },
  },
  {
    id: "s7",
    title: "Pais e Filhos",
    artist: "Legião Urbana",
    album: "As Quatro Estações",
    plays: 15980,
    duration: 306,
    hue: 20,
    codes: {
      raf: { code: "1548", pack: "12C" },
      karaoke: { code: "100902", pack: "LE-01A" },
      sustenido: { code: "3305" },
    },
  },
  {
    id: "s6",
    title: "Faroeste Caboclo",
    artist: "Legião Urbana",
    album: "Que País É Este",
    plays: 13400,
    duration: 549,
    hue: 350,
    codes: { raf: { code: "1544", pack: "12C" }, sustenido: { code: "3302" } },
  },
  {
    id: "s11",
    title: "Billie Jean",
    artist: "Michael Jackson",
    album: "Thriller",
    plays: 11960,
    duration: 294,
    hue: 300,
    codes: { raf: { code: "3380", pack: "21A" }, karaoke: { code: "100415", pack: "PO-01C" } },
  },
  {
    id: "s3",
    title: "Numb",
    artist: "Linkin Park",
    album: "Meteora",
    plays: 10830,
    duration: 187,
    hue: 235,
    codes: {
      raf: { code: "1220", pack: "16A" },
      karaoke: { code: "100588", pack: "LI-02A" },
      sustenido: { code: "4102" },
    },
  },
];

/** As respostas do backend de músicas enquanto ele não existe. */
export function mockSongs(mock: MockAdapter): void {
  mock.onGet("/songs/top").reply(200, songs);
}
