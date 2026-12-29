"use strict";

const panelOutline = "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M9 4v16";
Object.assign(icons, {
  grid:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  list:"M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11",
  settings: "M3 6h4m5 0h9M3 18h9m5 0h4M7 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M12 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0",
  close: "m6 6 12 12M6 18 18 6",
  panel: panelOutline + " M13 9l3 3-3 3",
  collapse: panelOutline + " M17 9l-3 3 3 3",
  search: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM16 16l5 5",
  check: "m5 12 4.5 4.5L19 7",
  external: "M14 4h6v6M20 4l-9 9M10 5H4v15h15v-6",
  home: "m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10",
  reload: "M20 10a8 8 0 1 0-1.2 7M20 4v6h-6"
});
for (const el of document.querySelectorAll("[data-icon]")) el.prepend(icon(el.dataset.icon));

const dialog = $("preferences");
const form = dialog.querySelector("form");
function updateModeHelp() {
  $("modeHelp").textContent = preferences.opening === "sidebar"
    ? "在当前页切换项目，也可选「独立打开」。"
    : "每个项目在新标签页打开，导航页保持不变。";
}
function showPreferences() {
  updateModeHelp();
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
  updateModeHelp();
  savePreferences();
};
$("reset").onclick = () => {
  Object.assign(preferences,defaults);
  rememberDesktop(true);
  if (current && !compact.matches) setSidebar(true);
  showPreferences();
  savePreferences();
};

const compact = matchMedia("(max-width: 800px)");
let current = null;
let loadTimer;
let homeScroll = 0;
let lastLink;

// A mobile drawer is temporary and must not override the desktop layout.
const sidebarKey = "qy:sidebarCollapsed:1";
let desktopOpen = true;
try { desktopOpen = localStorage.getItem(sidebarKey) !== "1"; } catch {}
function rememberDesktop(open) {
  desktopOpen = open;
  try { localStorage.setItem(sidebarKey, open ? "0" : "1"); } catch {}
}

function revealSelection() {
  if ($("sidebar").hidden) return;
  $("siteList").querySelector("[aria-current]")?.scrollIntoView({block:"nearest"});
}

function setSidebar(open) {
  const overlay = open && compact.matches;
  const sidebar = $("sidebar");
  const toggle = $("toggleSidebar");
  const hadFocus = sidebar.contains(document.activeElement);
  sidebar.hidden = !open;
  $("viewer").classList.toggle("docked", open && !compact.matches);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.querySelector("path").setAttribute("d", open ? icons.collapse : icons.panel);
  toggle.title = open ? "收起侧栏" : "展开侧栏";
  toggle.setAttribute("aria-label", toggle.title);
  $("shade").hidden = !overlay;
  $("workspace").inert = $("viewerHeader").inert = overlay;
  if (overlay) {
    sidebar.setAttribute("role","dialog");
    sidebar.setAttribute("aria-modal","true");
    $("hideSidebar").focus({preventScroll:true});
  } else {
    sidebar.removeAttribute("role");
    sidebar.removeAttribute("aria-modal");
    if (hadFocus && (!open || document.activeElement === $("hideSidebar"))) toggle.focus();
  }
  if (open) revealSelection();
}

function closeSidebar() {
  setSidebar(false);
  $("toggleSidebar").focus();
}
compact.addEventListener("change", () => {
  if (current) setSidebar(!compact.matches && desktopOpen);
});
$("toggleSidebar").onclick = () => {
  const open = $("sidebar").hidden;
  if (!compact.matches) rememberDesktop(open);
  setSidebar(open);
};
$("hideSidebar").onclick = $("shade").onclick = closeSidebar;

function renderList() {
  const query = $("sideSearch").value.trim().toLowerCase();
  const matching = projects.filter(p => matchesQuery(p,query));
  const list = $("siteList");
  const scrollTop = list.scrollTop;
  list.replaceChildren();
  for (const kind of ["收藏", "新站点", ...Object.keys(topics)]) {
    const group = matching.filter(p => (favorites.has(p.repo) ? "收藏" : p.kind) === kind);
    if (!group.length) continue;
    const heading = element("h2","",kind);
    heading.prepend(icon(kind));
    const total = element("span","group-count",String(group.length));
    total.setAttribute("aria-hidden","true");
    const title = element("div","group-title");
    title.append(heading,total);
    list.append(title);
    for (const p of group) {
      const link = projectLink(p);
      link.title = p.title;
      link.dataset.kind = p.kind;
      const mark = projectMark(p,"mini");
      mark.setAttribute("aria-hidden","true");
      link.append(mark, element("span","siteName",p.title));
      if (current?.repo === p.repo) {
        link.setAttribute("aria-current","page");
        link.append(icon("check"));
      }
      list.append(link);
    }
  }
  if (!matching.length) list.append(element("p","","没有匹配的项目"));
  list.scrollTop = scrollTop;
}
$("sideSearch").oninput = () => {
  renderList();
  $("siteList").scrollTop = 0;
};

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
    status.classList.add("slow");
    status.textContent = "加载时间过长或站点限制嵌入，请尝试重新加载或独立打开。";
    status.hidden = false;
  }
  status.classList.remove("slow");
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
  const repo = canonicalRepo(new URLSearchParams(location.hash.slice(1)).get("site"));
  // The address bar can only select a project already present in the public catalog.
  if (current && current.repo === repo) return;
  const next = projects.find(p => p.repo === repo);
  if (!next && !current) return;
  if (!current) {
    homeScroll = window.scrollY;
    $("sideSearch").value = "";
    $("siteList").scrollTop = 0;
    setSidebar(!compact.matches && desktopOpen);
  }
  current = next;
  $("directory").hidden = Boolean(current);
  $("viewer").hidden = !current;
  document.title = current ? current.title + " · 项目导航" : "项目导航 · QianYuan1437";
  if (!current) {
    setSidebar(false);
    clearTimeout(loadTimer);
    $("frameHost").replaceChildren();
    window.scrollTo(0, homeScroll);
    if (lastLink?.isConnected) lastLink.focus({preventScroll:true});
    return;
  }
  if (compact.matches) setSidebar(false);
  $("currentGroup").textContent = current.kind;
  $("currentTitle").title = current.title;
  $("currentTitle").textContent = current.title;
  $("external").href = projectURL(current);
  renderList();
  revealSelection();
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
  if (current) { renderList(); revealSelection(); }
  else syncViewer();
});
document.addEventListener("keydown", event => {
  if (dialog.open) return;
  if (event.key === "Escape" && !$("shade").hidden) {
    event.preventDefault();
    closeSidebar();
    return;
  }
  if (event.key !== "/" || event.ctrlKey || event.altKey || event.metaKey || event.target.matches("input")) return;
  event.preventDefault();
  if (current) setSidebar(true);
  $(current ? "sideSearch" : "search").focus();
});
syncViewer();
