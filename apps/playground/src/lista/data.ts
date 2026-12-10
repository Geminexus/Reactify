// Dados de exemplo das telas de prova (domínio do canvas: músicas e karaokê).
// Ficam no app; o kit não conhece nada disto.

export type CodeSystem = "raf" | "karaoke" | "sustenido";

export const codeSystems: ReadonlyArray<{ id: CodeSystem; label: string; sub: string }> = [
  { id: "raf", label: "RAF", sub: "Códigos de 4 dígitos, o mais comum nos bares" },
  { id: "karaoke", label: "Karaokê", sub: "Códigos de 5 dígitos" },
  { id: "sustenido", label: "Sustenido", sub: "Códigos com letra e número" },
];

export interface Song {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string;
  genre: string;
  plays: number;
  durationMs: number;
  codes: Record<CodeSystem, string>;
  pack: string;
  tag?: string;
  /** Matiz da capa gerada (não há foto). */
  hue: number;
}

const song = (
  id: string,
  title: string,
  artist: string,
  artistId: string,
  album: string,
  genre: string,
  plays: number,
  minutes: number,
  raf: string,
  pack: string,
  hue: number,
  tag?: string,
): Song => ({
  id,
  title,
  artist,
  artistId,
  album,
  genre,
  plays,
  durationMs: minutes * 60_000,
  codes: { raf, karaoke: `1${raf}`, sustenido: `S${raf.slice(0, 3)}` },
  pack,
  tag,
  hue,
});

export const songs: ReadonlyArray<Song> = [
  song(
    "s1",
    "Evidências",
    "Chitãozinho & Xororó",
    "a2",
    "Cowboy do Asfalto",
    "Sertanejo",
    24_810,
    4.6,
    "2231",
    "15B",
    32,
  ),
  song(
    "s2",
    "In the End",
    "Linkin Park",
    "a1",
    "Hybrid Theory",
    "Rock",
    18_420,
    3.6,
    "1010",
    "15B",
    215,
  ),
  song(
    "s3",
    "Bohemian Rhapsody",
    "Queen",
    "a3",
    "A Night at the Opera",
    "Rock",
    15_900,
    5.9,
    "1188",
    "12A",
    262,
    "Ao vivo",
  ),
  song(
    "s4",
    "Pais e Filhos",
    "Legião Urbana",
    "a4",
    "As Quatro Estações",
    "Rock nacional",
    12_305,
    5.1,
    "2470",
    "16",
    140,
  ),
  song("s5", "Numb", "Linkin Park", "a1", "Meteora", "Rock", 11_770, 3.1, "1090", "15B", 200),
  song(
    "s6",
    "Ai Se Eu Te Pego",
    "Michel Teló",
    "a5",
    "Na Balada",
    "Sertanejo",
    9_840,
    2.8,
    "2911",
    "17",
    48,
  ),
  song(
    "s7",
    "Sweet Child O' Mine",
    "Guns N' Roses",
    "a6",
    "Appetite for Destruction",
    "Rock",
    8_002,
    5.6,
    "1340",
    "12A",
    8,
  ),
  song(
    "s8",
    "Garota de Ipanema",
    "Tom Jobim",
    "a7",
    "Getz/Gilberto",
    "MPB",
    6_115,
    5.3,
    "2015",
    "14",
    180,
  ),
  song(
    "s9",
    "Tempo Perdido",
    "Legião Urbana",
    "a4",
    "Dois",
    "Rock nacional",
    5_930,
    5,
    "2468",
    "16",
    150,
  ),
  song(
    "s10",
    "Shallow",
    "Lady Gaga & Bradley Cooper",
    "a8",
    "A Star Is Born",
    "Pop",
    5_210,
    3.6,
    "3120",
    "18",
    320,
  ),
];

export interface Artist {
  id: string;
  name: string;
  songs: number;
  plays: number;
  hue: number;
}

export const artists: ReadonlyArray<Artist> = [
  { id: "a1", name: "Linkin Park", songs: 42, plays: 61_200, hue: 215 },
  { id: "a2", name: "Chitãozinho & Xororó", songs: 88, plays: 54_100, hue: 32 },
  { id: "a3", name: "Queen", songs: 37, plays: 40_870, hue: 262 },
  { id: "a4", name: "Legião Urbana", songs: 51, plays: 38_300, hue: 140 },
  { id: "a5", name: "Michel Teló", songs: 19, plays: 12_400, hue: 48 },
  { id: "a6", name: "Guns N' Roses", songs: 24, plays: 11_050, hue: 8 },
  { id: "a7", name: "Tom Jobim", songs: 63, plays: 9_800, hue: 180 },
  { id: "a8", name: "Lady Gaga", songs: 15, plays: 7_600, hue: 320 },
];

export interface Album {
  id: string;
  title: string;
  artist: string;
  year: number;
  hue: number;
}

export const albums: ReadonlyArray<Album> = [
  { id: "b1", title: "Hybrid Theory", artist: "Linkin Park", year: 2000, hue: 215 },
  { id: "b2", title: "A Night at the Opera", artist: "Queen", year: 1975, hue: 262 },
  { id: "b3", title: "As Quatro Estações", artist: "Legião Urbana", year: 1989, hue: 140 },
  { id: "b4", title: "Cowboy do Asfalto", artist: "Chitãozinho & Xororó", year: 1990, hue: 32 },
  { id: "b5", title: "Appetite for Destruction", artist: "Guns N' Roses", year: 1987, hue: 8 },
  { id: "b6", title: "Getz/Gilberto", artist: "Tom Jobim", year: 1964, hue: 180 },
];

export const genres: ReadonlyArray<string> = [
  "Todos",
  "Rock",
  "Sertanejo",
  "Rock nacional",
  "MPB",
  "Pop",
  "Pagode",
  "Forró",
];

/** Cor do avatar a partir do matiz (cor CSS livre aceita pelo `color`). */
export function hueColor(hue: number): `hsl(${string}` {
  return `hsl(${hue} 58% 66%)`;
}

// ── Sala de festa ──────────────────────────────────────────────────────────

export interface QueueEntry {
  id: string;
  songId: string;
  who: string;
  mine?: boolean;
  refused?: string;
  etaMin: number;
}

export const room = {
  bar: "Bar do Palco",
  address: "Rua das Flores, 120 · Centro",
  machine: "Palco 1",
  people: [
    "Marcos",
    "Carla",
    "Beto",
    "Ana Paula",
    "Rafael",
    "Júlia",
    "Diego",
    "Lia",
    "Tânia",
    "Igor",
    "Nina",
    "Caio",
  ],
  nowPlaying: { songId: "s3", who: "Marcos" },
};

export const queue: ReadonlyArray<QueueEntry> = [
  { id: "q1", songId: "s1", who: "Carla", etaMin: 3 },
  { id: "q2", songId: "s5", who: "Você", mine: true, etaMin: 8 },
  { id: "q3", songId: "s4", who: "Beto", etaMin: 12 },
  { id: "q4", songId: "s8", who: "Ana Paula", etaMin: 17 },
  { id: "q5", songId: "s7", who: "Rafael", refused: "Fora do horário", etaMin: 0 },
];

// ── Administração ──────────────────────────────────────────────────────────

export type PersonStatus = "active" | "pending" | "disabled";

export interface Person {
  id: string;
  name: string;
  email: string;
  status: PersonStatus;
  roles: ReadonlyArray<string>;
  lastSeen: string;
}

export const people: ReadonlyArray<Person> = [
  {
    id: "u1",
    name: "Marina Souza",
    email: "marina@exemplo.com",
    status: "active",
    roles: ["Administrador da plataforma"],
    lastSeen: "hoje, 19:02",
  },
  {
    id: "u2",
    name: "Carlos Lima",
    email: "carlos@exemplo.com",
    status: "active",
    roles: ["Dono da casa"],
    lastSeen: "hoje, 18:40",
  },
  {
    id: "u3",
    name: "Joana Reis",
    email: "joana@exemplo.com",
    status: "active",
    roles: ["Gerente de bar"],
    lastSeen: "ontem, 22:10",
  },
  {
    id: "u4",
    name: "Pedro Alves",
    email: "pedro@exemplo.com",
    status: "pending",
    roles: [],
    lastSeen: "nunca",
  },
  {
    id: "u5",
    name: "Renata Dias",
    email: "renata@exemplo.com",
    status: "disabled",
    roles: ["Operador"],
    lastSeen: "há 3 meses",
  },
  {
    id: "u6",
    name: "Tiago Melo",
    email: "tiago@exemplo.com",
    status: "pending",
    roles: [],
    lastSeen: "nunca",
  },
  {
    id: "u7",
    name: "Beatriz Nunes",
    email: "bia@exemplo.com",
    status: "active",
    roles: ["Caixa"],
    lastSeen: "hoje, 12:15",
  },
];

export const roles: ReadonlyArray<string> = [
  "Administrador da plataforma",
  "Dono da casa",
  "Gerente de bar",
  "Operador",
  "Caixa",
];

export interface Machine {
  id: string;
  name: string;
  bar: string;
  online: boolean;
  party: boolean;
  device: string;
  seen: string;
}

export const machines: ReadonlyArray<Machine> = [
  {
    id: "m1",
    name: "Palco 1",
    bar: "Bar do Palco",
    online: true,
    party: true,
    device: "TV Samsung · app 0.31",
    seen: "agora",
  },
  {
    id: "m2",
    name: "Palco 2",
    bar: "Bar do Palco",
    online: false,
    party: false,
    device: "TV LG · app 0.26",
    seen: "hoje, 13:12",
  },
  {
    id: "m3",
    name: "Praça 1",
    bar: "Karaokê da Praça",
    online: true,
    party: false,
    device: "TV Samsung · app 0.31",
    seen: "agora",
  },
  { id: "m4", name: "Festa 1", bar: "", online: false, party: false, device: "", seen: "nunca" },
  {
    id: "m5",
    name: "Microfone 1",
    bar: "Casa do Microfone",
    online: true,
    party: true,
    device: "TV TCL · app 0.31",
    seen: "agora",
  },
];

export const bars: ReadonlyArray<string> = [
  "Bar do Palco",
  "Karaokê da Praça",
  "Casa do Microfone",
];

export function songById(id: string): Song {
  const found = songs.find((s) => s.id === id);
  if (!found) throw new Error(`Música desconhecida: ${id}`);
  return found;
}

// ── Permissões, papéis, casas e pacotes (Administração) ────────────────────

export type Level = "global" | "tenant" | "establishment";

export const levelLabel: Record<Level, string> = {
  global: "Plataforma",
  tenant: "Casa",
  establishment: "Bar",
};

export interface Permission {
  code: string;
  label: string;
  description: string;
  /** Níveis onde cabe: g = plataforma, t = casa, e = bar. */
  levels: string;
}

export const permissionGroups: ReadonlyArray<{
  id: string;
  label: string;
  items: ReadonlyArray<Permission>;
}> = [
  {
    id: "plataforma",
    label: "Plataforma",
    items: [
      {
        code: "user:read",
        label: "Ver contas",
        description: "Lista e abre as contas das pessoas",
        levels: "g",
      },
      {
        code: "user:manage",
        label: "Gerir contas",
        description: "Criar, editar, desativar e convidar",
        levels: "g",
      },
      {
        code: "tenant:create",
        label: "Criar casas",
        description: "Cadastrar uma casa nova",
        levels: "g",
      },
      {
        code: "branding:update",
        label: "Mudar a marca",
        description: "Nome e cores da casa",
        levels: "gt",
      },
    ],
  },
  {
    id: "equipe",
    label: "Equipe e acessos",
    items: [
      {
        code: "member:manage",
        label: "Gerir equipe",
        description: "Dar e tirar papéis de pessoas",
        levels: "gte",
      },
      {
        code: "role:manage",
        label: "Gerir papéis",
        description: "Criar e editar papéis",
        levels: "gte",
      },
      {
        code: "grant:manage",
        label: "Gerir concessões",
        description: "Repassar permissões da casa para os bares",
        levels: "gt",
      },
    ],
  },
  {
    id: "maquinas",
    label: "Máquinas",
    items: [
      {
        code: "machine:read",
        label: "Ver máquinas",
        description: "Situação, fila e histórico",
        levels: "gte",
      },
      {
        code: "machine:pair",
        label: "Parear e mover máquinas",
        description: "Cadastrar, renomear, trocar de bar e desconectar",
        levels: "gte",
      },
      {
        code: "machine:credit",
        label: "Dar crédito",
        description: "Lançar crédito na máquina",
        levels: "gte",
      },
      {
        code: "machine:courtesy",
        label: "Dar cortesia",
        description: "Crédito grátis, com motivo",
        levels: "gte",
      },
      {
        code: "machine:queue-manage",
        label: "Reordenar e tirar da fila",
        description: "Mudar a ordem ou remover músicas",
        levels: "gte",
      },
    ],
  },
];

export interface Role {
  id: string;
  name: string;
  level: Level;
  owner: string;
  system?: boolean;
  perms: ReadonlyArray<string>;
}

export const roleList: ReadonlyArray<Role> = [
  {
    id: "r0",
    name: "Administrador da plataforma",
    level: "global",
    owner: "Plataforma",
    system: true,
    perms: ["*"],
  },
  {
    id: "r1",
    name: "Dono da casa",
    level: "tenant",
    owner: "Plataforma",
    perms: [
      "member:manage",
      "role:manage",
      "grant:manage",
      "branding:update",
      "machine:read",
      "machine:pair",
      "machine:credit",
      "machine:courtesy",
      "machine:queue-manage",
    ],
  },
  {
    id: "r2",
    name: "Gerente de bar",
    level: "establishment",
    owner: "Plataforma",
    perms: [
      "member:manage",
      "machine:read",
      "machine:credit",
      "machine:courtesy",
      "machine:queue-manage",
    ],
  },
  {
    id: "r3",
    name: "Operador",
    level: "establishment",
    owner: "Casa Palco",
    perms: ["machine:read", "machine:queue-manage"],
  },
  {
    id: "r4",
    name: "Caixa",
    level: "establishment",
    owner: "Bar do Palco",
    perms: ["machine:read", "machine:credit"],
  },
];

export interface Tenant {
  id: string;
  name: string;
  domain: string;
  systems: ReadonlyArray<CodeSystem>;
  color: `#${string}`;
  bars: number;
  grants: ReadonlyArray<string>;
}

export const tenants: ReadonlyArray<Tenant> = [
  {
    id: "t1",
    name: "Casa Palco",
    domain: "palco.listademusicas.com.br",
    systems: ["raf", "karaoke", "sustenido"],
    color: "#0147cd",
    bars: 2,
    grants: [
      "member:manage",
      "role:manage",
      "grant:manage",
      "branding:update",
      "machine:read",
      "machine:pair",
      "machine:credit",
      "machine:courtesy",
      "machine:queue-manage",
    ],
  },
  {
    id: "t2",
    name: "Rede Microfone",
    domain: "microfone.listademusicas.com.br",
    systems: ["raf"],
    color: "#7A3FD1",
    bars: 1,
    grants: ["member:manage", "machine:read", "machine:credit", "machine:courtesy"],
  },
];

export const packages: ReadonlyArray<{
  id: string;
  name: string;
  isDefault?: boolean;
  perms: ReadonlyArray<string>;
}> = [
  { id: "p1", name: "Padrão", isDefault: true, perms: ["machine:read", "machine:credit"] },
  {
    id: "p2",
    name: "Equipe do bar",
    perms: [
      "machine:read",
      "machine:credit",
      "machine:courtesy",
      "machine:queue-manage",
      "member:manage",
    ],
  },
  { id: "p3", name: "Só leitura", perms: ["machine:read"] },
];

export const brandSwatches: ReadonlyArray<{ id: string; label: string; color: `#${string}` }> = [
  { id: "azul", label: "Azul", color: "#0147cd" },
  { id: "roxo", label: "Roxo", color: "#7A3FD1" },
  { id: "verde", label: "Verde", color: "#0E7C66" },
  { id: "laranja", label: "Laranja", color: "#C46A1A" },
  { id: "vermelho", label: "Vermelho", color: "#B3263B" },
];
