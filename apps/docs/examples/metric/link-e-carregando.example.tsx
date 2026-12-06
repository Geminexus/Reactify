import { Button, KitProvider, Metric, Stack, type LinkRenderer } from "@geminexus/reactify";
import { RefreshCwIcon } from "lucide-react";
import { useCallback, useState } from "react";

const card = "rounded-lg border border-border bg-card p-4";

export default function LinkAndLoading() {
  const [loading, setLoading] = useState(false);
  const [opened, setOpened] = useState<string>();
  // No app, o `linkRenderer` é o `<Link>` do router; aqui, um estado guarda
  // o destino para mostrar aonde o clique iria.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          event.preventDefault();
          setOpened(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  const refresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  };
  return (
    <KitProvider linkRenderer={linkRenderer}>
      <Stack gap="md" className="w-full">
        <Button
          className="self-start"
          loading={loading}
          prependIcon={<RefreshCwIcon aria-hidden />}
          onClick={refresh}
        >
          Atualizar
        </Button>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4">
          {/* #region link */}
          <Metric
            label="Faturas vencidas"
            value={7}
            href="/faturas?situacao=vencida"
            loading={loading}
            delta={{ value: 2, label: "desde ontem", goodWhen: "down" }}
            className={card}
          />
          {/* #endregion */}
          <Metric
            label="A receber em dezembro"
            value={18_430.5}
            format="currency"
            href="/faturas?situacao=aberta"
            loading={loading}
            className={card}
          />
        </div>
        <p role="status" className="m-0 text-meta text-muted-foreground">
          {opened ? `Abriria ${opened}` : "Clique num cartão."}
        </p>
      </Stack>
    </KitProvider>
  );
}
