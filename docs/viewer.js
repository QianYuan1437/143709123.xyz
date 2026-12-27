"use strict";

Object.assign(icons, {
  settings: "M3 6h4m5 0h9M3 18h9m5 0h4M7 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M12 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0",
  close: "m6 6 12 12M6 18 18 6",
  system: "M3 4h18v13H3z M12 17v4 M8 21h8",
  light: "M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M18.5 18.5 20 20M4 20l1.5-1.5M18.5 5.5 20 4",
  dark: "M21 14A9.3 9.3 0 0 1 10 3a9 9 0 1 0 11 11Z",
  panel: "M3 4h18v16H3z M9 4v16 M5.5 8h1m-1 4h1",
  external: "M14 4h6v6M20 4l-9 9M10 5H4v15h15v-6",
  home: "m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10",
  reload: "M20 10a8 8 0 1 0-1.2 7M20 4v6h-6"
});
for (const el of document.querySelectorAll("[data-icon]")) el.prepend(icon(el.dataset.icon));

const dialog = $("preferences");
const form = dialog.querySelector("form");
function showPreferences() {
  for (const [key,value] of Object.entries(preferences)) form.elements[key].value = value;
}
function savePreferences() {
  applyTheme();
  try {
    localStorage.setItem(preferencesKey, JSON.stringify(preferences));
  } catch {
    $("saveStatus").textContent = "浏览器禁止存储，本次设置仅在当前页面生效。";
  }
}
for (const button of document.querySelectorAll(".settings")) {
  button.onclick = () => {
    showPreferences();
    dialog.showModal();
  };
}
form.onchange = event => {
  const input = event.target;
  preferences[input.name] = input.value;
  savePreferences();
};
$("reset").onclick = () => {
  Object.assign(preferences,defaults);
  showPreferences();
  savePreferences();
};

const compact = matchMedia("(max-width: 800px)");
let current = null;
let loadTimer;
let homeScroll = 0;
let lastLink;

function setSidebar(open) {
  const overlay = open && compact.matches;
  $("sidebar").hidden = !open;
  $("toggleSidebar").setAttribute("aria-expanded",String(open));
  $("shade").hidden = !overlay;
  $("workspace").inert = overlay;
  if (overlay) $("hideSidebar").focus();
}
function closeSidebar() {
  setSidebar(false);
  $("toggleSidebar").focus();
}
compact.addEventListener("change", () => setSidebar(!compact.matches));
$("toggleSidebar").onclick = () => setSidebar($("sidebar").hidden);
$("hideSidebar").onclick = $("shade").onclick = closeSidebar;

function renderList() {
  const query = $("sideSearch").value.trim().toLowerCase();
  const matching = projects.filter(p => matchesQuery(p,query));
  const list = $("siteList");
  list.replaceChildren();
  for (const kind of ["收藏", "新站点", ...Object.keys(topics)]) {
    const group = matching.filter(p => (favorites.has(p.repo) ? "收藏" : p.kind) === kind);
    if (!group.length) continue;
    list.append(element("h2","",kind));
    for (const p of group) {
      const link = projectLink(p);
      link.append(element("span","mini",p.symbol), element("span","siteName",p.title));
      if (current?.repo === p.repo) link.setAttribute("aria-current","page");
      list.append(link);
    }
  }
  if (!matching.length) list.append(element("p","","没有匹配的项目"));
}
$("sideSearch").oninput = renderList;

function loadFrame(project) {
  clearTimeout(loadTimer);
  const status = $("loadStatus");
  const frame = element("iframe");
  frame.title = project.title;
  const url = new URL(projectURL(project), location.href);
  // Local mirrors don't need storage. Cross-origin project apps do.
  const permissions = "allow-scripts allow-forms allow-downloads allow-popups allow-popups-to-escape-sandbox allow-modals";
  frame.setAttribute("sandbox", permissions + (url.origin === location.origin
    ? " allow-top-navigation-by-user-activation" : " allow-same-origin"));
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.allowFullscreen = true;
  function failed() {
    if (!frame.isConnected) return;
    status.textContent = "加载时间过长或站点限制嵌入，请尝试重新加载或独立打开。";
    status.hidden = false;
  }
  status.hidden = false;
  status.textContent = "正在加载 " + project.title + "…";
  loadTimer = setTimeout(failed,12000);
  frame.onerror = failed;
  frame.onload = () => {
    if (!frame.isConnected) return;
    clearTimeout(loadTimer);
    status.hidden = true;
  };
  frame.src = url.href;
  // Create a fresh frame per project so project switches produce only one history entry.
  $("frameHost").replaceChildren(frame);
}

function syncViewer() {
  const repo = new URLSearchParams(location.hash.slice(1)).get("site");
  // The address bar can only select a project already present in the public catalog.
  if (current && current.repo === repo) return;
  const next = projects.find(p => p.repo === repo);
  if (!next && !current) return;
  if (!current) {
    homeScroll = window.scrollY;
    $("sideSearch").value = "";
    setSidebar(!compact.matches);
  }
  current = next;
  $("directory").hidden = Boolean(current);
  $("viewer").hidden = !current;
  document.title = current ? current.title + " · 项目导航" : "项目导航 · QianYuan1437";
  if (!current) {
    clearTimeout(loadTimer);
    $("frameHost").replaceChildren();
    window.scrollTo(0, homeScroll);
    if (lastLink?.isConnected) lastLink.focus({preventScroll:true});
    return;
  }
  if (compact.matches) setSidebar(false);
  $("currentTitle").textContent = current.title;
  $("external").href = projectURL(current);
  renderList();
  $("siteList").querySelector("[aria-current]")?.scrollIntoView({block:"nearest"});
  $("currentTitle").focus({preventScroll:true});
  loadFrame(current);
}

function navigate(repo) {
  history.pushState(null,"",location.pathname + location.search + (repo ? "#site=" + encodeURIComponent(repo) : ""));
  syncViewer();
}
function handleProject(event) {
  const link = event.target.closest("a[data-repo]");
  if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (!current && preferences.opening !== "sidebar") return;
  event.preventDefault();
  if (!current) lastLink = link;
  if (current?.repo !== link.dataset.repo) navigate(link.dataset.repo);
  else if (compact.matches) closeSidebar();
}
$("results").onclick = $("siteList").onclick = handleProject;
$("home").onclick = () => navigate("");
$("reload").onclick = () => loadFrame(current);
window.addEventListener("hashchange", syncViewer);
window.addEventListener("popstate", syncViewer);
document.addEventListener("catalogchange", () => {
  if (current) renderList();
  else syncViewer();
});
document.addEventListener("keydown", event => {
  if (dialog.open) return;
  if (event.key === "Escape" && !$("shade").hidden) closeSidebar();
  if (event.key !== "/" || event.ctrlKey || event.altKey || event.metaKey || event.target.matches("input")) return;
  event.preventDefault();
  if (current) setSidebar(true);
  $(current ? "sideSearch" : "search").focus();
});
syncViewer();
