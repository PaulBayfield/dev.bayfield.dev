// The date range and filters a page shows, read from the query string.

import {
  rangeDays as sharedRangeDays,
  rangeParams as sharedRangeParams,
  shiftRange as sharedShiftRange,
  type Query,
  type RangeUser,
} from "@paulbayfield/ui";
import { DIMENSIONS, type Filters } from "./api";

export { previousRange } from "@paulbayfield/ui";

/** The range a page shows when the address names none. */
export const DEFAULT_RANGE = "last_7_days";

export const rangeParams = (q: Query) => sharedRangeParams(q, DEFAULT_RANGE);
export const rangeDays = (q: Query, me: RangeUser) => sharedRangeDays(q, me, DEFAULT_RANGE);
export const shiftRange = (q: Query, me: RangeUser, dir: 1 | -1) => sharedShiftRange(q, me, dir, DEFAULT_RANGE);

export function filtersOf(q: Record<string, string>): Filters {
  const f: Filters = {};
  for (const d of DIMENSIONS) if (q[d] !== undefined) f[d] = q[d];
  return f;
}
