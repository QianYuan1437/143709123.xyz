"use strict";

const demo = document.querySelector(".demo");
const chooser = demo.querySelector(".chooser");
const explanations = {
  up: "将本地新增或修改的文件上传到 OSS。",
  both: "两端文件不同时，按修改时间选择传输方向。",
  down: "将 OSS 中新增或修改的文件下载到本地。"
};
chooser.hidden = false;
for (const button of chooser.children) {
  button.onclick = () => {
    const mode = button.dataset.mode;
    demo.dataset.mode = mode;
    demo.querySelector("[role=status]").textContent = explanations[mode];
    for (const item of chooser.children) item.setAttribute("aria-pressed", String(item === button));
  };
}

// Keep a complete, working release in the HTML if GitHub is unavailable or
// the package naming scheme changes. Never mix versions across platforms.
async function refreshRelease() {
  const response = await fetch("https://api.github.com/repos/QianYuan1437/osssync/releases/latest", {
    signal: AbortSignal.timeout(4500)
  });
  if (!response.ok) return;
  const {tag_name: tag, assets} = await response.json();
  if (!/^v\d+\.\d+\.\d+$/.test(tag) || !Array.isArray(assets)) return;
  const files = {
    exe: "OSS-Sync-" + tag + "-Windows-x64-Setup.exe",
    zip: "OSS-Sync-" + tag + "-Windows-x64-Portable.zip",
    msix: "OSS-Sync-" + tag + "-Windows-x64.msix",
    apk: "OSS-Sync-" + tag + "-Android.apk",
    deb: "osssync_" + tag.slice(1) + "_amd64.deb"
  };
  const base = "https://github.com/QianYuan1437/osssync/releases/";
  if (!Object.values(files).every(name => assets.some(asset =>
    asset.name === name && asset.size > 0 && asset.state === "uploaded"))) return;
  for (const link of document.querySelectorAll("[data-package]"))
    link.href = base + "download/" + tag + "/" + files[link.dataset.package];
  const version = document.querySelector("#version");
  version.textContent = tag;
  version.href = base + "tag/" + tag;
}
refreshRelease().catch(() => {});