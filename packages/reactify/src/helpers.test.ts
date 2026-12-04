import { describe, expect, it } from "vitest";

import * as helpers from "./helpers";

describe("fronteira pública de helpers", () => {
  it("expõe só a lista pública", () => {
    expect(Object.keys(helpers).sort()).toEqual([
      "applyMask",
      "breakpointQuery",
      "cn",
      "compareText",
      "createKitErrorMap",
      "dateInputFormat",
      "errorDetail",
      "errorStatus",
      "filterItems",
      "findActiveNavId",
      "formatBytes",
      "formatCount",
      "formatDate",
      "formatDateInput",
      "formatMoney",
      "formatMoneyInput",
      "formatNumber",
      "kitBreakpoints",
      "listItemPresence",
      "maskPresets",
      "paginateItems",
      "parseDateInput",
      "parseMoney",
      "queryItems",
      "resolveResponsive",
      "rules",
      "searchItems",
      "sortItems",
      "toLocalDate",
      "unmask",
      "useBreakpoint",
      "useCollection",
      "useContainerDisplay",
      "useControllableState",
      "useDisplay",
      "useDraft",
      "useElementSize",
      "useFormat",
      "useMediaQuery",
      "useResponsiveValue",
    ]);
  });
});
