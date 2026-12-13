// DevTime's results in the search palette (Ctrl+K): the pages, the projects, and the languages seen
// in the last year (filtering the dashboard by one). The shell adds the settings pages.

import { useCallback, type CSSProperties, type ReactNode } from "react";
import { Folder, Home, Target, useApi, type SearchResult, type SearchSource } from "@paulbayfield/ui";
import type { Summary } from "../lib/api";
import type { AppContextValue } from "../lib/app";
import { languageColor } from "../lib/colors";
import { useSettings } from "../lib/settings";
import type { AnyKey } from "../lib/i18n";

/** The range in the address, kept when jumping to the dashboard. */
function pickRange(q: Record<string, string>) {
  return Object.fromEntries(Object.entries(q).filter(([k]) => k === "range" || k === "from" || k === "to"));
}

export function useSearch({ projects, projectColor, navigate, query: current }: AppContextValue): SearchSource {
  const { t, f } = useSettings();
  const year = useApi<Summary>("/app/stats?range=last_12_months").data;
  return useCallback(
    (q, keep) => {
      const out: SearchResult[] = [];
      const pages: [AnyKey, ReactNode, () => void][] = [
        ["dashboard", <Home size={16} />, () => navigate({ name: "dashboard" })],
        ["projects", <Folder size={16} />, () => navigate({ name: "projects" })],
        ["goals", <Target size={16} />, () => navigate({ name: "goals" })],
      ];
      for (const [label, icon, run] of pages) if (keep(t(label))) out.push({ key: `page:${label}`, section: t("pages"), title: t(label), icon, run });
      for (const p of (projects ?? []).filter((p) => p.name && keep(p.name)).slice(0, q ? 20 : 6)) {
        out.push({
          key: `project:${p.name}`,
          section: t("projects"),
          title: p.name,
          extra: `${f.duration(p.seconds)} · ${f.mediumDate(p.lastDay)}`,
          icon: <span className="project-dot" style={{ "--c": projectColor(p.name) } as CSSProperties} />,
          run: () => navigate({ name: "project", project: p.name }),
        });
      }
      if (q)
        for (const l of (year?.breakdowns.language ?? []).filter((l) => l.name && keep(l.name)).slice(0, 8)) {
          out.push({
            key: `language:${l.name}`,
            section: t("languages"),
            title: l.name,
            extra: f.duration(l.seconds),
            icon: <span className="project-dot" style={{ "--c": languageColor(l.name) } as CSSProperties} />,
            run: () => navigate({ name: "dashboard" }, { ...pickRange(current), language: l.name }),
          });
        }
      return out;
    },
    [projects, year, t, f, navigate, projectColor, current],
  );
}
