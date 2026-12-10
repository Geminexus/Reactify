import { useState, type ReactElement } from "react";

import {
  Alert,
  Avatar,
  Breadcrumbs,
  Button,
  Card,
  CheckboxField,
  Chip,
  ChipGroup,
  Col,
  Dialog,
  List,
  Metric,
  NumberField,
  Page,
  Row,
  SearchField,
  SelectField,
  Stack,
  TextField,
  confirm,
  toast,
  useFormat,
  useKitConfig,
} from "@geminexus/reactify";

import { AppOnly } from "../app-only";
import {
  brandSwatches,
  codeSystems,
  levelLabel,
  packages,
  permissionGroups,
  queue as initialQueue,
  roleList,
  songById,
  songs,
  tenants,
  type Machine,
  type Permission,
  type QueueEntry,
  type Role,
} from "../data";
import { Icon } from "../icons";

const levelCode = { global: "g", tenant: "t", establishment: "e" } as const;

/** O catálogo de permissões de um nível, um grupo por cartão. */
function PermissionGroups({
  value,
  onChange,
  available,
  levelChar,
  readonly,
}: {
  value: ReadonlyArray<string>;
  onChange: (next: string[]) => void;
  available?: ReadonlyArray<string>;
  levelChar: string;
  readonly?: boolean;
}): ReactElement {
  const all = value.includes("*");
  return (
    <Stack gap="md">
      {permissionGroups.map((group) => {
        const items = group.items.filter((p) => p.levels.includes(levelChar));
        if (!items.length) return null;
        const codes = items.map((p) => p.code);
        const marked = all ? codes : value.filter((c) => codes.includes(c));
        return (
          <Card
            key={group.id}
            title={group.label}
            subtitle={`${marked.length} de ${codes.length} marcadas`}
            headerActions={
              // Lacuna: o CheckboxField não tem caixa "marcar todas" do grupo
              // (estado misto); o app usa um botão.
              <Button
                variant="text"
                size="sm"
                disabled={readonly ? "Só leitura" : false}
                onClick={() => {
                  const rest = value.filter((c) => !codes.includes(c));
                  onChange(marked.length === codes.length ? rest : [...rest, ...codes]);
                }}
              >
                {marked.length === codes.length ? "Desmarcar todas" : "Marcar todas"}
              </Button>
            }
          >
            <CheckboxField
              label={`Permissões: ${group.label}`}
              options={items.map((p: Permission) => ({
                value: p.code,
                label: p.label,
                description: p.description,
                disabled:
                  available && !available.includes(p.code)
                    ? "Não faz parte do que você recebeu"
                    : false,
              }))}
              value={marked}
              readonly={readonly}
              onChange={(next: unknown) => {
                const rest = value.filter((c) => !codes.includes(c) && c !== "*");
                onChange([...rest, ...((next as string[] | undefined) ?? [])]);
              }}
            />
          </Card>
        );
      })}
    </Stack>
  );
}

export function RolesScreen(): ReactElement {
  const { formatPlural } = useFormat();
  return (
    <Page
      title="Papéis"
      description="Cada papel junta permissões e vale num nível: plataforma, casa ou bar."
      primaryAction={{
        id: "new",
        label: "Criar papel",
        icon: <Icon name="plus" />,
        href: "/admin/papeis/novo",
      }}
    >
      <Card density="compact">
        <List
          label="Papéis"
          items={roleList}
          layout="media"
          render={(r) => ({
            id: r.id,
            title: r.name,
            description: `${levelLabel[r.level]} · de ${r.owner}`,
            details: r.perms.includes("*")
              ? "Todas as permissões"
              : formatPlural(r.perms.length, { one: "# permissão", other: "# permissões" }),
            media: (
              <Icon
                name={
                  r.level === "global" ? "shield" : r.level === "tenant" ? "building" : "machine"
                }
              />
            ),
            status: r.system ? (
              <Chip variant="tonal" size="md">
                Sistema
              </Chip>
            ) : undefined,
            href: `/admin/papeis/${r.id}`,
          })}
        />
      </Card>
    </Page>
  );
}

export function RoleScreen({ role }: { role: Role }): ReactElement {
  const [perms, setPerms] = useState<ReadonlyArray<string>>(role.perms);
  const [name, setName] = useState<string | undefined>(role.name);
  const dirty = name !== role.name || perms.join() !== role.perms.join();
  return (
    <Page
      breadcrumbs={
        <Breadcrumbs
          items={[
            { label: "Papéis", href: "/admin/papeis" },
            { label: role.name, href: `/admin/papeis/${role.id}` },
          ]}
        />
      }
      title={role.name}
      meta={
        <Chip size="md" variant="tonal">
          {levelLabel[role.level]}
        </Chip>
      }
      actions={[
        {
          id: "delete",
          label: "Apagar papel",
          destructive: true,
          disabled: role.system ? "Papel do sistema" : false,
          confirm: {
            title: `Apagar o papel “${role.name}”?`,
            description: "Quem o tem perde as permissões dele.",
          },
          onSelect: () => toast.warning("Papel apagado"),
        },
      ]}
      saveBar={{
        dirty,
        onDiscard: () => {
          setPerms(role.perms);
          setName(role.name);
        },
        onSave: () => {
          toast.success("Papel salvo");
        },
      }}
    >
      <Stack gap="lg">
        {role.system ? (
          <Alert tone="info" title="Papel do sistema">
            Tem todas as permissões e não muda por aqui.
          </Alert>
        ) : null}
        <TextField label="Nome do papel" value={name} onChange={setName} readonly={role.system} />
        <PermissionGroups
          value={perms}
          onChange={setPerms}
          levelChar={levelCode[role.level]}
          readonly={role.system}
          available={role.level === "global" ? undefined : tenants[0]!.grants}
        />
      </Stack>
    </Page>
  );
}

export function GrantsScreen(): ReactElement {
  const [tenantId, setTenantId] = useState("t1");
  const tenant = tenants.find((t) => t.id === tenantId) ?? tenants[0]!;
  const [grants, setGrants] = useState<Record<string, ReadonlyArray<string>>>(() =>
    Object.fromEntries(tenants.map((t) => [t.id, t.grants])),
  );
  const current = grants[tenant.id] ?? [];
  return (
    <Page
      title="Concessões"
      description="A plataforma concede à casa; a casa repassa a cada bar. Tirar da casa tira de todos os bares dela."
    >
      <Stack gap="lg">
        <SelectField
          label="Casa"
          options={tenants.map((t) => ({ value: t.id, label: t.name }))}
          value={tenantId}
          onChange={(v) => v && setTenantId(String(v))}
        />
        <PermissionGroups
          value={current}
          levelChar="t"
          onChange={(next) => {
            setGrants({ ...grants, [tenant.id]: next });
            toast(`Concessões de ${tenant.name} atualizadas`);
          }}
        />
        <h2>Pacotes</h2>
        <Card density="compact">
          <List
            label="Pacotes de permissões"
            items={packages}
            render={(p) => ({
              id: p.id,
              title: p.name,
              description: `${p.perms.length} permissões`,
              status: p.isDefault ? (
                <Chip variant="tonal" color="primary" size="md">
                  Padrão
                </Chip>
              ) : undefined,
              actions: [
                {
                  id: "apply",
                  label: "Aplicar pacote",
                  onSelect: () => {
                    setGrants({ ...grants, [tenant.id]: p.perms });
                    toast.success(`“${p.name}” aplicado a ${tenant.name}`);
                  },
                },
                {
                  id: "delete",
                  label: "Apagar pacote",
                  destructive: true,
                  disabled: p.isDefault ? "O pacote padrão não se apaga" : false,
                  confirm: {
                    title: `Apagar o pacote “${p.name}”?`,
                    description: "As casas que o receberam continuam com as permissões.",
                  },
                  onSelect: () => toast.warning("Pacote apagado"),
                },
              ],
            })}
          />
        </Card>
      </Stack>
    </Page>
  );
}

function NewTenantDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}): ReactElement {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Cadastrar uma casa nova"
      confirmOnClose
      onSubmit={(event, { close }) => {
        const data = new FormData(event.currentTarget);
        toast.success(`Casa salva: ${String(data.get("name") ?? "")}`);
        close();
      }}
      actions={({ close }) => (
        <>
          <Button variant="text" onClick={close}>
            Cancelar
          </Button>
          <Button type="submit" variant="flat" color="primary">
            Criar casa
          </Button>
        </>
      )}
    >
      <TextField name="name" label="Nome" placeholder="Ex.: Casa Palco" required />
      <TextField
        name="domain"
        label="Domínio"
        placeholder="palco"
        suffix=".listademusicas.com.br"
        required
      />
      <CheckboxField
        name="systems"
        label="Sistemas de código"
        options={codeSystems.map((s) => ({ value: s.id, label: s.label, description: s.sub }))}
        defaultValue={["raf"]}
      />
    </Dialog>
  );
}

export function ClientsScreen(): ReactElement {
  const { formatPlural } = useFormat();
  const [creating, setCreating] = useState(false);
  return (
    <Page
      title="Clientes"
      description="As casas da plataforma, com o domínio e os sistemas de código liberados."
      primaryAction={{
        id: "new",
        label: "Nova casa",
        icon: <Icon name="plus" />,
        onSelect: () => setCreating(true),
      }}
    >
      <NewTenantDialog open={creating} onOpenChange={setCreating} />
      <Stack gap="lg">
        <Card density="compact">
          <List
            label="Casas"
            items={tenants}
            layout="media"
            mediaFrame="none"
            render={(t) => ({
              id: t.id,
              title: t.name,
              description: t.domain,
              details: `${formatPlural(t.bars, { one: "# bar", other: "# bares" })} · ${t.systems
                .map((s) => codeSystems.find((c) => c.id === s)?.label)
                .join(", ")}`,
              media: <Avatar name={t.name} color={t.color} rounded="sm" />,
              actions: [
                { id: "domain", label: "Mudar o domínio", onSelect: () => toast("Fora da prova") },
                {
                  id: "systems",
                  label: "Liberar sistemas",
                  onSelect: () => toast("Fora da prova"),
                },
              ],
            })}
          />
        </Card>
      </Stack>
    </Page>
  );
}

export function AppearanceScreen(): ReactElement {
  const { config, updateConfig } = useKitConfig();
  const [name, setName] = useState<string | undefined>("Casa Palco");
  const brand = brandSwatches.find((s) => s.color === config.brand)?.id ?? "azul";
  return (
    <Page
      title="Aparência"
      description="A casa muda a própria marca: nome e cor. Vale na hora, para todo o app."
    >
      <Stack gap="lg">
        <TextField label="Nome da casa" value={name} onChange={setName} />
        <ChipGroup
          label="Cor da marca"
          items={brandSwatches.map((s) => ({
            value: s.id,
            label: s.label,
            icon: <Avatar name={s.label} color={s.color} size="xs" fallback={<span />} />,
          }))}
          value={[brand]}
          mandatory
          onValueChange={(v) => {
            const swatch = brandSwatches.find((s) => s.id === v[0]);
            if (swatch) updateConfig({ brand: swatch.color });
          }}
        />
        <AppOnly icon="palette" name="campo de cor livre">
          Uma cor fora da paleta (seletor e código hexadecimal) fica com o app; o kit não tem campo
          de cor.
        </AppOnly>
        <Card title="Prévia" subtitle="Botões e seleção já seguem a marca escolhida.">
          <Stack direction="horizontal" gap="sm">
            <Button variant="flat" color="primary">
              Ação principal
            </Button>
            <Button variant="tonal" color="primary">
              Secundária
            </Button>
            <Chip selected onClick={() => undefined}>
              Filtro ligado
            </Chip>
          </Stack>
        </Card>
        <List
          label="Logo"
          items={[{ id: "logo" }]}
          render={() => ({
            id: "logo",
            title: "Enviar logo da casa",
            description: "Sem endpoint ainda",
            disabled: "Em breve",
          })}
        />
      </Stack>
    </Page>
  );
}

/** O controle da máquina: crédito, cortesia, fila e colocar música. */
export function MachineControlScreen({ machine }: { machine: Machine }): ReactElement {
  const [entries, setEntries] = useState<ReadonlyArray<QueueEntry>>(
    initialQueue.filter((e) => !e.refused),
  );
  const [credit, setCredit] = useState<number | undefined>(5);
  const [courtesy, setCourtesy] = useState<number | undefined>(1);
  const [reason, setReason] = useState<string | undefined>();
  const { formatPlural } = useFormat();
  return (
    <Page
      breadcrumbs={
        <Breadcrumbs
          items={[
            { label: "Máquinas", href: "/admin/maquinas" },
            { label: machine.name, href: `/admin/maquinas/${machine.id}` },
            { label: "Controle", href: `/admin/maquinas/${machine.id}/controle` },
          ]}
        />
      }
      title={`Controle · ${machine.name}`}
      description={
        machine.online
          ? "No ar · fila em tempo real"
          : "Sem conexão: as ações esperam a máquina voltar."
      }
    >
      <Stack gap="lg">
        <Row>
          <Col cols={12} sm={6}>
            <Metric
              label={{ one: "música tocada hoje", other: "músicas tocadas hoje" }}
              value={87}
            />
          </Col>
          <Col cols={12} sm={6}>
            <Metric
              label={{ one: "crédito na máquina", other: "créditos na máquina" }}
              value={12}
            />
          </Col>
        </Row>
        <Row>
          <Col cols={12} md={6}>
            <Card title="Dar crédito" subtitle="Lança crédito na máquina, pago no caixa.">
              <NumberField label="Créditos" value={credit} onChange={setCredit} min={1} max={50} />
              <Button
                variant="flat"
                color="primary"
                disabled={
                  !machine.online
                    ? "A máquina está sem conexão"
                    : !credit
                      ? "Escolha quantos créditos"
                      : false
                }
                onClick={() =>
                  toast.success(
                    formatPlural(credit ?? 0, {
                      one: "# crédito lançado",
                      other: "# créditos lançados",
                    }),
                  )
                }
              >
                Dar crédito
              </Button>
            </Card>
          </Col>
          <Col cols={12} md={6}>
            <Card title="Dar cortesia" subtitle="Crédito grátis: o motivo fica na auditoria.">
              <NumberField
                label="Créditos"
                value={courtesy}
                onChange={setCourtesy}
                min={1}
                max={5}
              />
              <TextField
                label="Motivo"
                placeholder="Ex.: aniversário"
                value={reason}
                onChange={setReason}
              />
              <Button
                variant="tonal"
                color="primary"
                disabled={!reason?.trim() ? "Escreva o motivo da cortesia" : false}
                onClick={() => toast.success("Cortesia lançada")}
              >
                Dar cortesia
              </Button>
            </Card>
          </Col>
        </Row>
        <h2>Fila</h2>
        <SearchField
          label="Colocar música na fila"
          placeholder="Título, artista ou código"
          items={songs.map((s) => ({
            id: s.id,
            label: s.title,
            description: `${s.artist} · código ${s.codes.raf}`,
          }))}
          filter
          onSelect={(item) => {
            if (typeof item === "string") return;
            setEntries([
              ...entries,
              { id: `c${entries.length + 9}`, songId: item.id, who: "Balcão", etaMin: 25 },
            ]);
            toast.success(`${songById(item.id).title} entrou na fila`);
          }}
        />
        <AppOnly icon="grip" name="reordenar a fila por arrasto">
          Arrastar a alça (ou setas para cima e para baixo) muda a ordem; o kit não tem lista
          reordenável.
        </AppOnly>
        <Card density="compact">
          <List
            label="Fila da máquina"
            items={entries}
            ordered
            empty={{ title: "A fila está vazia" }}
            render={(e) => {
              const song = songById(e.songId);
              return {
                id: e.id,
                title: song.title,
                description: `${song.artist} · ${e.who}`,
                details: `~${e.etaMin} min`,
                actions: [
                  {
                    id: "remove",
                    label: "Tirar da fila",
                    destructive: true,
                    confirm: { title: `Tirar ${song.title} da fila?` },
                    onSelect: () => setEntries(entries.filter((x) => x.id !== e.id)),
                  },
                ],
              };
            }}
          />
        </Card>
        <Button
          variant="text"
          onClick={async () => {
            const ok = await confirm({
              title: "Limpar a fila inteira?",
              description: "Quem pediu recebe o aviso de que a música saiu.",
              confirmLabel: "Limpar fila",
              destructive: true,
            });
            if (ok) setEntries([]);
          }}
        >
          Limpar a fila
        </Button>
      </Stack>
    </Page>
  );
}
