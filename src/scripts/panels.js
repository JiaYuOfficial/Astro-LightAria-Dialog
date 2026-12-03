// 通用面板：搜索弹层 + 底栏各面板（分类 / 筛选 / 设置）的开合、互斥与关闭。
// 暴露 window.openPanel / forceClosePanel / closePanel，供页面脚本（文章页、动态页）复用。
const searchBtn = document.getElementById('searchBtn');
const searchPop = document.getElementById('searchPop');
const searchInput = document.getElementById('search');
const searchClose = document.getElementById('searchClose');
const panelTriggers = new Map(
  Array.from(document.querySelectorAll('.lg-search-btn[aria-controls], .tabbar-item[aria-controls]'))
    .map((button) => [button.getAttribute('aria-controls'), button])
);

// 通用面板动画：open 立即显示 + 入场动画；close 播退场动画后隐藏
window.openPanel = function (el) {
  if (!el) return;
  // 同一位置只展开一个工具面板。暂时收起搜索时保留已输入的关键词。
  if (panelTriggers.has(el.id)) {
    for (const [id, trigger] of panelTriggers) {
      if (trigger.hidden) continue;
      const other = document.getElementById(id);
      if (other && other !== el && !other.hidden) window.forceClosePanel(other);
    }
  }
  el.hidden = false;
  el.classList.remove('out');
  panelTriggers.get(el.id)?.setAttribute('aria-expanded', 'true');
};
window.forceClosePanel = function (el) {
  if (!el) return;
  el.hidden = true;
  el.classList.remove('out');
  panelTriggers.get(el.id)?.setAttribute('aria-expanded', 'false');
};
window.closePanel = function (el, done) {
  if (!el) return;
  if (el.hidden) { done && done(); return; }
  panelTriggers.get(el.id)?.setAttribute('aria-expanded', 'false');
  el.classList.add('out');
  const finish = () => {
    if (!el.classList.contains('out')) return;
    window.forceClosePanel(el);
    done?.();
  };
  const exit = el.getAnimations().find(animation => animation.animationName);
  if (exit) exit.finished.then(finish, () => {}); // 重新打开会取消这一次退场
  else finish();
};

function openSearch() {
  if (!searchPop) return;
  window.openPanel(searchPop);
  searchInput?.focus();
}
function closeSearch() {
  if (!searchPop) return;
  if (searchInput && searchInput.value) {
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
  }
  window.closePanel(searchPop);
}

searchBtn?.addEventListener('click', () => {
  (searchPop.hidden || searchPop.classList.contains('out')) ? openSearch() : closeSearch();
});
searchClose?.addEventListener('click', closeSearch);

for (const id of ['tagPanel', 'typePanel', 'settingsPanel']) {
  const panel = document.getElementById(id);
  if (!panel) continue;
  panelTriggers.get(id)?.addEventListener('click', () => {
    if (panel.hidden || panel.classList.contains('out')) window.openPanel(panel);
    else window.closePanel(panel);
  });
}

document.getElementById('settingsClose')?.addEventListener('click', () => {
  window.closePanel(document.getElementById('settingsPanel'));
});

document.addEventListener('click', (event) => {
  for (const id of ['tagPanel', 'typePanel']) {
    const panel = document.getElementById(id);
    if (!panel || panel.hidden || panel.classList.contains('out')) continue;
    if (!panel.contains(event.target) && !panelTriggers.get(id)?.contains(event.target)) window.closePanel(panel);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  for (const [id, trigger] of panelTriggers) {
    if (trigger.hidden) continue;
    const panel = document.getElementById(id);
    if (!panel || panel.hidden || panel.classList.contains('out')) continue;
    if (panel.contains(document.activeElement)) {
      const visibleTrigger = trigger.closest('#navOverflow[hidden]') ? document.getElementById('navMore') : trigger;
      visibleTrigger.focus({ preventScroll: true });
    }
    if (panel === searchPop) closeSearch();
    else window.closePanel(panel);
  }
});
