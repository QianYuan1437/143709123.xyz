(() => {
  const find = selector => document.querySelector(selector);
  const stories = find("#stories");
  const articles = Array.from(stories.children);
  const query = find("#search");
  const source = find("#source");
  const sections = Array.from(document.querySelectorAll(".sections button"));
  const feedback = find("#feedback");
  const details = find("details");
  const normalize = text => text.normalize("NFKC").trim().toLowerCase();
  const corpus = articles.map(article => normalize(article.textContent));
  let current = sections[0];

  function render() {
    const words = normalize(query.value).split(/\s+/);
    const all = current === sections[0];
    const filtered = !all || Boolean(source.value || words[0]);
    let count = 0;
    sections.forEach(button => button.setAttribute("aria-pressed", String(button === current)));
    articles.forEach((article, index) => {
      article.hidden = !((all || current.textContent === article.dataset.section)
        && (!source.value || source.value === article.dataset.source)
        && words.every(word => corpus[index].includes(word)));
      if (!article.hidden) count++;
    });
    stories.classList.toggle("cover", !filtered);
    feedback.hidden = !filtered;
    feedback.firstElementChild.textContent = count ? "找到 " + count + " 条资讯" : "没有匹配的资讯";
    if (find("#controls").getBoundingClientRect().top <= 0) {
      find("#controls").scrollIntoView({block:"start"});
    }
  }

  sections.forEach(button => button.addEventListener("click", () => {
    current = button;
    source.value = "";
    render();
  }));
  query.addEventListener("input", render);
  source.addEventListener("change", () => {
    current = sections[0];
    render();
  });
  feedback.querySelector("button").addEventListener("click", () => {
    query.value = source.value = "";
    current = sections[0];
    render();
    query.focus({preventScroll:true});
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && details.open) {
      details.open = false;
      find("summary").focus();
    }
  });
  document.addEventListener("click", event => {
    if (!details.contains(event.target)) details.open = false;
  });
  details.addEventListener("focusout", event => {
    if (event.relatedTarget && !details.contains(event.relatedTarget)) details.open = false;
  });
  const up = find("#up");
  function toggleTop() { up.hidden = window.scrollY < 500; }
  window.addEventListener("scroll", toggleTop, {passive:true});
  toggleTop();
  find("#controls").hidden = false;
  render();
})();
