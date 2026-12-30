var e={id:`ErrorKind`,name:`ErrorKind`,kind:`type`,import:`@geminexus/reactify`,description:'O tipo da falha, que decide título, dica, ícone e "Tentar de novo" do erro\nmostrado ao usuário (`QueryState`).',definition:`type ErrorKind =
  /** Sem status e sem conexão (\`navigator.onLine === false\`). */
  | "offline"
  /** Sem status, falha de rede (\`TypeError\` do fetch, \`code: "ERR_NETWORK"\`, status 0). */
  | "network"
  /** Falha do servidor (5xx). */
  | "server"
  /** Sessão ausente ou expirada (401). */
  | "unauthorized"
  /** Sem permissão (403). */
  | "forbidden"
  /** Item ou endereço inexistente (404). */
  | "notFound"
  /** O resto: outros 4xx e erro sem forma conhecida. */
  | "unknown";`,types:[],usedIn:[{path:`QueryState`,members:[`slots.error`]}],usedByTypes:[`ErrorInfo`,`ErrorPageKind`,`QueryStateSlots`],lines:[[{text:`type`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`ErrorKind`,light:`#702C00`,dark:`#FFA657`},{text:` `},{text:`=`,light:`#A0111F`,dark:`#FF7B72`}],[{text:`  `},{text:"/** Sem status e sem conexão (`navigator.onLine === false`). */",light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"offline"`,light:`#032563`,dark:`#A5D6FF`}],[{text:`  `},{text:'/** Sem status, falha de rede (`TypeError` do fetch, `code: "ERR_NETWORK"`, status 0). */',light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"network"`,light:`#032563`,dark:`#A5D6FF`}],[{text:`  `},{text:`/** Falha do servidor (5xx). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"server"`,light:`#032563`,dark:`#A5D6FF`}],[{text:`  `},{text:`/** Sessão ausente ou expirada (401). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"unauthorized"`,light:`#032563`,dark:`#A5D6FF`}],[{text:`  `},{text:`/** Sem permissão (403). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"forbidden"`,light:`#032563`,dark:`#A5D6FF`}],[{text:`  `},{text:`/** Item ou endereço inexistente (404). */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"notFound"`,light:`#032563`,dark:`#A5D6FF`}],[{text:`  `},{text:`/** O resto: outros 4xx e erro sem forma conhecida. */`,light:`#66707B`,dark:`#8B949E`}],[{text:`  `},{text:`|`,light:`#A0111F`,dark:`#FF7B72`},{text:` `},{text:`"unknown"`,light:`#032563`,dark:`#A5D6FF`},{text:`;`,light:`#0E1116`,dark:`#E6EDF3`}]]};export{e as default};