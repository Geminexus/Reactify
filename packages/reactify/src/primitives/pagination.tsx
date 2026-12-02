import * as React from "react";
import { cn } from "../lib/utils";
import { useKit } from "../lib/kit-provider";

import { Button } from "./button";
import { KitIcon } from "../lib/kit-icon";

/**
 * Primitivo: paginação por partes (`PaginationContent`, `PaginationItem`,
 * `PaginationLink`, `PaginationPrevious`, `PaginationNext`,
 * `PaginationEllipsis`). Prefira o `Pagination` de
 * `components/navigation/pagination`, que calcula as páginas à vista; use o
 * primitivo para uma paginação montada à mão.
 */
function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  const { messages } = useKit();
  return (
    <nav
      role="navigation"
      aria-label={messages.pagination}
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  );
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = {
  isActive?: boolean;
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">;

function PaginationLink({ className, isActive, size = "icon", ...props }: PaginationLinkProps) {
  return (
    <Button
      variant={isActive ? "outline" : "ghost"}
      size={size}
      className={cn(className)}
      nativeButton={false}
      render={
        <a
          aria-current={isActive ? "page" : undefined}
          data-slot="pagination-link"
          data-active={isActive}
          {...props}
        />
      }
    />
  );
}

function PaginationPrevious({
  className,
  text,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const { messages } = useKit();
  return (
    <PaginationLink
      aria-label={messages.previousPage}
      size="default"
      className={cn("pl-2!", className)}
      {...props}
    >
      <KitIcon name="prev" data-icon="inline-start" />
      <span className="hidden sm:block">{text ?? messages.previousPageShort}</span>
    </PaginationLink>
  );
}

function PaginationNext({
  className,
  text,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const { messages } = useKit();
  return (
    <PaginationLink
      aria-label={messages.nextPage}
      size="default"
      className={cn("pr-2!", className)}
      {...props}
    >
      <span className="hidden sm:block">{text ?? messages.nextPageShort}</span>
      <KitIcon name="next" data-icon="inline-end" />
    </PaginationLink>
  );
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  const { messages, icons } = useKit();
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-9 items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {icons.more}
      <span className="sr-only">{messages.morePages}</span>
    </span>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
