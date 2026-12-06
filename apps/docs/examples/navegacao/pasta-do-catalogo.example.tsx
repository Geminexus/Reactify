import { Fragment, useState, type MouseEvent } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
} from "@geminexus/reactify/primitives";

const trilha = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/catalogo/escritorio", label: "Escritório" },
  { href: "/catalogo/escritorio/papelaria", label: "Papelaria" },
  { href: "/catalogo/escritorio/papelaria/cadernos", label: "Cadernos" },
];

export default function PastaDoCatalogo() {
  const [nivel, setNivel] = useState(trilha.length - 1);

  // No app, o `href` leva à rota; aqui o clique só volta o nível da trilha.
  const irPara = (indice: number) => (event: MouseEvent) => {
    event.preventDefault();
    setNivel(indice);
  };

  return (
    <div className="grid justify-items-start gap-3">
      <Breadcrumb>
        <BreadcrumbList>
          {trilha.slice(0, nivel + 1).map((item, indice) => (
            <Fragment key={item.href}>
              {indice > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {indice === nivel ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href={item.href} onClick={irPara(indice)}>
                    {item.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
      {nivel < trilha.length - 1 && (
        <Button
          variant="link"
          size="sm"
          className="px-0"
          onClick={() => setNivel(trilha.length - 1)}
        >
          Voltar para Cadernos
        </Button>
      )}
    </div>
  );
}
