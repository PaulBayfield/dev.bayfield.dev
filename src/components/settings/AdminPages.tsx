import { invalidate, useApi, ConfirmDialog, Dropdown, useToast, MoreHorizontal, PageHeader } from "@paulbayfield/ui";
import { useState } from "react";
import { api, type AdminUser } from "../../lib/api";
import { useApp } from "../../lib/app";
import { useSettings } from "../../lib/settings";

export function UsersPage() {
  const { t, f } = useSettings();
  const { me } = useApp();
  const toast = useToast();
  const users = useApi<AdminUser[]>("/app/admin/users");
  const [deleting, setDeleting] = useState<AdminUser | null>(null);
  const reload = () => {
    invalidate("/app/admin/users");
    users.reload();
  };
  const patch = async (id: string, body: Record<string, unknown>) => {
    try {
      await api(`/app/admin/users/${encodeURIComponent(id)}`, { method: "PATCH", body });
      reload();
      toast(t("saved"));
    } catch (e) {
      toast((e as Error).message, "error");
    }
  };

  return (
    <>
      <PageHeader title={t("users")} hint={`${t("usersHint")} ${t("usersHintStats")}`} />
      <section>
        <div className="settings-list">
          {(users.data ?? []).map((u) => (
            <div key={u.id} className="settings-list-row">
              <div className="settings-list-main">
                <span>
                  {u.name || u.id} <span className="muted small">@{u.id}</span>
                  {u.id === me.id && <span className="badge">{t("you")}</span>}
                  {u.isAdmin && <span className="badge good">{t("admin")}</span>}
                  {!u.ssoLinked && <span className="badge" title={t("pendingHint")}>{t("pending")}</span>}
                </span>
                <span className="small muted">
                  {u.email ?? "—"} · {u.lastSeenAt ? t("lastSeen", { when: f.relative(u.lastSeenAt) }) : t("neverSeen")}
                  {u.lastHeartbeatAt && ` · ${t("lastActive").toLowerCase()} ${f.relative(u.lastHeartbeatAt)}`}
                </span>
              </div>
              <span className="small muted tabular" title={`${t("activeDays")}: ${f.number(u.days)} · ${t("projects")}: ${f.number(u.projects)}`}>
                {f.duration(u.weekSeconds)} · {f.duration(u.seconds)}
              </span>
              {u.id !== me.id && (
                <Dropdown button={(_, toggle) => <button className="icon-button small" aria-label="More" onClick={toggle}><MoreHorizontal size={14} /></button>}>
                  {(close) => (
                    <>
                      <button
                        onClick={() => {
                          close();
                          void patch(u.id, { isAdmin: !u.isAdmin });
                        }}
                      >
                        {u.isAdmin ? t("removeAdmin") : t("makeAdmin")}
                      </button>
                      <button
                        onClick={() => {
                          close();
                          void patch(u.id, { signOut: true });
                        }}
                      >
                        {t("signOutEverywhere")}
                      </button>
                      <div className="menu-separator" />
                      <button
                        className="danger"
                        onClick={() => {
                          close();
                          setDeleting(u);
                        }}
                      >
                        {t("deleteUser")}
                      </button>
                    </>
                  )}
                </Dropdown>
              )}
            </div>
          ))}
        </div>
      </section>
      {deleting && (
        <ConfirmDialog
          title={t("deleteUser")}
          text={t("deleteUserConfirm", { name: deleting.name || deleting.id })}
          word={deleting.id}
          action={t("delete")}
          onConfirm={async () => {
            await api(`/app/admin/users/${encodeURIComponent(deleting.id)}`, { method: "DELETE" });
            reload();
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}

