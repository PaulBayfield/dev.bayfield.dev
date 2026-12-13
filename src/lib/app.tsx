// What every page of the signed-in app can reach: the user, navigation, project colours.

import { createContext, useContext } from "react";
import type { Me, ProjectRow, ServerInfo } from "./api";
import type { Route } from "./router";

export interface AppContextValue {
  me: Me;
  setMe: (me: Me) => void;
  server: ServerInfo | undefined;
  route: Route;
  query: Record<string, string>;
  navigate: (route: Route, query?: Record<string, string>) => void;
  setQuery: (patch: Record<string, string | undefined>, replace?: boolean) => void;
  /** All projects, most recently active first. */
  projects: ProjectRow[] | undefined;
  reloadProjects: () => void;
  projectColor: (name: string) => string;
  /** Projects in colour-slot order (all-time rank), for stacking. */
  rankedProjects: string[];
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const v = useContext(AppContext);
  if (!v) throw new Error("useApp outside the app");
  return v;
}
