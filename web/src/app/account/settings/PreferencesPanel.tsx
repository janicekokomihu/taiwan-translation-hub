"use client"; // 讀寫 localStorage 與 <html> 屬性，只能在瀏覽器執行

import { useSyncExternalStore } from "react";
import T from "@/components/T";
import { LANGS } from "@/i18n/langs";
import { chooseLang } from "@/i18n/useLang";

/*
 * 語言與主題設定存在「這個瀏覽器」裡（localStorage），換裝置要重新選一次。
 * useSyncExternalStore：讓 React 訂閱「React 以外」的資料（這裡是 <html> 的屬性），
 * 有變動時自動重畫，例如在頁首按了 ◐，這裡的選項也會跟著更新。
 */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "data-theme"] });
  window.addEventListener("storage", onChange);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onChange);
  };
}

function readStoredTheme() {
  try {
    return localStorage.getItem("theme");
  } catch {
    return null;
  }
}

function getSnapshot() {
  const html = document.documentElement;
  const stored = readStoredTheme();
  const theme = stored === "light" || stored === "dark" ? stored : "system";
  return `${html.lang}|${theme}`;
}

const getServerSnapshot = () => "en|system";

function save(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}

export default function PreferencesPanel() {
  const [lang, theme] = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot).split("|");

  function setLang(next: string) {
    chooseLang(next as (typeof LANGS)[number]["code"]);
  }

  function setTheme(next: string) {
    const html = document.documentElement;
    if (next === "system") {
      save("theme", null); // 不記錄 → 下次開網頁時跟隨系統
      html.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } else {
      save("theme", next);
      html.dataset.theme = next;
    }
  }

  return (
    <div className="prefs">
      <fieldset className="segmented">
        <legend><T en="Language" zh="語言" /></legend>
        {LANGS.map((l) => (
          <Option key={l.code} name="lang" value={l.code} current={lang} onPick={setLang}>
            <span lang={l.code}>{l.label}</span>
          </Option>
        ))}
      </fieldset>

      <fieldset className="segmented">
        <legend><T en="Theme" zh="主題" /></legend>
        <Option name="theme" value="light" current={theme} onPick={setTheme}><T en="Light" zh="淺色" /></Option>
        <Option name="theme" value="dark" current={theme} onPick={setTheme}><T en="Dark" zh="深色" /></Option>
        <Option name="theme" value="system" current={theme} onPick={setTheme}><T en="System" zh="跟隨系統" /></Option>
      </fieldset>

      <p className="fine"><T en="Saved on this device only." zh="只儲存在這台裝置上。" /></p>
    </div>
  );
}

/** 分段選擇器的一個選項：真正的 radio 按鈕（鍵盤可用方向鍵切換），外觀由 CSS 畫成膠囊 */
function Option({ name, value, current, onPick, children }: {
  name: string; value: string; current: string; onPick: (v: string) => void; children: React.ReactNode;
}) {
  return (
    <label className="seg-option">
      <input type="radio" name={name} value={value} checked={current === value} onChange={() => onPick(value)} />
      <span>{children}</span>
    </label>
  );
}
