import {
  Breadcrumbs,
  Button,
  KitProvider,
  useFormat,
  type LinkRenderer,
} from "@geminexus/reactify";
import { ChevronRightIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { sections, trailTo } from "./catalogo";

export default function NavigateByTrail() {
  const [path, setPath] = useState("/catalogo/casa/utensilios");
  const { formatCount } = useFormat();
  // #region link
  // O link do app: aqui ele troca o caminho; no seu app, é o `Link` do router.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, content, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          event.preventDefault();
          setPath(href);
        }}
      >
        {content}
      </a>
    ),
    [],
  );
  // #endregion
  const trail = trailTo(path);
  const current = sections[path];
  return (
    <KitProvider currentPath={path} linkRenderer={linkRenderer}>
      <div className="flex w-full flex-col gap-4">
        {/* #region trilha */}
        <Breadcrumbs
          items={trail.map((section) => ({ label: section.name, href: section.path }))}
        />
        {/* #endregion */}
        <h3 className="text-heading">{current.name}</h3>
        {current.subsections.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {current.subsections.map((subsection) => (
              <Button
                key={subsection}
                variant="outlined"
                appendIcon={<ChevronRightIcon aria-hidden />}
                onClick={() => setPath(subsection)}
              >
                {sections[subsection].name}
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-body text-muted-foreground">
            <span className="tabular-nums">{formatCount(current.productCount ?? 0)}</span> produtos
            nesta seção. Volte pela trilha.
          </p>
        )}
      </div>
    </KitProvider>
  );
}
