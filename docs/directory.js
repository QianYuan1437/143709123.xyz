"use strict";

// Repository name, display name, description, monogram. New Pages appear automatically.
const topics = {
  论文研究: [
    ["RUA-Atlas", "RUA Atlas", "机器人智能体论文与评测", "RA"],
    ["IEEECBF", "CBF 论文库", "IEEE 与 arXiv 控制障碍函数文献", "IE"],
    ["PubPaper", "PubPaper", "控制领域期刊与会议投稿导航", "P"],
    ["DOB-VS-ESO", "DOB 与 ESO", "扰动观测器与扩张状态观测器对比", "DE"],
    ["LaTeXOnline", "LaTeX 在线编辑器", "编辑公式并实时预览排版", "Tₑ"],
  ],
  学习笔记: [
    ["Q2A2Control", "自动控制原理", "按知识点顺序学习，展开答案自测", "AC"],
    ["modern-control-interview-qa", "现代控制理论", "控制算法面试题与机考练习", "MC"],
    ["embodied-interview-qa-learning", "具身智能面试题", "知识路线、题库与学习进度", "AI"],
    ["leetcode-hot100-study", "LeetCode Hot 100", "逐题讲解与 Python 解法", "LC"],
    ["moveit-jazzy-guide", "MoveIt 2 学习手册", "基于 ROS 2 Jazzy 的运动规划", "M"],
    ["IsaacGym", "机器人强化学习", "Isaac Gym、RSL-RL 与 MuJoCo", "RL"],
  ],
  机器人: [
    ["ArmTool", "ArmTool", "DH 与 URDF 模型的运动学与轨迹", "AT"],
    ["ArmPos-Show", "机械臂位置控制实验室", "关节空间与笛卡尔空间控制", "AP"],
    ["IK-Show", "IK Zoo", "逆运动学算法对比与可视化", "IK"],
    ["RC-Show", "RC Zoo", "机械臂控制算法与交互实验", "RC"],
    ["SuperMimic-Auto", "SuperMimic Auto", "SuperMimic 快速上手指南", "SM"],
  ],
  软件工具: [
    ["Dayloom", "日织 Dayloom", "跨平台离线日程本", "D"],
    ["OpenSpeak", "OpenSpeak", "离线语音输入与语音转文字", "OS"],
    ["osssync", "OSS Sync", "阿里云 OSS 跨平台文件同步", "云"],
    ["PaperPlay", "PaperPlay", "动态壁纸订阅与本地影音播放", "PP"],
    ["KeyboardLock", "KeyboardLock", "独立开关笔记本内置键盘", "K"],
    ["VideoRotator", "VideoRotator", "Android 视频旋转助手", "VR"],
  ],
  阅读资讯: [
    ["TechNews", "科技日报", "每日科技新闻与历史存档", "N"],
    ["justin-sun-podcast", "孙宇晨播客", "157 期中文文字稿与全文搜索", "播"],
  ]
};
const icons = {
  论文研究:"M5 3h10l4 4v14H5z M14 3v6h5 M9 13h6 M9 17h4",
  学习笔记:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  机器人:"M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2 M12 7V3H9 M8 12v2 M16 12v2 M1 12h2 M21 12h2",
  软件工具:"M3 4h18v13H3z M7 21h10 M12 17v4",
  阅读资讯:"M4 4h14v16H4z M8 8h6 M8 12h6 M8 16h3 M18 20q3 0 3-3V8",
  新站点:"M12 4v16 M4 12h16",
  收藏:"M12 2.5 15 9l7 .9-5.1 5 .9 6.7L12 18.3l-5.8 3.3.9-6.7-5.1-5L9 9z"
};
// Use a shared, local icon set for the directory and the sidebar.
const marks = {
  "RUA-Atlas":"M12 2a10 10 0 1 0 10 10M12 6a6 6 0 1 0 6 6M12 12 20 4M12 10a2 2 0 1 0 2 2",
  IEEECBF:"M3 19V5m0 14h18M6 15l4-6 4 3 6-8M16 4h4v4",
  PubPaper:"M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4M13 20h8",
  "DOB-VS-ESO":"M2 12h3l3-8 5 16 4-13 2 5h3",
  LaTeXOnline:"M4 4v4m0-4h16v4M12 4v16M8 20h8",
  Q2A2Control:"M3 4h7v6H3zM14 14h7v6h-7zM10 7h8v4M14 17H6v-4",
  "modern-control-interview-qa":"M4 4h16v13h-9l-6 4v-4H4zM8 9h8M8 13h5",
  "embodied-interview-qa-learning":"M5 6h14a2 2 0 0 1 2 2v11H3V8a2 2 0 0 1 2-2M12 6V2M8 11v2M16 11v2M10 16h4",
  "leetcode-hot100-study":"M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18",
  "moveit-jazzy-guide":"M5 18a2 2 0 1 0 0 .1M19 6a2 2 0 1 0 0 .1M5 16V9a4 4 0 0 1 8 0v6a3 3 0 0 0 6 0V8",
  IsaacGym:"M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10",
  ArmTool:"M3 21h13M6 21l3-9m4 9-1-9M10 12a3 3 0 1 0 0-6 3 3 0 1 0 0 6M13 8l5-4m-1-2 4 1v4",
  "ArmPos-Show":"M4 4v16h16M4 20l12-12M10 4H4v6M16 16l4 4M15 8h3v3",
  "IK-Show":"M4 20 9 8l10 5M6 8a3 3 0 1 0 6 0 3 3 0 1 0-6 0M18 10l3 3-3 3M2 20h7",
  "RC-Show":"M2 13c6-23 12 23 20 0M2 13h2m4 0h2m4 0h2",
  "SuperMimic-Auto":"M10 5 3 12l7 7zM14 5l7 7-7 7z",
  Dayloom:"M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15l3 3 5-5",
  OpenSpeak:"M3 10v4M7 6v12M12 2v20M17 7v10M21 10v4",
  osssync:"M6 18a5 5 0 0 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8M12 21V11m-4 4 4-4 4 4",
  PaperPlay:"M3 4h18v16H3zM10 8l6 4-6 4z",
  KeyboardLock:"M2 5h20v14H2zM6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M8 15h8",
  VideoRotator:"M3 9a9 9 0 1 1 0 6M3 4v5h5M10 8l6 4-6 4z",
  TechNews:icons.阅读资讯,
  "justin-sun-podcast":"M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"
};

function projectMark(p,cls) {
  const mark = element("span",cls);
  mark.setAttribute("aria-hidden","true");
  const path = Object.hasOwn(marks,p.repo) && marks[p.repo];
  if (path) mark.append(icon(p.kind,path));
  else mark.textContent = p.symbol;
  return mark;
}

function canonicalRepo(repo) {
  return repo === "ArxivCBF" ? "IEEECBF" : repo;
}

const owner = "QianYuan1437";
const base = "https://qianyuan1437.github.io/";
const storageKey = "qy:favorites:1";
const $ = id => document.getElementById(id);
const known = new Map(Object.entries(topics).flatMap(([kind, entries]) =>
  entries.map(([repo, title, desc, symbol]) => [repo, {repo, title, desc, symbol, kind}])));
let projects = [...known.values()];
let favorites = new Set();
try { favorites = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]").map(canonicalRepo)); } catch {}
let tab = "全部";

function element(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
function icon(name, data = icons[name]) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  const path = document.createElementNS(svg.namespaceURI,"path");
  path.setAttribute("d",data);
  svg.append(path);
  return svg;
}
function matchesQuery(p,query) {
  const text = [p.title,p.desc,p.repo,p.kind].join(" ").toLowerCase().replace(/[ ._-]/g,"");
  return query.split(/\s+/).every(word => text.includes(word.replace(/[._-]/g,"")));
}
function projectURL(p) {
  return p.repo === "osssync" ? "/software/oss-sync/" :
    p.repo === "TechNews" ? "/TechNews/" : base + encodeURIComponent(p.repo) + "/";
}
function projectLink(p) {
  const link = element("a");
  link.dataset.repo = p.repo;
  link.href = projectURL(p);
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}
function projectCard(p) {
  const article = element("article");
  const link = projectLink(p);
  link.className = "project";
  const copy = element("div","copy");
  copy.append(element("strong","",p.title), element("span","description",p.desc));
  link.append(projectMark(p,"symbol"), copy);
  const pin = element("button","pin");
  pin.append(icon("收藏"));
  function updatePin() {
    const on = favorites.has(p.repo);
    pin.setAttribute("aria-pressed", String(on));
    pin.title = (on ? "取消收藏 " : "收藏 ") + p.title;
    pin.setAttribute("aria-label",pin.title);
  }
  updatePin();
  pin.onclick = () => {
    if (favorites.has(p.repo)) favorites.delete(p.repo);
    else favorites.add(p.repo);
    try { localStorage.setItem(storageKey, JSON.stringify([...favorites])); }
    catch { $("status").textContent = "浏览器禁止存储，收藏仅本次有效"; }
    if (tab === "收藏") {
      const index = [...$("results").querySelectorAll(".pin")].indexOf(pin);
      render();
      const pins = $("results").querySelectorAll(".pin");
      (pins[index] || pins[index-1] || $("empty").querySelector("button")).focus();
    } else updatePin();
  };
  article.append(link, pin);
  return article;
}
function render() {
  const query = $("search").value.trim().toLowerCase();
  const visible = projects.filter(p =>
    (tab === "全部" || p.kind === tab || (tab === "收藏" && favorites.has(p.repo))) &&
    matchesQuery(p,query));
  $("summary").textContent = query || tab !== "全部" ?
    "显示 " + visible.length + " / " + projects.length + " 个站点" :
    projects.length + " 个站点 · " + new Set(projects.map(p=>p.kind)).size + " 个分类";
  const results = $("results");
  results.replaceChildren();
  for (const kind of ["新站点", ...Object.keys(topics)]) {
    const group = visible.filter(p => p.kind === kind);
    if (!group.length) continue;
    const section = element("section");
    section.dataset.kind = kind;
    const title = element("h2");
    title.append(icon(kind), kind, element("small","",String(group.length)));
    const grid = element("div","grid");
    grid.append(...group.map(projectCard));
    section.append(title,grid);
    results.append(section);
  }
  if (!visible.length) {
    const empty = element("div");
    const reset = element("button","tool","查看全部项目");
    reset.onclick = () => {
      tab = "全部";
      $("search").value = "";
      setTabs();
      filterChanged();
      $("search").focus();
    };
    empty.append(element("p","",tab === "收藏" && !query ?
      "还没有收藏。点击项目旁的星标，即可保存在当前浏览器。" : "当前分类没有匹配项目，试试其他关键词。"),reset);
    empty.id = "empty";
    results.append(empty);
  }
}
function setTabs() {
  const tabs = $("tabs");
  const names = ["全部", ...Object.keys(topics), "收藏"];
  if (projects.some(p => p.kind === "新站点")) names.splice(1,0,"新站点");
  if (!names.includes(tab)) tab = "全部";
  tabs.replaceChildren(...names.map(name => {
    const btn = element("button","",name);
    btn.dataset.tab = name;
    if (name === "收藏") btn.prepend(icon("收藏"));
    btn.setAttribute("aria-pressed",String(name === tab));
    btn.onclick = () => {
      tab = name;
      for (const el of tabs.children) el.setAttribute("aria-pressed",String(el === btn));
      filterChanged();
    };
    return btn;
  }));
}
async function getJSON(url) {
  const res = await fetch(url, {signal:AbortSignal.timeout(6500)});
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}
async function liveSites() {
  const sites = [];
  for (let page = 1; ; page++) {
    const batch = await getJSON("https://api.github.com/users/" + owner +
      "/repos?type=owner&per_page=100&sort=full_name&page=" + page);
    for (const r of batch) {
      if (r.owner?.login === owner && r.private === false && r.has_pages)
        sites.push([r.name,r.description]);
    }
    if (batch.length < 100) return sites;
  }
}
function applySites(entries) {
  const sites = new Map(entries.filter(([name]) => /^[a-z0-9_.-]+$/i.test(name) &&
    !["143709123.xyz","qianyuan1437.github.io","arxivcbf"].includes(name.toLowerCase())));
  if (!sites.size) throw new Error("Empty catalog");
  const extra = [...sites].filter(([repo]) => !known.has(repo)).map(([repo, desc]) =>
    ({repo, title:repo, desc:desc || "GitHub Pages", kind:"新站点", symbol:"↗"}));
  const next = [...extra, ...[...known.values()].filter(p =>
    sites.has(p.repo) || p.repo === "osssync" || p.repo === "TechNews")];
  if (next.length === projects.length && next.every((p,i) => p === projects[i])) return;
  projects = next;
  restoreFilters();
  document.dispatchEvent(new Event("catalogchange"));
}
async function refresh() {
  try {
    applySites(await liveSites());
    $("status").textContent = "已核对 GitHub Pages · " + new Date().toLocaleDateString("zh-CN");
  } catch {
    try {
      const data = await getJSON(base + "repos-data.json");
      applySites(data.pages.filter(p => p.featured).map(p => [p.repoName,p.desc]));
      $("status").textContent = "项目目录快照 · " + new Date(data.generated_at).toLocaleDateString("zh-CN");
    } catch { $("status").textContent = "正在使用内置目录"; }
  }
}
function filterChanged() {
  const url = new URL(location.href);
  const query = $("search").value.trim();
  if (query) url.searchParams.set("q",query);
  else url.searchParams.delete("q");
  if (tab !== "全部") url.searchParams.set("category",tab);
  else url.searchParams.delete("category");
  try { history.replaceState(null,"",url); } catch { /* Filtering also works without writable history. */ }
  render();
}
function restoreFilters() {
  const params = new URLSearchParams(location.search);
  $("search").value = params.get("q") || "";
  tab = params.get("category") || "全部";
  setTabs();
  render();
}
function setLayout(view) {
  $("results").dataset.view = view;
  for (const button of $("layout").children)
    button.setAttribute("aria-pressed",String(button.dataset.view === view));
}
for (const button of $("layout").children) {
  button.onclick = () => {
    setLayout(button.dataset.view);
    try { localStorage.setItem("qy:layout:1",button.dataset.view); } catch {}
  };
}
try { if (localStorage.getItem("qy:layout:1") === "list") setLayout("list"); } catch {}

// A family of phase curves, drawn locally so the artwork follows the palette.
for (let i=0; i<32; i++) {
  const line = document.createElementNS("http://www.w3.org/2000/svg","path");
  line.setAttribute("d",`M130 ${230+i*3} C360 ${248-i*6} 410 ${-126+i*5} 590 ${48+i*4} S880 ${326-i*5} 1220 ${-70+i*5}`);
  $("orbits").append(line);
}
$("search").oninput = filterChanged;
$("search").onkeydown = event => {
  if (event.key==="Enter" && !event.isComposing) $("results").querySelector(".project")?.click();
};
window.addEventListener("popstate",() => {
  const params = new URLSearchParams(location.search);
  if ((params.get("q") || "") !== $("search").value.trim() ||
      (params.get("category") || "全部") !== tab) restoreFilters();
});
restoreFilters();
refresh();
