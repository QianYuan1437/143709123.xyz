"use strict";

// Apply the saved palette before painting the directory.
const preferencesKey = "qy:preferences:1";
const defaults = { theme: "system", accent: "jade", opening: "tab" };
const preferences = { ...defaults };
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const root = document.documentElement;
  root.dataset.theme = preferences.theme === "system"
    ? (systemTheme.matches ? "dark" : "light") : preferences.theme;
  root.dataset.accent = preferences.accent;
}
try {
  const saved = JSON.parse(localStorage.getItem(preferencesKey));
  for (const [key, values] of Object.entries({
    theme: ["system","light","dark"], accent: ["jade","blue","violet","amber"], opening: ["tab","sidebar"]
  })) {
    if (values.includes(saved?.[key])) preferences[key] = saved[key];
  }
} catch { /* Storage may be disabled. */ }
applyTheme();
systemTheme.addEventListener("change", applyTheme);
