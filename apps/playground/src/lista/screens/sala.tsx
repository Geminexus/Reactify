import { useState, type ReactElement } from "react";

import {
  Alert,
  Avatar,
  AvatarGroup,
  Button,
  Card,
  Chip,
  confirm,
  Dialog,
  List,
  ListItem,
  ListItemActions,
  ListItemDescription,
  ListItemMeta,
  ListItemPosition,
  ListItemStatus,
  ListItemTitle,
  Page,
  SearchField,
  SplitLayout,
  Stack,
  TextField,
  toast,
  useFormat,
} from "@geminexus/reactify";

import { queue as initialQueue, room, songById, songs, type QueueEntry } from "../data";
import { Icon } from "../icons";
import { FavoriteButton, SongCover } from "../song-parts";

/** Entrada pelo QR: o nome na fila e o "Entrar na sala". */
function EntryForm({
  account,
  onEnter,
}: {
  account?: string;
  onEnter: (name: string) => void;
}): ReactElement {
  const [name, setName] = useState<string | undefined>(account);
  const { formatPlural } = useFormat();
  return (
    // Coluna estreita e centrada. O canvas usa 520 px; o `narrow` do kit dá
    // cerca de 768 px, e não há largura menor (lacuna anotada).
    <Page
      width="narrow"
      title="Sala de festa"
      // Sobretítulo acima do cabeçalho: o `slots.header` com o padrão do kit.
      slots={{
        header: ({ renderDefault }) => (
          <Stack gap="xs">
            <span className="text-label">Você escaneou o QR da TV</span>
            {renderDefault()}
          </Stack>
        ),
      }}
      description="Peça músicas pelo celular e acompanhe a fila. A máquina continua tocando por ordem de chegada."
    >
      <Stack gap="lg">
        <Card
          title={<span className="text-heading">{room.bar}</span>}
          subtitle={room.address}
          headerActions={
            <Chip variant="tonal" color="primary" size="md">
              Sala aberta
            </Chip>
          }
        >
          <Stack direction="horizontal" gap="lg">
            {/* Lacuna: não há par rótulo/valor em texto (lista de descrição). */}
            <Stack gap="none">
              <span className="text-label">Máquina</span>
              <span className="text-title">{room.machine}</span>
            </Stack>
            {/* Os dois pares no mesmo papel: rótulo em `text-label`, valor em `text-title`. */}
            <Stack gap="none">
              <span className="text-label">Na sala agora</span>
              <span className="text-title">
                {formatPlural(room.people.length, { one: "# pessoa", other: "# pessoas" })}
              </span>
            </Stack>
          </Stack>
        </Card>
        {account ? (
          <ListItem
            media={<Avatar name={account} />}
            title={`Você entra como ${account}`}
            description="O nome do seu perfil aparece ao lado das músicas que você pedir."
          />
        ) : (
          <TextField
            label="Seu nome na fila"
            placeholder="Como o pessoal te chama"
            hint="Aparece ao lado das músicas que você colocar na fila."
            value={name}
            onChange={setName}
            counter={20}
          />
        )}
        <Stack gap="sm">
          <Button
            variant="flat"
            color="primary"
            size="lg"
            block
            disabled={name?.trim() ? false : "Escreva o seu nome para entrar"}
            onClick={() => name && onEnter(name.trim())}
          >
            Entrar na sala
          </Button>
          <Button variant="text" size="lg" block href="/">
            Agora não
          </Button>
        </Stack>
      </Stack>
    </Page>
  );
}

/** Escolher a música: busca sublinhada e o catálogo com "Escolher". */
function SongPicker({
  queued,
  onPick,
}: {
  queued: ReadonlySet<string>;
  onPick: (songId: string) => void;
}): ReactElement {
  const [query, setQuery] = useState<string | undefined>();
  const text = (query ?? "").toLowerCase();
  const items = songs.filter(
    (s) => !text || `${s.title} ${s.artist} ${s.codes.raf}`.toLowerCase().includes(text),
  );
  return (
    <Dialog
      trigger={
        <Button variant="flat" color="primary" size="lg" prependIcon={<Icon name="plus" />}>
          Colocar minha música na fila
        </Button>
      }
      title="Qual você vai cantar?"
      description="Entra no fim da fila."
      size="lg"
    >
      {({ close }) => (
        <Stack gap="md">
          <SearchField
            label="Buscar música para colocar na fila"
            placeholder="Título, artista ou código"
            variant="underlined"
            value={query}
            onChange={(value) => setQuery(value ?? undefined)}
          />
          <List
            label="Catálogo"
            items={items}
            getItemId={(s) => s.id}
            empty={{
              title: "Nada encontrado",
              description: "Confira o código mostrado na TV da máquina.",
            }}
            renderItem={(s) => {
              const inQueue = queued.has(s.id);
              return (
                <ListItem
                  title={s.title}
                  description={`${s.artist} · código ${s.codes.raf}`}
                  cover={<SongCover hue={s.hue} />}
                  actions={
                    <Button
                      variant={inQueue ? "outlined" : "flat"}
                      color={inQueue ? "neutral" : "primary"}
                      disabled={inQueue ? "Esta música já está na fila" : false}
                      aria-label={`Escolher ${s.title} e colocar na fila`}
                      onClick={() => {
                        onPick(s.id);
                        close();
                      }}
                    >
                      {inQueue ? "Na fila" : "Escolher"}
                    </Button>
                  }
                />
              );
            }}
          />
        </Stack>
      )}
    </Dialog>
  );
}

function QueueStatus({ entry }: { entry: QueueEntry }): ReactElement {
  if (entry.refused)
    return (
      <Chip variant="tonal" color="danger" size="md">
        {entry.refused}
      </Chip>
    );
  if (entry.mine)
    return (
      <Chip variant="flat" color="primary" size="md">
        Sua
      </Chip>
    );
  return (
    <Chip variant="tonal" size="md">
      Na fila
    </Chip>
  );
}

function QueueList({ entries }: { entries: ReadonlyArray<QueueEntry> }): ReactElement {
  const { formatPlural } = useFormat();
  const waiting = entries.filter((e) => !e.refused).length;
  return (
    <Stack gap="sm">
      <Stack direction="horizontal" justify="between" align="center">
        <h2>Fila</h2>
        <small>
          {formatPlural(waiting, { 0: "fila vazia", one: "# na fila", other: "# na fila" })}
        </small>
      </Stack>
      <List
        label="Fila"
        items={entries}
        ordered
        getItemId={(e) => e.id}
        empty={{ title: "A fila está vazia", description: "Seja o primeiro a entrar na fila." }}
        renderItem={(entry) => {
          const song = songById(entry.songId);
          return (
            <ListItem textValue={song.title} selected={entry.mine}>
              <ListItemPosition />
              <ListItemTitle>{song.title}</ListItemTitle>
              <ListItemDescription>{`${song.artist} · ${entry.who}`}</ListItemDescription>
              <ListItemStatus>
                <QueueStatus entry={entry} />
              </ListItemStatus>
              <ListItemMeta>
                <small>{entry.refused ? "não entrou" : `~${entry.etaMin} min`}</small>
              </ListItemMeta>
              {entry.refused ? null : (
                <ListItemActions>
                  <FavoriteButton song={song} />
                </ListItemActions>
              )}
            </ListItem>
          );
        }}
      />
    </Stack>
  );
}

function Room({ guest, onLeave }: { guest: string; onLeave: () => void }): ReactElement {
  const [entries, setEntries] = useState<ReadonlyArray<QueueEntry>>(initialQueue);
  const [bell, setBell] = useState(false);
  const [turn, setTurn] = useState<"none" | "next" | "now">("none");
  const { formatPlural } = useFormat();
  const now = songById(room.nowPlaying.songId);
  const queued = new Set(entries.map((e) => e.songId));
  const mine = entries.filter((e) => e.mine && !e.refused);

  return (
    <Page
      title={room.bar}
      description={`Sala aberta · ${formatPlural(room.people.length, { one: "# pessoa", other: "# pessoas" })}`}
      actions={[
        {
          id: "bell",
          label: bell ? "Desligar avisos da vez" : "Ligar avisos da vez",
          icon: <Icon name="bell" />,
          onSelect: () => {
            setBell(!bell);
            toast(bell ? "Avisos da vez desligados" : "Avisos da vez ligados");
          },
        },
        {
          id: "leave",
          label: "Sair",
          icon: <Icon name="logout" />,
          onSelect: onLeave,
          confirm: { title: "Sair da sala?", description: "Seus pedidos continuam na fila." },
        },
      ]}
    >
      <SplitLayout
        aside={<QueueList entries={entries} />}
        asideLabel="Fila"
        asideWidth="30rem"
        stackBelow="lg"
      >
        <Stack gap="lg">
          {turn === "next" ? (
            <Alert
              tone="info"
              title="Você é o próximo"
              actions={
                <Button variant="text" onClick={() => setTurn("none")}>
                  Entendi
                </Button>
              }
            >
              Fique perto da TV: a próxima música é a sua.
            </Alert>
          ) : null}
          {turn === "now" ? (
            <Alert
              tone="success"
              title="É a sua vez!"
              actions={
                <>
                  <Button variant="flat" color="primary" onClick={() => setTurn("none")}>
                    Vou cantar
                  </Button>
                  <Button
                    variant="text"
                    onClick={async () => {
                      const ok = await confirm({
                        title: "Passar a vez?",
                        description: "O próximo canta agora e a sua música vem logo depois dele.",
                        confirmLabel: "Passar",
                      });
                      if (ok) {
                        setTurn("next");
                        toast("Você passou a vez");
                      }
                    }}
                  >
                    Passar a vez
                  </Button>
                </>
              }
            >
              Vá até o microfone. Sua música já está tocando.
            </Alert>
          ) : null}
          <Card
            layout="horizontal"
            media={<SongCover hue={now.hue} size="xl" />}
            title={now.title}
            subtitle={`${now.artist} · ${room.nowPlaying.who}`}
            headerActions={<FavoriteButton song={now} />}
          >
            <span className="text-label">Tocando agora</span>
          </Card>
          <Card
            title={
              <span className="text-heading">
                {mine.length ? "Você está na fila" : "Você ainda não pediu"}
              </span>
            }
            subtitle={
              mine.length
                ? formatPlural(mine.length, {
                    one: "# música sua na fila",
                    other: "# músicas suas na fila",
                  })
                : "Escolha uma música pelo título, artista ou código."
            }
            actions={
              <SongPicker
                queued={queued}
                onPick={(songId) => {
                  setEntries([
                    ...entries,
                    { id: `q${entries.length + 1}`, songId, who: guest, mine: true, etaMin: 20 },
                  ]);
                  toast.success(`${songById(songId).title} entrou na fila`);
                }}
              />
            }
          >
            <AvatarGroup label="Na sala agora" max={5} size="sm">
              {room.people.map((p) => (
                <Avatar key={p} name={p} />
              ))}
            </AvatarGroup>
          </Card>
          <Button variant="text" onClick={() => setTurn(turn === "next" ? "now" : "next")}>
            Simular a minha vez
          </Button>
        </Stack>
      </SplitLayout>
    </Page>
  );
}

export function SalaScreen({ account }: { account?: string }): ReactElement {
  const [guest, setGuest] = useState<string | null>(null);
  if (!guest) return <EntryForm account={account} onEnter={setGuest} />;
  return <Room guest={guest} onLeave={() => setGuest(null)} />;
}
