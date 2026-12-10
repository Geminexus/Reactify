import { useState, type ReactElement } from "react";

import {
  Alert,
  AppBar,
  AppShell,
  Avatar,
  BottomNav,
  Breadcrumbs,
  Button,
  Card,
  Chip,
  ChipGroup,
  Col,
  confirm,
  Drawer,
  List,
  Metric,
  OtpField,
  Page,
  Popover,
  Row,
  SearchField,
  SelectField,
  Stack,
  SwitchField,
  TextField,
  toast,
  useFormat,
  type ActionConfig,
  type NavConfig,
} from "@geminexus/reactify";

import {
  bars,
  machines as initialMachines,
  people,
  roleList,
  roles,
  type Machine,
  type Person,
} from "../data";
import { AppOnly } from "../app-only";
import {
  AppearanceScreen,
  ClientsScreen,
  GrantsScreen,
  MachineControlScreen,
  RoleScreen,
  RolesScreen,
} from "./admin-sections";
import { Icon } from "../icons";
import { ModeToggle } from "../mode-toggle";
import { navigate } from "../router";

const noEndpoint = "Sem endpoint ainda";

const adminNav: NavConfig = [
  {
    id: "admin",
    label: "Administração",
    items: [
      { id: "pessoas", label: "Pessoas", href: "/admin", exact: true, icon: <Icon name="users" /> },
      { id: "papeis", label: "Papéis", href: "/admin/papeis", icon: <Icon name="shield" /> },
      {
        id: "concessoes",
        label: "Concessões",
        href: "/admin/concessoes",
        icon: <Icon name="key" />,
      },
      {
        id: "clientes",
        label: "Clientes",
        href: "/admin/clientes",
        icon: <Icon name="building" />,
      },
      { id: "maquinas", label: "Máquinas", href: "/admin/maquinas", icon: <Icon name="machine" /> },
      {
        id: "aparencia",
        label: "Aparência",
        href: "/admin/aparencia",
        icon: <Icon name="palette" />,
      },
    ],
  },
  {
    id: "em-breve",
    label: "Em breve",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/admin/dashboard",
        icon: <Icon name="chart" />,
        disabled: noEndpoint,
      },
      {
        id: "bares",
        label: "Bares",
        href: "/admin/bares",
        icon: <Icon name="building" />,
        disabled: noEndpoint,
      },
      {
        id: "auditoria",
        label: "Auditoria",
        href: "/admin/auditoria",
        icon: <Icon name="hash" />,
        disabled: noEndpoint,
      },
    ],
  },
];

// A barra do celular da administração: as quatro seções mais usadas, como no
// canvas; as outras ficam no "Mais", que abre a drawer.
const adminMobileNav: NavConfig = [
  {
    id: "admin-celular",
    label: "Administração",
    items: [
      {
        id: "pessoas",
        label: "Pessoas",
        href: "/admin",
        exact: true,
        icon: <Icon name="users" />,
        mobile: true,
      },
      {
        id: "papeis",
        label: "Papéis",
        href: "/admin/papeis",
        icon: <Icon name="shield" />,
        mobile: true,
      },
      {
        id: "maquinas",
        label: "Máquinas",
        href: "/admin/maquinas",
        icon: <Icon name="machine" />,
        mobile: true,
      },
      {
        id: "clientes",
        label: "Clientes",
        href: "/admin/clientes",
        icon: <Icon name="building" />,
        mobile: true,
      },
      {
        id: "concessoes",
        label: "Concessões",
        href: "/admin/concessoes",
        icon: <Icon name="key" />,
      },
      {
        id: "aparencia",
        label: "Aparência",
        href: "/admin/aparencia",
        icon: <Icon name="palette" />,
      },
    ],
  },
];

const statusChip: Record<
  Person["status"],
  { label: string; color: "success" | "warning" | "neutral" }
> = {
  active: { label: "Ativa", color: "success" },
  pending: { label: "Convite pendente", color: "warning" },
  disabled: { label: "Desativada", color: "neutral" },
};

const statusOptions = [
  { value: "active", label: "Ativas" },
  { value: "pending", label: "Convite pendente" },
  { value: "disabled", label: "Desativadas" },
];

function personActions(person: Person): ActionConfig[] {
  return [
    {
      id: "resend",
      label: "Reenviar convite",
      show: person.status === "pending",
      onSelect: () => toast("Convite reenviado. O anterior deixa de valer."),
    },
    {
      id: "enable",
      label: "Reativar conta",
      show: person.status === "disabled",
      onSelect: () => toast.success("Conta reativada"),
    },
    {
      id: "disable",
      label: "Desativar conta",
      show: person.status === "active",
      destructive: true,
      confirm: {
        title: `Desativar ${person.name}?`,
        description: "Ela sai de todas as sessões agora e não consegue entrar até você reativar.",
      },
      onSelect: () => toast.warning("Conta desativada"),
    },
  ];
}

function PeopleScreen(): ReactElement {
  const [query, setQuery] = useState<string | undefined>();
  const [status, setStatus] = useState<string[]>([]);
  const [role, setRole] = useState<string[]>([]);
  const text = (query ?? "").toLowerCase();
  const items = people.filter(
    (p) =>
      (!text || `${p.name} ${p.email}`.toLowerCase().includes(text)) &&
      (!status.length || status.includes(p.status)) &&
      (!role.length || p.roles.some((r) => role.includes(r))),
  );
  const activeFilters = status.length + role.length;

  return (
    <Page
      title="Pessoas"
      description="Contas com acesso à administração, com o papel de cada uma."
      primaryAction={{
        id: "new",
        label: "Nova pessoa",
        icon: <Icon name="plus" />,
        onSelect: () => toast("Abre o convite (fora da prova)"),
      }}
    >
      <Stack gap="md">
        <Stack direction="horizontal" gap="sm" align="center">
          <SearchField
            label="Buscar por nome ou e-mail"
            value={query}
            onChange={(v) => setQuery(v ?? undefined)}
          />
          <Popover
            title="Filtros"
            trigger={
              <Button
                variant="tonal"
                color={activeFilters ? "primary" : "neutral"}
                prependIcon={<Icon name="filter" />}
              >
                {/* Lacuna: o Button não tem selo de contagem (`badge`). */}
                {activeFilters ? `Filtros · ${activeFilters}` : "Filtros"}
              </Button>
            }
          >
            {({ close }) => (
              <Stack gap="md">
                <ChipGroup
                  label="Situação"
                  items={statusOptions}
                  value={status}
                  onValueChange={setStatus}
                  multiple
                  filter
                />
                <ChipGroup
                  label="Papel"
                  items={roles.map((r) => ({ value: r, label: r }))}
                  value={role}
                  onValueChange={setRole}
                  multiple
                  filter
                />
                <Stack direction="horizontal" justify="end" gap="sm">
                  <Button
                    variant="text"
                    onClick={() => {
                      setStatus([]);
                      setRole([]);
                    }}
                  >
                    Limpar
                  </Button>
                  <Button variant="flat" color="primary" onClick={close}>
                    Ver {items.length}
                  </Button>
                </Stack>
              </Stack>
            )}
          </Popover>
        </Stack>
        {activeFilters ? (
          <Stack direction="horizontal" gap="sm" wrap>
            {[...status, ...role].map((f) => (
              <Chip
                key={f}
                size="md"
                closable
                closeLabel={`Tirar o filtro ${f}`}
                onClose={() => {
                  setStatus(status.filter((s) => s !== f));
                  setRole(role.filter((r) => r !== f));
                }}
              >
                {statusOptions.find((o) => o.value === f)?.label ?? f}
              </Chip>
            ))}
          </Stack>
        ) : null}
        <Card density="compact">
          <List
            label="Pessoas"
            items={items}
            layout="media"
            mediaFrame="none"
            empty={{
              title: "Ninguém com esse filtro",
              description: "Tire um filtro ou mude a busca.",
            }}
            render={(p) => ({
              id: p.id,
              title: p.name,
              // E-mail e papel numa linha só, como no canvas.
              description: `${p.email} · ${p.roles.length ? p.roles.join(", ") : "sem papel"}`,
              // Marca quadrada arredondada de 56 px (54 px com raio 14 no canvas): a
              // capa na casa da mídia, que recorta com o raio dela. Na cor da marca,
              // que se destaca do grupo tonal.
              cover: <Avatar name={p.name} color="primary" rounded="sm" />,
              status: (
                <Chip variant="tonal" color={statusChip[p.status].color} size="md">
                  {statusChip[p.status].label}
                </Chip>
              ),
              actions: personActions(p),
            })}
          />
        </Card>
      </Stack>
    </Page>
  );
}

function machineState(m: Machine): { label: string; color: "success" | "primary" | "neutral" } {
  if (!m.online) return { label: "Offline", color: "neutral" };
  if (m.party) return { label: "Festa ativa", color: "primary" };
  return { label: "No ar", color: "success" };
}

function MachinesScreen({ items }: { items: ReadonlyArray<Machine> }): ReactElement {
  const [filter, setFilter] = useState<string[]>(["all"]);
  const shown = items.filter(
    (m) => filter[0] === "all" || (filter[0] === "on" ? m.online : !m.online),
  );
  return (
    <Page
      title="Máquinas"
      description="As TVs pareadas, onde ficam e se a sala de festa está aberta."
      primaryAction={{
        id: "pair",
        label: "Parear máquina",
        icon: <Icon name="plus" />,
        href: "/admin/maquinas/parear",
      }}
    >
      <Stack gap="lg">
        {/* Lacuna: não há grade de métricas pronta; a Row/Col dá as colunas. */}
        <Row>
          <Col cols={12} sm={4}>
            <Metric
              label={{ one: "máquina no ar", other: "máquinas no ar" }}
              value={items.filter((m) => m.online).length}
              prependIcon={<Icon name="wifi" />}
            />
          </Col>
          <Col cols={12} sm={4}>
            <Metric
              label={{ 0: "nenhuma festa ativa", one: "festa ativa", other: "festas ativas" }}
              value={items.filter((m) => m.online && m.party).length}
              prependIcon={<Icon name="party" />}
            />
          </Col>
          <Col cols={12} sm={4}>
            <Metric
              label={{ 0: "todas conectadas", one: "sem conexão", other: "sem conexão" }}
              value={items.filter((m) => !m.online).length}
              prependIcon={<Icon name="wifiOff" />}
            />
          </Col>
        </Row>
        <ChipGroup
          label="Conexão"
          items={[
            { value: "all", label: "Todas" },
            { value: "on", label: "No ar" },
            { value: "off", label: "Offline" },
          ]}
          value={filter}
          onValueChange={setFilter}
          mandatory
        />
        <Card density="compact">
          <List
            label="Máquinas"
            items={shown}
            layout="media"
            empty={{ title: "Nenhuma máquina com esse filtro" }}
            render={(m) => {
              const state = machineState(m);
              return {
                id: m.id,
                title: m.name,
                description: `${m.bar || "Sem bar"} · ${m.device || "sem aparelho"}`,
                details: `Visto ${m.seen}`,
                media: <Icon name={m.party && m.online ? "party" : "machine"} />,
                accent: m.online ? (m.party ? "progress" : "success") : undefined,
                status: (
                  <Chip variant="tonal" color={state.color} size="md">
                    {state.label}
                  </Chip>
                ),
                href: `/admin/maquinas/${m.id}`,
              };
            }}
          />
        </Card>
      </Stack>
    </Page>
  );
}

function MachineScreen({
  machine,
  onSave,
}: {
  machine: Machine;
  onSave: (next: Machine) => void;
}): ReactElement {
  const [draft, setDraft] = useState(machine);
  const dirty = draft.name !== machine.name || draft.bar !== machine.bar;
  const partyOn = draft.party && draft.online;
  return (
    <Page
      breadcrumbs={
        <Breadcrumbs
          items={[
            { label: "Máquinas", href: "/admin/maquinas" },
            { label: machine.name, href: `/admin/maquinas/${machine.id}` },
          ]}
        />
      }
      title={`Editar ${machine.name}`}
      primaryAction={{
        id: "control",
        label: "Controle da máquina",
        icon: <Icon name="machine" />,
        href: `/admin/maquinas/${machine.id}/controle`,
      }}
      meta={
        <Stack direction="horizontal" gap="sm" wrap>
          <Chip size="md" prependIcon={<Icon name={machine.online ? "wifi" : "wifiOff"} />}>
            {machine.online ? "No ar" : "Sem conexão"}
          </Chip>
          <Chip size="md" prependIcon={<Icon name="machine" />}>
            {machine.device || "Sem aparelho"}
          </Chip>
        </Stack>
      }
      saveBar={{
        dirty,
        onDiscard: () => setDraft(machine),
        onSave: () => {
          onSave(draft);
          toast.success("Máquina atualizada");
        },
      }}
    >
      <Stack gap="lg">
        <h2>Modo festa</h2>
        <SwitchField
          label="Festa ativa nesta máquina"
          hint={
            machine.online
              ? "Com a sala aberta, o público lê o QR Code e entra na fila desta máquina."
              : "A máquina está sem conexão. Só abre a sala com ela no ar."
          }
          value={partyOn}
          disabled={!machine.online}
          onChange={(on) => {
            const next = { ...draft, party: !!on };
            setDraft(next);
            onSave({ ...machine, party: !!on });
            toast(on ? `Festa aberta em ${machine.name}` : `Sala encerrada em ${machine.name}`);
          }}
        />
        {partyOn ? (
          <>
            <AppOnly icon="qr" name="QR Code da sala">
              Mostre na TV ou imprima. Cada máquina tem o seu.
            </AppOnly>
            <Button
              variant="tonal"
              prependIcon={<Icon name="copy" />}
              onClick={() => toast("Link da sala copiado")}
            >
              Copiar link da sala
            </Button>
          </>
        ) : null}
        <h2>Dados da máquina</h2>
        <TextField
          label="Nome"
          value={draft.name}
          onChange={(name) => setDraft({ ...draft, name: name ?? "" })}
        />
        <SelectField
          label="Fica em"
          options={[{ value: "", label: "Sem bar" }, ...bars.map((b) => ({ value: b, label: b }))]}
          value={draft.bar}
          onChange={(bar) => setDraft({ ...draft, bar: (bar as string | undefined) ?? "" })}
        />
        <h2>Aparelho</h2>
        <Button
          variant="tonal"
          color="danger"
          disabled={machine.device ? false : "Esta máquina não tem aparelho"}
          onClick={async () => {
            const ok = await confirm({
              title: `Desconectar o aparelho de ${machine.name}?`,
              description: "Ela fica sem conexão até você parear de novo.",
              confirmLabel: "Desconectar",
              destructive: true,
            });
            if (ok) toast.warning("Aparelho desconectado");
          }}
        >
          Desconectar aparelho
        </Button>
      </Stack>
    </Page>
  );
}

function PairScreen(): ReactElement {
  const [code, setCode] = useState<string | undefined>();
  return (
    <Page
      title="Parear máquina"
      description="Abra o app na TV da máquina. Ele mostra um código de pareamento."
    >
      <Stack gap="lg">
        <OtpField
          label="Código da TV"
          length={6}
          pattern="alphanumeric"
          value={code}
          onChange={setCode}
        />
        <Button
          variant="flat"
          color="primary"
          disabled={code && code.length === 6 ? false : "Digite as 6 letras e números da TV"}
          onClick={() => {
            toast.success("Pedido encontrado: TV Samsung · app 0.31");
            navigate("/admin/maquinas");
          }}
        >
          Buscar pedido
        </Button>
      </Stack>
    </Page>
  );
}

function NotFound({ title }: { title: string }): ReactElement {
  return (
    <Page title={title}>
      <Alert tone="warning" title="Não encontrado">
        Ele pode ter sido removido. Volte à lista e escolha de novo.
      </Alert>
    </Page>
  );
}

function AdminRoutes({ path }: { path: string }): ReactElement {
  const [machines, setMachines] = useState<ReadonlyArray<Machine>>(initialMachines);
  const parts = path.split("/").filter(Boolean); // ["admin", ...]
  const section = parts[1];
  if (!section) return <PeopleScreen />;
  if (section === "maquinas") {
    const id = parts[2];
    if (!id) return <MachinesScreen items={machines} />;
    if (id === "parear") return <PairScreen />;
    const machine = machines.find((m) => m.id === id);
    if (!machine) return <NotFound title="Máquina não encontrada" />;
    if (parts[3] === "controle") return <MachineControlScreen machine={machine} />;
    return (
      <MachineScreen
        key={machine.id}
        machine={machine}
        onSave={(next) => setMachines(machines.map((m) => (m.id === next.id ? next : m)))}
      />
    );
  }
  if (section === "papeis") {
    if (parts[2] === "novo")
      return (
        <RoleScreen
          role={{
            id: "novo",
            name: "Papel novo",
            level: "establishment",
            owner: "Casa Palco",
            perms: [],
          }}
        />
      );
    const role = roleList.find((r) => r.id === parts[2]);
    if (parts[2] && !role) return <NotFound title="Papel não encontrado" />;
    return role ? <RoleScreen key={role.id} role={role} /> : <RolesScreen />;
  }
  if (section === "concessoes") return <GrantsScreen />;
  if (section === "clientes") return <ClientsScreen />;
  if (section === "aparencia") return <AppearanceScreen />;
  return <NotFound title="Seção não encontrada" />;
}

function ViewAs(): ReactElement {
  return (
    <SelectField
      label="Ver como"
      options={[
        { value: "plataforma", label: "Plataforma" },
        { value: "casa", label: "Dono da casa" },
        { value: "bar", label: "Gerente de bar" },
      ]}
      defaultValue="plataforma"
      density="compact"
    />
  );
}

export function AdminScreen({ path }: { path: string }): ReactElement {
  const { formatPlural } = useFormat();
  return (
    <AppShell
      nav={adminNav}
      appBar={
        <AppBar
          brand={<span className="text-title">Administração</span>}
          brandHref="/admin"
          actions={<ModeToggle mode="admin" />}
        />
      }
      start={
        <Drawer
          footer={
            <Stack gap="sm">
              {/* Lacuna: campo não tem largura própria numa fileira (a AppBar o empilha); vai para a drawer. */}
              <ViewAs />
              <small>
                {formatPlural(people.length, { one: "# pessoa", other: "# pessoas" })} ·{" "}
                {formatPlural(initialMachines.length, { one: "# máquina", other: "# máquinas" })}
              </small>
            </Stack>
          }
        />
      }
      mobileNav={<BottomNav nav={adminMobileNav} label="Seções da administração" />}
    >
      <AdminRoutes path={path} />
    </AppShell>
  );
}
