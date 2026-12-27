"use strict";

// Repository name, display name, description, monogram. New Pages appear automatically.
const topics = {
  论文研究: [
    ["RUA-Atlas", "RUA Atlas", "机器人智能体论文、源码与评测", "RA"],
    ["ArxivCBF", "arXiv · CBF", "控制障碍函数预印本与高引论文", "ar"],
    ["IEEECBF", "IEEE · CBF", "控制障碍函数期刊与会议追踪", "IE"],
    ["PubPaper", "控制领域投稿导航", "期刊、会议与投稿信息", "P"],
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
    ["osssync", "OSS Sync", "Windows 阿里云 OSS 文件同步", "云"],
    ["PaperPlay", "PaperPlay", "动态壁纸订阅与本地影音播放", "PP"],
    ["KeyboardLock", "KeyboardLock", "独立开关笔记本内置键盘", "K"],
    ["VideoRotator", "VideoRotator", "Android 视频旋转助手", "VR"],
    ["FreeType-Whisper-Studio", "FreeType Whisper Studio", "Whisper 语音转写工具", "W"],
    ["RealMap", "RealMap", "比较地图投影与国家真实面积", "RM"],
  ],
  阅读资讯: [
    ["TechNews", "科技日报", "每日科技新闻与历史存档", "N"],
    ["MarkDown", "Markdown 知识库", "个人文档与阅读笔记", "M↓"],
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
const owner = "QianYuan1437";
const base = "https://qianyuan1437.github.io/";
const storageKey = "qy:favorites:1";
const $ = id => document.getElementById(id);
const known = new Map(Object.entries(topics).flatMap(([kind, entries]) =>
  entries.map(([repo, title, desc, symbol]) => [repo, {repo, title, desc, symbol, kind}])));
let projects = [...known.values()];
let favorites = new Set();
try { favorites = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]")); } catch {}
let tab = "全部";

function element(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");
  svg.setAttribute("aria-hidden","true");
  const path = document.createElementNS(svg.namespaceURI,"path");
  path.setAttribute("d",icons[name]);
  svg.append(path);
  return svg;
}
function matchesQuery(p,query) {
  return [p.title,p.desc,p.repo,p.kind].join(" ").toLowerCase().includes(query);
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
  link.append(element("span","symbol",p.symbol), copy);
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
    if (tab === "收藏") render();
    else updatePin();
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
    projects.length + " 个站点 · 点击星标，收藏常用项目";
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
    const empty = element("p","", tab === "收藏" && !query ?
      "还没有收藏。点击项目右上角的星标，收藏会保存在当前浏览器。" : "没有匹配的项目，试试其他关键词或分类。");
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
      render();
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
    !["143709123.xyz","qianyuan1437.github.io"].includes(name.toLowerCase())));
  if (!sites.size) throw new Error("Empty catalog");
  const extra = [...sites].filter(([repo]) => !known.has(repo)).map(([repo, desc]) =>
    ({repo, title:repo, desc:desc || "GitHub Pages", kind:"新站点", symbol:"↗"}));
  const next = [...extra, ...[...known.values()].filter(p =>
    sites.has(p.repo) || p.repo === "osssync" || p.repo === "TechNews")];
  if (next.length === projects.length && !extra.length) return;
  projects = next;
  setTabs();
  render();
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
$("search").oninput = render;
setTabs();
render();
refresh();
