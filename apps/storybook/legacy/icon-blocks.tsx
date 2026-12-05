import { useId, useState } from "react";
import {
  ActivityIcon,
  ArchiveIcon,
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  AtSignIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  CopyIcon,
  DownloadIcon,
  EllipsisIcon,
  FilePlusIcon,
  FileTextIcon,
  FilterIcon,
  FilterXIcon,
  KeyRoundIcon,
  Loader2Icon,
  LockIcon,
  MenuIcon,
  MinusIcon,
  OctagonXIcon,
  PackageIcon,
  PanelLeftIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  SaveIcon,
  SearchIcon,
  SettingsIcon,
  SquareIcon,
  TagIcon,
  Trash2Icon,
  TriangleAlertIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Input } from "@geminexus/reactify/primitives/input";

/** Os ícones que as peças do kit usam, com o uso recomendado de cada um. */
const ICONS: ReadonlyArray<{ Icon: LucideIcon; name: string; use: string }> = [
  { Icon: PlusIcon, name: "PlusIcon", use: "criar, adicionar" },
  { Icon: PencilIcon, name: "PencilIcon", use: "editar" },
  { Icon: SaveIcon, name: "SaveIcon", use: "salvar" },
  { Icon: Trash2Icon, name: "Trash2Icon", use: "excluir (ação destrutiva)" },
  { Icon: ArchiveIcon, name: "ArchiveIcon", use: "arquivar" },
  { Icon: CopyIcon, name: "CopyIcon", use: "copiar" },
  { Icon: DownloadIcon, name: "DownloadIcon", use: "baixar arquivo" },
  { Icon: FilePlusIcon, name: "FilePlusIcon", use: "novo arquivo" },
  { Icon: FileTextIcon, name: "FileTextIcon", use: "arquivo, documento" },
  { Icon: PlayIcon, name: "PlayIcon", use: "iniciar, reproduzir" },
  { Icon: SquareIcon, name: "SquareIcon", use: "parar" },
  { Icon: PackageIcon, name: "PackageIcon", use: "produto, pacote" },
  { Icon: ActivityIcon, name: "ActivityIcon", use: "atividade, métrica" },
  { Icon: SearchIcon, name: "SearchIcon", use: "busca" },
  { Icon: FilterIcon, name: "FilterIcon", use: "filtrar" },
  { Icon: FilterXIcon, name: "FilterXIcon", use: "limpar filtros" },
  { Icon: SettingsIcon, name: "SettingsIcon", use: "configuração" },
  { Icon: KeyRoundIcon, name: "KeyRoundIcon", use: "chave, segredo" },
  { Icon: LockIcon, name: "LockIcon", use: "bloqueado, sem permissão" },
  { Icon: AtSignIcon, name: "AtSignIcon", use: "e-mail, menção" },
  { Icon: TagIcon, name: "TagIcon", use: "etiqueta" },
  { Icon: CalendarIcon, name: "CalendarIcon", use: "data" },
  { Icon: ClockIcon, name: "ClockIcon", use: "agendado, em andamento" },
  { Icon: CheckIcon, name: "CheckIcon", use: "marcado, salvo" },
  { Icon: CircleCheckIcon, name: "CircleCheckIcon", use: "sucesso, sempre com texto" },
  { Icon: CircleAlertIcon, name: "CircleAlertIcon", use: "informação, atenção" },
  { Icon: TriangleAlertIcon, name: "TriangleAlertIcon", use: "aviso, sempre com texto" },
  { Icon: OctagonXIcon, name: "OctagonXIcon", use: "erro, sempre com texto" },
  { Icon: Loader2Icon, name: "Loader2Icon", use: "carregando (gira)" },
  { Icon: XIcon, name: "XIcon", use: "fechar, remover" },
  { Icon: MinusIcon, name: "MinusIcon", use: "diminuir, seleção parcial" },
  { Icon: MenuIcon, name: "MenuIcon", use: "abrir a navegação" },
  { Icon: PanelLeftIcon, name: "PanelLeftIcon", use: "recolher a barra lateral" },
  { Icon: EllipsisIcon, name: "EllipsisIcon", use: "mais ações" },
  { Icon: ChevronDownIcon, name: "ChevronDownIcon", use: "abrir lista, expandir" },
  { Icon: ChevronUpIcon, name: "ChevronUpIcon", use: "recolher" },
  { Icon: ChevronLeftIcon, name: "ChevronLeftIcon", use: "anterior" },
  { Icon: ChevronRightIcon, name: "ChevronRightIcon", use: "próximo, trilha de navegação" },
  { Icon: ArrowUpIcon, name: "ArrowUpIcon", use: "ordem crescente" },
  { Icon: ArrowDownIcon, name: "ArrowDownIcon", use: "ordem decrescente" },
  { Icon: ArrowUpDownIcon, name: "ArrowUpDownIcon", use: "coluna ordenável" },
  { Icon: ArrowUpRightIcon, name: "ArrowUpRightIcon", use: "variação positiva, link externo" },
];

// Busca sem acento e sem caixa: "configuracao" acha "configuração".
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Catálogo pesquisável por nome ou por uso. */
export function IconCatalog() {
  const inputId = useId();
  const [query, setQuery] = useState("");
  const term = normalize(query.trim());
  const matches = ICONS.filter(({ name, use }) => normalize(`${name} ${use}`).includes(term));
  return (
    <div className="sb-unstyled flex flex-col gap-3">
      <label htmlFor={inputId} className="text-ui text-foreground">
        Buscar ícone por nome ou uso
      </label>
      <Input
        id={inputId}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Ex.: excluir, data, Chevron"
        className="max-w-sm"
      />
      <p role="status" className="text-meta text-muted-foreground">
        {matches.length === 1 ? "1 ícone" : `${matches.length} ícones`}
      </p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-3">
        {matches.map(({ Icon, name, use }) => (
          <div key={name} className="flex items-center gap-3 rounded-md border border-border p-3">
            <Icon className="size-5 shrink-0" aria-hidden />
            <div className="min-w-0">
              <code className="block truncate font-mono text-meta text-foreground">{name}</code>
              <span className="text-meta text-muted-foreground">{use}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const SIZES = [
  { cls: "size-4", label: "16px: dentro de botão, campo, chip e item de menu" },
  { cls: "size-5", label: "20px: item de lista, navegação e alerta" },
  { cls: "size-6", label: "24px: destaque e estado vazio" },
] as const;

/** Os três tamanhos de ícone do kit, cada um com o papel em que entra. */
export function IconSizes() {
  return (
    <div className="sb-unstyled flex flex-col gap-2">
      {SIZES.map(({ cls, label }) => (
        <div key={cls} className="flex items-center gap-3">
          <span className="flex size-6 items-center justify-center">
            <SearchIcon className={cls} aria-hidden />
          </span>
          <code className="w-14 font-mono text-meta text-foreground">{cls}</code>
          <span className="text-meta text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
}

/** Ícone com texto e ícone sozinho, como o Button os recebe. */
export function IconUsage() {
  return (
    <div className="sb-unstyled flex flex-wrap items-center gap-3">
      <Button prependIcon={<PlusIcon />}>Criar pedido</Button>
      <Button variant="text" appendIcon={<ChevronRightIcon />}>
        Ver pedidos
      </Button>
      <Button size="icon" aria-label="Excluir arquivo" color="destructive">
        <Trash2Icon aria-hidden />
      </Button>
    </div>
  );
}

/** Um SVG escrito à mão: qualquer elemento serve onde o kit pede ícone. */
function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </svg>
  );
}

/** O mesmo Button com um ícone que não vem do conjunto do kit. */
export function ForeignIcon() {
  return (
    <div className="sb-unstyled flex flex-wrap items-center gap-3">
      <Button prependIcon={<SparkIcon />}>Gerar resumo</Button>
    </div>
  );
}
