// 站点个性化设置：手机外观 / 布局 / 风格 / 背景 / 主题色 / 模糊度 / 亮度 / 字号 / 信息流模式。
// 状态持久化在 localStorage，默认值来自 body 上的 data-* （由 site.ts 注入）。

function readPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* 存储不可用时在当前页生效 */ }
}

const MOBILE_THEME_KEY = 'lightaria-mobile-theme';
const mobileThemeOptions = document.querySelectorAll('[data-mobile-theme-option]');
const mobileThemeColor = document.getElementById('mobileThemeColor');
let themeSwitchTimer = 0;

function showMobileTheme(value, userChange = false) {
  if (!mobileThemeColor) return;
  const theme = value === 'light' ? 'light' : 'dark';
  const root = document.documentElement;
  const changed = root.dataset.mobileTheme !== theme;
  if (userChange && changed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.dataset.themeSwitching = '';
    clearTimeout(themeSwitchTimer);
    themeSwitchTimer = window.setTimeout(() => delete root.dataset.themeSwitching, 260);
  }
  root.dataset.mobileTheme = theme;
  mobileThemeColor.content = root.dataset.siteStyle === 'xiaohongshu' ? mobileThemeColor.dataset[theme] : '#0e1420';
  for (const option of mobileThemeOptions) {
    const selected = option.dataset.mobileThemeOption === theme;
    option.setAttribute('aria-pressed', String(selected));
    option.classList.toggle('layout-opt--active', selected);
  }
}

for (const option of mobileThemeOptions) {
  option.addEventListener('click', () => {
    const theme = option.dataset.mobileThemeOption;
    showMobileTheme(theme, true);
    savePreference(MOBILE_THEME_KEY, theme);
  });
}
const LAYOUT_KEY = 'photo-blog-layout';
const STYLE_KEY = 'lightaria-style';
const BG_KEY = 'photo-blog-bg';
const BLUR_KEY = 'photo-blog-blur';
const mobileViewport = window.matchMedia('(max-width: 880px)');
const isXiaohongshu = () => document.documentElement.dataset.siteStyle === 'xiaohongshu';

// 网格模式入场顺序：按视觉从上到下重排（columns 瀑布流 DOM 顺序是列优先，视觉会乱）
// 初始卡片动画处于暂停态（CSS 控制），布局稳定后通过 feed-anim 只触发一次播放，避免「卡两下」
function orderMasonryByTop() {
  if (!document.body.classList.contains('layout-masonry')) return;
  // 小红书风格直接展示平铺内容；切回经典风格时卡片也应立即可见。
  if (isXiaohongshu()) {
    document.body.classList.add('feed-anim');
    return;
  }
  const cards = Array.from(document.querySelectorAll('body.layout-masonry .work-card'));
  if (!cards.length) return;
  const sorted = cards
    .map((el) => ({ el, top: el.getBoundingClientRect().top }))
    .sort((a, b) => a.top - b.top);
  sorted.forEach((it, i) => { it.el.style.animationDelay = i * 40 + 'ms'; });
  document.body.classList.remove('feed-anim');
  void document.body.offsetWidth;
  document.body.classList.add('feed-anim');
}
// 载入：等待布局稳定（load + 超时兜底）后触发一次播放
(function tryStartMasonry() {
  if (!document.body.classList.contains('layout-masonry')) return;
  if (document.readyState === 'complete') { requestAnimationFrame(orderMasonryByTop); return; }
  let started = false;
  const go = () => { if (!started) { started = true; requestAnimationFrame(orderMasonryByTop); } };
  window.addEventListener('load', go);
  setTimeout(go, 800); // 兜底：资源慢时 800ms 后也播放，避免永久空白
})();

// 样式/布局切换：信息流淡入过渡
function pulseFeed(userChange) {
  const feed = document.querySelector('.feed-wrap, .archive-card');
  if (!feed) return;
  if (isXiaohongshu()) {
    if (userChange && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      feed.animate(
        [{ opacity: .72, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
    return;
  }
  feed.classList.remove('layout-switch');
  void feed.offsetWidth;
  feed.classList.add('layout-switch');
}
function applyLayout(l, userChange = false) {
  const changed = !document.body.classList.contains('layout-' + l);
  document.body.classList.remove('layout-masonry', 'layout-list', 'layout-compact');
  document.body.classList.add('layout-' + l);
  savePreference(LAYOUT_KEY, l);
  document.querySelectorAll('[data-layout]').forEach((b) => {
    b.classList.toggle('layout-opt--active', b.dataset.layout === l);
  });
  pulseFeed(userChange && changed);
  if (l === 'masonry') {
    if (isXiaohongshu()) document.body.classList.add('feed-anim');
    else setTimeout(orderMasonryByTop, 120);
  }
}
function applyStyle(style, userChange = false) {
  const changed = document.documentElement.dataset.siteStyle !== style;
  document.documentElement.dataset.siteStyle = style;
  document.body.classList.toggle('style-glass', style === 'glass');
  for (const button of document.querySelectorAll('[data-style]')) {
    const selected = button.dataset.style === style;
    button.classList.toggle('layout-opt--active', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
  showMobileTheme(document.documentElement.dataset.mobileTheme);
  if (userChange) savePreference(STYLE_KEY, style);
  if (changed) {
    window.dispatchEvent(new Event('lightaria:style'));
    if (userChange) pulseFeed(true);
  }
}
// 从文章返回缓存页时，恢复用户刚选择的风格和外观。
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  const style = readPreference(STYLE_KEY);
  if (['xiaohongshu', 'glass'].includes(style)) applyStyle(style);
  const theme = readPreference(MOBILE_THEME_KEY);
  if (theme) showMobileTheme(theme);
});
function applyBg(on) {
  document.body.classList.toggle('has-bg', on);
  savePreference(BG_KEY, on ? 'on' : 'off');
  document.querySelectorAll('[data-bg]').forEach((b) => {
    b.classList.toggle('layout-opt--active', (b.dataset.bg === 'on') === on);
  });
  // 背景图亮度：仅在显示背景图时可调节（带过渡动画）
  const bgDimGroup = document.getElementById('bgDimGroup');
  if (bgDimGroup) bgDimGroup.classList.toggle('bg-dim-hidden', !on);
}
// 主题色：切换 --lg-accent 系变量；无背景图模式下背景光斑同步换色
const ACCENT_KEY = 'lightaria-accent';
function hexToRgbaJs(hex, a) {
  const h = String(hex || '').replace('#', '');
  if (h.length !== 6) return 'rgba(102,204,255,' + a + ')';
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
function applyAccent(c) {
  const root = document.documentElement.style;
  root.setProperty('--lg-accent', hexToRgbaJs(c, 0.28));
  root.setProperty('--lg-accent-border', hexToRgbaJs(c, 0.55));
  root.setProperty('--lg-accent-solid', c);
  // 无背景图模式的背景光斑：跟随主题色（同色系不同强度）
  root.setProperty('--bg-blob-1', hexToRgbaJs(c, 0.38));
  root.setProperty('--bg-blob-2', hexToRgbaJs(c, 0.32));
  root.setProperty('--bg-blob-3', hexToRgbaJs(c, 0.26));
  root.setProperty('--bg-blob-4', hexToRgbaJs(c, 0.22));
  savePreference(ACCENT_KEY, c);
  document.querySelectorAll('[data-accent]').forEach((b) => {
    b.classList.toggle('color-opt--active', b.dataset.accent === c);
  });
}
applyAccent(readPreference(ACCENT_KEY) || document.body.dataset.defaultAccent || '#66ccff');
document.querySelectorAll('[data-accent]').forEach((b) =>
  b.addEventListener('click', () => applyAccent(b.dataset.accent))
);
// 初始：本地记忆优先，否则按设备宽度选配置默认（电脑/手机可分开设置）
const defLayout = (mobileViewport.matches ? document.body.dataset.layoutMobile : document.body.dataset.layoutDesktop) || 'masonry';
const defBg = document.body.dataset.defaultBg === 'true';
const defBlur = document.body.dataset.defaultBlur || '16';
applyLayout(readPreference(LAYOUT_KEY) || defLayout);
applyStyle(document.documentElement.dataset.siteStyle);
applyBg(readPreference(BG_KEY) ? readPreference(BG_KEY) === 'on' : defBg);

// 玻璃模糊度滑杆
const blurRange = document.getElementById('blurRange');
function applyBlur(v) {
  document.documentElement.style.setProperty('--lg-blur', v + 'px');
  if (blurRange) blurRange.value = v;
  savePreference(BLUR_KEY, v);
}
applyBlur(readPreference(BLUR_KEY) || defBlur);
blurRange?.addEventListener('input', () => applyBlur(blurRange.value));

// 背景亮度滑杆（100% = 不压暗最亮，0 = 全黑；内部转压暗强度 dim = (100-p)/100）
const BG_DIM_KEY = 'photo-blog-bgdim';
const bgDimRange = document.getElementById('bgDimRange');
function applyBgDim(p) {
  const dim = Math.max(0, Math.min(1, (100 - p) / 100));
  document.documentElement.style.setProperty('--bg-dim', String(dim));
  if (bgDimRange) bgDimRange.value = p;
  savePreference(BG_DIM_KEY, p);
}
const defBgDim = parseFloat(document.body.dataset.defaultBgdim || '0.55');
const defBgDimPct = Math.round((1 - Math.max(0, Math.min(1, defBgDim))) * 100);
const savedBgDimPct = parseInt(readPreference(BG_DIM_KEY), 10);
applyBgDim(Number.isNaN(savedBgDimPct) ? defBgDimPct : savedBgDimPct);
bgDimRange?.addEventListener('input', () => applyBgDim(bgDimRange.value));

// 正文字号滑杆
const fontRange = document.getElementById('fontRange');
const FONT_KEY = 'photo-blog-font';
function applyFont(v) {
  document.documentElement.style.setProperty('--md-font-size', v + 'px');
  if (fontRange) fontRange.value = v;
  savePreference(FONT_KEY, v);
}
const defFont = document.body.dataset.defaultFont || '17';
applyFont(readPreference(FONT_KEY) || defFont);
fontRange?.addEventListener('input', () => applyFont(fontRange.value));

// 设置面板选项（布局/风格/背景/信息流模式）
document.querySelectorAll('.layout-opt').forEach((b) =>
  b.addEventListener('click', () => {
    if (b.dataset.layout) applyLayout(b.dataset.layout, true);
    if (b.dataset.style) applyStyle(b.dataset.style, true);
    if (b.dataset.bg) applyBg(b.dataset.bg === 'on');
    if (b.dataset.feed) applyFeed(b.dataset.feed);
  })
);

// 主页展示模式：'paged'（分页）/'infinite'（无限流）—— 与首页 index.astro 通过 localStorage + 事件联动
const FEED_KEY = 'lightaria-feed-mode';
const defFeed = document.body.dataset.defaultFeed || 'paged';
function applyFeed(m) {
  savePreference(FEED_KEY, m);
  document.querySelectorAll('[data-feed]').forEach((b) => {
    b.classList.toggle('layout-opt--active', b.dataset.feed === m);
  });
  window.dispatchEvent(new CustomEvent('lightaria:feed', { detail: m }));
}
applyFeed(readPreference(FEED_KEY) || defFeed);
