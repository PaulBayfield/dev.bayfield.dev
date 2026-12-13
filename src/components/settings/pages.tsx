// DevTime's settings: the shared pages from @paulbayfield/ui with DevTime's rows in them, plus its own
// (editors and keys, data, sharing, reports, statistics, and users for admins). And its shortcuts,
// listed with the shared ones.

import {
  AboutPage,
  BarChart,
  Database,
  Info,
  Key,
  Keyboard,
  Mail,
  PreferencesPage,
  ProfilePage,
  SecurityPage,
  Share,
  ShortcutsPage,
  Shield,
  Sliders,
  UserIcon,
  Users,
  type AppShortcut,
  type SettingsGroup,
} from "@paulbayfield/ui";
import type { AppContextValue } from "../../lib/app";
import { shiftRange } from "../../lib/range";
import { useSettings } from "../../lib/settings";
import { DevPreferences, ProfileRows } from "./AccountPages";
import { UsersPage } from "./AdminPages";
import { DataPage, EditorsPage, ReportsPage, SharingPage } from "./DataPages";
import { StatisticsPage } from "./StatisticsPage";

/** The range keys, on the pages that show a range (the dashboard and a project's). */
export function useShortcuts({ route, query, setQuery, me }: AppContextValue): AppShortcut[] {
  const { t } = useSettings();
  const ranged = route.name === "dashboard" || route.name === "project";
  const range = (id: string) => setQuery({ range: id, from: undefined, to: undefined });
  const shift = (dir: 1 | -1) => {
    const next = shiftRange(query, me, dir);
    if (next) setQuery({ range: undefined, ...next });
  };
  const RANGE_KEYS: Record<string, string> = { w: "week", m: "month", y: "year", a: "all_time", "7": "last_7_days", "3": "last_30_days", "1": "last_12_months" };
  return [
    { keys: ["T"], label: t("scToday"), key: "t", run: () => range("today"), enabled: ranged },
    { keys: ["J", "K"], label: t("scNav"), key: ["j", "n", "arrowright", "k", "p", "arrowleft"], run: (k) => shift(k === "j" || k === "n" || k === "arrowright" ? 1 : -1), enabled: ranged },
    { keys: ["W", "M", "Y", "A"], label: t("scRanges"), key: ["w", "m", "y", "a"], run: (k) => range(RANGE_KEYS[k]), enabled: ranged },
    { keys: ["7", "3", "1"], label: t("scLastDays"), key: ["7", "3", "1"], run: (k) => range(RANGE_KEYS[k]), enabled: ranged },
  ];
}

export function useSettingsPages({ me, server }: AppContextValue, shortcuts: AppShortcut[]): SettingsGroup[] {
  const { t } = useSettings();
  const provider = server?.oidc?.name;
  return [
    {
      label: t("settings"),
      items: [
        {
          id: "profile",
          label: t("profile"),
          icon: <UserIcon />,
          render: () => (
            <ProfilePage provider={provider}>
              <ProfileRows />
            </ProfilePage>
          ),
        },
        {
          id: "preferences",
          label: t("preferences"),
          icon: <Sliders />,
          render: () => (
            <PreferencesPage appName={t("appName")}>
              <DevPreferences />
            </PreferencesPage>
          ),
        },
        { id: "security", label: t("security"), icon: <Shield />, render: () => <SecurityPage provider={provider} /> },
        { id: "editors", label: t("editorsAndKeys"), icon: <Key />, render: () => <EditorsPage /> },
        { id: "data", label: t("data"), icon: <Database />, render: () => <DataPage /> },
        { id: "sharing", label: t("sharing"), icon: <Share />, render: () => <SharingPage /> },
        { id: "reports", label: t("reports"), icon: <Mail />, render: () => <ReportsPage /> },
      ],
    },
    {
      label: t("appName"),
      items: [
        { id: "statistics", label: t("statistics"), icon: <BarChart />, render: () => <StatisticsPage /> },
        { id: "shortcuts", label: t("shortcuts"), icon: <Keyboard />, render: () => <ShortcutsPage shortcuts={shortcuts} panel /> },
        ...(me.isAdmin ? [{ id: "users", label: t("users"), icon: <Users />, render: () => <UsersPage /> }] : []),
        {
          id: "about",
          label: t("about"),
          icon: <Info />,
          render: () => <AboutPage appName={t("appName")} description={t("aboutText")} repo="PaulBayfield/dev.bayfield.dev" />,
        },
      ],
    },
  ];
}
