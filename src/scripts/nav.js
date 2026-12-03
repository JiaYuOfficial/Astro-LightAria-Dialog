// 底栏导航按钮：回到顶部 / 返回上一页
// 回到顶部
document.getElementById('toTop')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
});

// 返回上一页（无历史记录时回主页）
document.getElementById('backBtn')?.addEventListener('click', () => {
  if (window.history.length > 1) window.history.back();
  else window.location.href = '/';
});

const header = document.querySelector('.lg-nav');
const brand = header.querySelector('.lg-nav__brand');
const actions = header.querySelector('.lg-nav__actions');
const more = document.getElementById('navMore');
const overflow = document.getElementById('navOverflow');
header.setAttribute('data-auto-fold', '');
// 按收纳顺序排列。优先在顶栏保留搜索、设置；菜单沿用页面原来的按钮和事件。
const foldOrder = ['toTop', 'shareBtn', 'backBtn', 'typeBtn', 'tocBtn', 'settingsBtn', 'searchBtn'];
const slots = new Map();

function restoreButtons() {
  for (const [button, slot] of slots) slot.replaceWith(button);
  slots.clear();
}

function fitActions() {
  if (document.documentElement.dataset.siteStyle !== 'xiaohongshu') return;
  const focused = document.activeElement;
  restoreButtons();
  more.hidden = true;
  header.removeAttribute('data-hide-subtitle');
  const headerStyle = getComputedStyle(header);
  const rightEdge = header.getBoundingClientRect().right - parseFloat(headerStyle.paddingRight);
  const excess = () => actions.getBoundingClientRect().right - rightEdge;
  if (excess() > 0 && brand.querySelector('small')) header.setAttribute('data-hide-subtitle', '');
  if (excess() > 0) {
    more.hidden = false;
    let shortage = excess();
    const gap = parseFloat(getComputedStyle(actions).columnGap);
    const folded = new Set();
    for (const id of foldOrder) {
      const button = document.getElementById(id);
      if (!button || !actions.contains(button) || !button.offsetWidth) continue;
      folded.add(button);
      shortage -= button.getBoundingClientRect().width + gap;
      if (shortage <= 0) break;
    }
    for (const button of actions.querySelectorAll('button')) {
      if (!folded.has(button)) continue;
      const slot = document.createComment(button.id);
      slots.set(button, slot);
      button.replaceWith(slot);
      overflow.append(button);
    }
  } else {
    window.forceClosePanel(overflow);
  }
  if (focused === more && more.hidden) actions.querySelector('#searchBtn')?.focus();
  else if (slots.has(focused) && overflow.hidden) more.focus();
  else if (header.contains(focused) && focused !== document.activeElement) focused.focus();
}

more.addEventListener('click', () => {
  if (overflow.hidden) {
    window.openPanel(overflow);
    overflow.querySelector('button')?.focus({ preventScroll: true });
  } else window.forceClosePanel(overflow);
});
overflow.addEventListener('click', event => {
  if (!event.target.closest('button')) return;
  more.focus({ preventScroll: true });
  window.forceClosePanel(overflow);
}, true);
function dismissOverflow(event) {
  if (!overflow.hidden && !overflow.contains(event.target) && !more.contains(event.target)) {
    window.forceClosePanel(overflow);
  }
}
document.addEventListener('click', dismissOverflow);
document.addEventListener('focusin', dismissOverflow);

window.addEventListener('lightaria:style', () => {
  restoreButtons();
  more.hidden = true;
  window.forceClosePanel(overflow);
  fitActions();
});
const resize = new ResizeObserver(fitActions);
resize.observe(header);
resize.observe(brand);
const toc = document.getElementById('tocBtn');
if (toc) new MutationObserver(fitActions).observe(toc, { attributes: true, attributeFilter: ['hidden'] });
document.fonts.ready.then(fitActions);
fitActions();

// 吸顶导航滚动投影：滚动离开顶部时显示细腻层次
let scrolledState = false;
function syncHeaderScroll() {
  const next = window.scrollY > 6;
  if (next === scrolledState) return;
  scrolledState = next;
  header.toggleAttribute('data-scrolled', next);
}
window.addEventListener('scroll', syncHeaderScroll, { passive: true });
window.addEventListener('pageshow', syncHeaderScroll);
syncHeaderScroll();
