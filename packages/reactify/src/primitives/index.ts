// Ponto de entrada dos primitivos (`@geminexus/reactify/primitives`): as peças
// básicas para montar estrutura própria. Ficam fora da raiz do pacote porque
// dividem nomes com os componentes (`Button`, `Dialog`, `Tabs`…). Cada uma
// segue também no próprio subcaminho (`@geminexus/reactify/primitives/<nome>`).
//
// Nome repetido entre dois `export *` é erro de tipo (TS2308): o
// `make code:typecheck` reprova.
export * from "./alert-dialog";
export * from "./attachment";
export * from "./avatar";
export * from "./badge";
export * from "./breadcrumb";
export * from "./bubble";
export * from "./button";
export * from "./button-group";
export * from "./calendar";
export * from "./card";
export * from "./checkbox";
export * from "./code-block";
export * from "./collapsible";
export * from "./combobox";
export * from "./command";
export * from "./context-menu";
export * from "./dialog";
export * from "./drawer";
export * from "./dropdown-menu";
export * from "./empty";
export * from "./field";
export * from "./input";
export * from "./input-group";
export * from "./item";
export * from "./kbd";
export * from "./label";
export * from "./marker";
export * from "./menubar";
export * from "./message";
export * from "./message-scroller";
export * from "./navigation-menu";
export * from "./pagination";
export * from "./popover";
export * from "./progress";
export * from "./questionnaire";
export * from "./radio-group";
export * from "./scroll-area";
export * from "./select";
export * from "./separator";
export * from "./sheet";
export * from "./sidebar";
export * from "./skeleton";
export * from "./slider";
export * from "./sonner";
export * from "./spinner";
export * from "./switch";
export * from "./table";
export * from "./tabs";
export * from "./textarea";
export * from "./toggle";
export * from "./toggle-group";
export * from "./tooltip";
export * from "./trace";
