import type { CSSProperties } from "react";
import { useApp } from "../lib/app";
import { useSettings } from "../lib/settings";
import { Folder, Home, Target } from "@paulbayfield/ui";

/** DevTime's rows in the shared sidebar: the pages, then the projects. */
export function DevSidebar() {
  const { t, f } = useSettings();
  const { route, navigate, projects, projectColor } = useApp();
  const recent = (projects ?? []).filter((p) => p.name).slice(0, 12);

  return (
    <>
      <nav className="sidebar-nav">
        <button className={`sidebar-row${route.name === "dashboard" ? " active" : ""}`} onClick={() => navigate({ name: "dashboard" })}>
          <Home />
          <span className="row-label">{t("dashboard")}</span>
        </button>
        <button className={`sidebar-row${route.name === "projects" ? " active" : ""}`} onClick={() => navigate({ name: "projects" })}>
          <Folder />
          <span className="row-label">{t("projects")}</span>
        </button>
        <button className={`sidebar-row${route.name === "goals" ? " active" : ""}`} onClick={() => navigate({ name: "goals" })}>
          <Target />
          <span className="row-label">{t("goals")}</span>
        </button>
      </nav>

      {/* Only the project list scrolls; the header and pages stay put. */}
      <div className="sidebar-scroll">
        {recent.length > 0 && (
          <div className="sidebar-group">
            <div className="sidebar-group-title">{t("recentProjects")}</div>
            {recent.map((p) => (
              <button
                key={p.name}
                className={`sidebar-row${route.name === "project" && route.project === p.name ? " active" : ""}`}
                onClick={() => navigate({ name: "project", project: p.name })}
                title={p.name}
              >
                <span className="project-dot" style={{ "--c": projectColor(p.name) } as CSSProperties} />
                <span className="row-label">{p.name}</span>
                <span className="row-meta">{f.duration(p.recent, "short")}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
