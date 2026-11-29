import type { Route } from '../models/routes';

/** Ids of spots that belong to a hidden route (PR #6): they are hidden with it everywhere. */
export function hiddenSpotIdsOf(routes: readonly Route[]): Set<string> {
  const ids = new Set<string>();
  for (const r of routes) if (r.hidden && r.spotIds) for (const id of r.spotIds) ids.add(id);
  return ids;
}
