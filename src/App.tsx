import { useEffect, useMemo, type CSSProperties } from "react";
import { AppShell, RangeControls, SignIn, ToastProvider, api, invalidate, useApi, useAuth } from "@paulbayfield/ui";
import type { Me, ProjectRow, ServerInfo } from "./lib/api";
import { AppContext, type AppContextValue } from "./lib/app";
import { projectPalette } from "./lib/colors";
import { DEFAULT_RANGE } from "./lib/range";
import { useRouter } from "./lib/router";
import { SettingsProvider, useSettings } from "./lib/settings";
import { DevSidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { ProjectsPage } from "./components/ProjectsPage";
import { GoalsPage } from "./components/GoalsPage";
import { PublicProfile } from "./components/PublicProfile";
import { FilterPanel } from "./components/FilterPanel";
import { useSearch } from "./components/search";
import { useSettingsPages, useShortcuts } from "./components/settings/pages";

export default function App() {
  return (
    <SettingsProvider>
      <ToastProvider>
        <Root />
      </ToastProvider>
    </SettingsProvider>
  );
}

function Root() {
  const router = useRouter();
  // The public profile needs no account.
  if (router.route.name === "profile") return <PublicProfile user={router.route.user} />;
  return <SignedIn router={router} />;
}

function SignedIn({ router }: { router: ReturnType<typeof useRouter> }) {
  const { t } = useSettings();
  const { me, setMe, reload, signOut, signinError } = useAuth<Me>();
  if (me === undefined) return <div className="splash" />;
  if (me === null) return <SignIn appName={t("appName")} tagline={t("signInTagline")} error={signinError} onSignedIn={reload} />;
  return <Shell me={me} setMe={setMe} router={router} signOut={signOut} />;
}

function Shell({ me, setMe, router, signOut }: { me: Me; setMe: (me: Me) => void; router: ReturnType<typeof useRouter>; signOut: () => void }) {
  const { settings, update, dark, lang, t } = useSettings();
  const server = useApi<ServerInfo>("/app/server").data;
  const projectsReq = useApi<ProjectRow[]>("/app/projects", true);

  // The weekly email is written in the language the app uses.
  useEffect(() => {
    void api("/app/profile", { method: "PATCH", body: { language: lang } }).catch(() => {});
  }, [lang]);

  // Colours follow all-time rank, so a project keeps its colour across ranges and filters.
  const rankedProjects = useMemo(
    () => [...(projectsReq.data ?? [])].sort((a, b) => b.seconds - a.seconds).map((p) => p.name),
    [projectsReq.data],
  );
  const palette = useMemo(() => projectPalette(rankedProjects, dark), [rankedProjects, dark]);

  const r = router.route;
  const ranged = r.name === "dashboard" || r.name === "project";

  const value: AppContextValue = {
    me,
    setMe,
    server,
    route: r,
    query: router.query,
    navigate: router.navigate,
    setQuery: router.setQuery,
    projects: projectsReq.data,
    reloadProjects: () => {
      invalidate("/app/");
      projectsReq.reload();
    },
    projectColor: (name) => palette.get(name) ?? "var(--text-faint)",
    rankedProjects: rankedProjects.slice(0, 8),
  };

  const title =
    r.name === "project" ? (
      <>
        <button className="crumb" onClick={() => router.navigate({ name: "projects" })}>
          {t("projects")}
        </button>
        <span className="crumb-sep">/</span>
        <span className="project-dot" style={{ "--c": value.projectColor(r.project) } as CSSProperties} />
        <span>{r.project || t("unknown")}</span>
      </>
    ) : r.name === "projects" ? (
      t("projects")
    ) : r.name === "goals" ? (
      t("goals")
    ) : (
      t("dashboard")
    );

  const shortcuts = useShortcuts(value);
  const settingsPages = useSettingsPages(value, shortcuts);
  const search = useSearch(value);

  return (
    <AppContext.Provider value={value}>
      <AppShell
        user={me}
        signOut={signOut}
        version={server?.version && server.version !== "dev" ? server.version : __APP_VERSION__}
        title={title}
        actions={ranged && <RangeControls query={router.query} setQuery={router.setQuery} user={me} defaultRange={DEFAULT_RANGE} />}
        sidebar={<DevSidebar />}
        panel={ranged ? <FilterPanel project={r.name === "project" ? r.project : undefined} /> : undefined}
        search={search}
        searchPlaceholder={t("searchPlaceholder")}
        settings={settingsPages}
        shortcuts={shortcuts}
        // Shared with the other bayfield.dev apps (prefs.bayfield.dev). The time zone lives on this
        // app's server (Settings → Profile): it's saved there, and the stats are worked out again.
        prefs={{
          values: { timeFormat: settings.timeFormat, durationStyle: settings.durationStyle, timeZone: me.timezone },
          apply: ({ timeZone, timeFormat, durationStyle }) => {
            if (timeFormat || durationStyle) update({ ...(timeFormat && { timeFormat }), ...(durationStyle && { durationStyle }) });
            if (timeZone)
              void api<Me>("/app/profile", { method: "PATCH", body: { timezone: timeZone } }).then((next) => {
                setMe(next);
                invalidate("/app/");
              }, () => {});
          },
        }}
        location={r}
      >
        {r.name === "projects" ? <ProjectsPage /> : r.name === "project" ? <Dashboard project={r.project} /> : r.name === "goals" ? <GoalsPage /> : <Dashboard />}
      </AppShell>
    </AppContext.Provider>
  );
}
