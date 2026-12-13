// DevTime's rows in the shared settings pages: on Profile the time zone and week start (the stats
// are worked out with them), on Preferences how durations and times are shown.

import { useMemo } from "react";
import { Row, Select, invalidate, useSaveProfile } from "@paulbayfield/ui";
import type { Me } from "../../lib/api";
import { useApp } from "../../lib/app";
import { useSettings } from "../../lib/settings";

export function ProfileRows() {
  const { t } = useSettings();
  const { me, setMe } = useApp();
  const { save } = useSaveProfile<Me>(setMe);
  const zones = useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return [me.timezone];
    }
  }, [me.timezone]);
  const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <section className="settings-rows">
      <Row label={t("timezone")} hint={t("timezoneHint")}>
        <select
          value={me.timezone}
          onChange={async (e) => {
            if (await save({ timezone: e.target.value }, t("recomputing"))) invalidate("/app/");
          }}
        >
          {!zones.includes(me.timezone) && <option value={me.timezone}>{me.timezone}</option>}
          {zones.map((z) => (
            <option key={z} value={z}>
              {z.replace(/_/g, " ")}
              {z === browserZone ? " ✓" : ""}
            </option>
          ))}
        </select>
      </Row>
      <Row label={t("weekStart")}>
        <select
          value={me.weekStart}
          onChange={async (e) => {
            if (await save({ weekStart: Number(e.target.value) })) invalidate("/app/");
          }}
        >
          <option value={1}>{t("monday")}</option>
          <option value={0}>{t("sunday")}</option>
        </select>
      </Row>
    </section>
  );
}

export function DevPreferences() {
  const { t, settings, update } = useSettings();
  return (
    <section className="settings-rows">
      <Row label={t("durationFormat")}>
        <Select
          label={t("durationFormat")}
          value={settings.durationStyle}
          onChange={(durationStyle) => update({ durationStyle })}
          options={[
            ["long", t("durationLong")],
            ["short", t("durationShort")],
            ["decimal", t("durationDecimal")],
          ]}
        />
      </Row>
      <Row label={t("timeFormat")}>
        <Select
          label={t("timeFormat")}
          value={settings.timeFormat}
          onChange={(timeFormat) => update({ timeFormat })}
          options={[
            ["auto", t("automatic")],
            ["24h", "24h"],
            ["12h", "12h"],
          ]}
        />
      </Row>
    </section>
  );
}
