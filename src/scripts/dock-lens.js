// 扁平模式底栏液态玻璃可拖动选择器：
// 支持鼠标/触摸按住底栏横向拖动高亮玻璃胶囊预览并切换页面，带弹性阻尼、速度形变与高光折射。
(() => {
  const DOCK_FROM_KEY = 'lightaria-dock-from';
  const DRAG_THRESHOLD = 4;
  const tabbar = document.getElementById('page-actions');
  if (!tabbar) return;

  const isFlat = () => document.documentElement.dataset.siteStyle === 'xiaohongshu';
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const navItems = () => Array.from(tabbar.querySelectorAll(':scope > a.lg-search-btn[href]'));

  const lens = document.createElement('div');
  lens.className = 'tabbar__lens';
  lens.setAttribute('aria-hidden', 'true');

  let activeItem = null;
  let hoveredItem = null;
  let dragging = false;
  let pointerId = null;
  let startX = 0;
  let grabOffset = 0;
  let suppressClick = false;
  let suppressTimer = 0;
  let navTimer = 0;
  let rafId = 0;

  // 弹簧物理状态（用于拖拽期 60/120fps 顺滑跟随与液态形变）
  const spring = {
    x: 0,
    w: 0,
    vx: 0,
    lift: 0,
    targetX: 0,
    targetW: 0,
    glintX: 50,
    running: false,
  };

  function getDockMetrics() {
    const items = navItems();
    if (!items.length) return null;
    const dockRect = tabbar.getBoundingClientRect();
    const first = items[0];
    const last = items[items.length - 1];
    return {
      items,
      dockRect,
      minX: first.offsetLeft,
      maxRight: last.offsetLeft + last.offsetWidth,
      top: first.offsetTop,
      height: first.offsetHeight,
    };
  }

  function applyLensTransform(x, w, scaleX = 1, scaleY = 1, glintX = 50) {
    lens.style.setProperty('--lens-x', `${x.toFixed(2)}px`);
    lens.style.setProperty('--lens-w', `${w.toFixed(2)}px`);
    lens.style.setProperty('--lens-sx', scaleX.toFixed(4));
    lens.style.setProperty('--lens-sy', scaleY.toFixed(4));
    lens.style.setProperty('--lens-glint-x', `${glintX.toFixed(1)}%`);
  }

  function setLensVertical(metrics) {
    if (!metrics) return;
    lens.style.top = `${metrics.top}px`;
    lens.style.height = `${metrics.height}px`;
  }

  function setHovered(next) {
    if (hoveredItem === next) return;
    hoveredItem?.removeAttribute('data-lens-hover');
    hoveredItem = next;
    hoveredItem?.setAttribute('data-lens-hover', 'true');
  }

  function findItemAtCenter(centerX, items) {
    let best = items[0];
    let bestDist = Infinity;
    for (const item of items) {
      const mid = item.offsetLeft + item.offsetWidth / 2;
      const dist = Math.abs(centerX - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = item;
      }
    }
    return best;
  }

  function stopSpring() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    spring.running = false;
  }

  function tickSpring() {
    rafId = 0;
    if (!dragging) {
      spring.running = false;
      return;
    }
    const stiffness = 0.28;
    const damping = 0.72;
    const force = (spring.targetX - spring.x) * stiffness;
    spring.vx = (spring.vx + force) * damping;
    spring.x += spring.vx;
    spring.w += (spring.targetW - spring.w) * 0.26;
    spring.lift += (1 - spring.lift) * 0.28;

    // 速度驱动液态玻璃微拉伸：抓握时平滑膨胀，快速拖动时横向舒展、纵向轻压，停稳后回弹饱满
    const speed = Math.min(Math.abs(spring.vx), 26);
    const stretch = reducedMotion() ? 0 : (speed / 26) * 0.14;
    const lift = reducedMotion() ? 0 : spring.lift;
    const sx = 1 + lift * 0.06 + stretch;
    const sy = 1 + lift * 0.11 - stretch * 0.45;

    // 镜面高光随速度与方向偏移，呈现弧面玻璃折射光带
    const targetGlint = 50 + Math.max(-30, Math.min(30, spring.vx * 2.4));
    spring.glintX += (targetGlint - spring.glintX) * 0.24;

    applyLensTransform(spring.x, spring.w, sx, sy, spring.glintX);

    if (
      Math.abs(spring.targetX - spring.x) > 0.15 ||
      Math.abs(spring.vx) > 0.15 ||
      Math.abs(spring.targetW - spring.w) > 0.15 ||
      Math.abs(1 - spring.lift) > 0.01
    ) {
      rafId = requestAnimationFrame(tickSpring);
    } else {
      spring.x = spring.targetX;
      spring.w = spring.targetW;
      spring.vx = 0;
      spring.lift = 1;
      applyLensTransform(spring.x, spring.w, 1 + lift * 0.06, 1 + lift * 0.11, 50);
      spring.running = false;
    }
  }

  function kickSpring() {
    if (!spring.running) {
      spring.running = true;
      rafId = requestAnimationFrame(tickSpring);
    }
  }

  function snapToItem(item, animate = true) {
    const metrics = getDockMetrics();
    if (!metrics) return;
    setLensVertical(metrics);
    stopSpring();
    if (!item) {
      lens.classList.remove('is-visible');
      return;
    }
    const x = item.offsetLeft;
    const w = item.offsetWidth;
    spring.x = x;
    spring.w = w;
    spring.targetX = x;
    spring.targetW = w;
    spring.vx = 0;
    spring.glintX = 50;

    if (!animate || reducedMotion()) {
      lens.classList.add('is-instant');
      applyLensTransform(x, w, 1, 1, 50);
      lens.classList.add('is-visible');
      void lens.offsetWidth;
      lens.classList.remove('is-instant');
    } else {
      lens.classList.remove('is-instant');
      lens.classList.add('is-visible');
      applyLensTransform(x, w, 1, 1, 50);
    }
  }

  function detachWindowListeners() {
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
    window.removeEventListener('touchmove', onWindowTouchMove);
  }

  function syncDock(animateFromSaved = false) {
    if (!isFlat()) {
      stopSpring();
      detachWindowListeners();
      dragging = false;
      pointerId = null;
      setHovered(null);
      delete tabbar.dataset.lensReady;
      delete tabbar.dataset.pressing;
      delete tabbar.dataset.dragging;
      lens.remove();
      return;
    }
    const items = navItems();
    if (!items.length) return;
    if (lens.parentElement !== tabbar) tabbar.prepend(lens);
    for (const item of items) item.setAttribute('draggable', 'false');

    activeItem = items.find((el) => el.getAttribute('aria-current') === 'page') || null;
    const metrics = getDockMetrics();
    setLensVertical(metrics);

    let animated = false;
    if (animateFromSaved && activeItem && !reducedMotion()) {
      try {
        const raw = sessionStorage.getItem(DOCK_FROM_KEY);
        sessionStorage.removeItem(DOCK_FROM_KEY);
        if (raw) {
          const prev = JSON.parse(raw);
          const fromItem = items.find((el) => el.getAttribute('href') === prev.href);
          if (fromItem && fromItem !== activeItem && Date.now() - prev.t < 2000) {
            snapToItem(fromItem, false);
            requestAnimationFrame(() => snapToItem(activeItem, true));
            animated = true;
          }
        }
      } catch {
        // 存储不可用时直接停靠到当前项
      }
    }
    if (!animated) snapToItem(activeItem, false);
    tabbar.dataset.lensReady = 'true';
  }

  function beginDrag(e) {
    const metrics = getDockMetrics();
    if (!metrics) return;
    dragging = true;
    suppressClick = true;
    clearTimeout(suppressTimer);
    clearTimeout(navTimer);
    delete tabbar.dataset.pressing;
    tabbar.dataset.dragging = 'true';
    lens.classList.remove('is-instant');
    lens.classList.add('is-visible');
    try { tabbar.setPointerCapture(e.pointerId); } catch { /* 忽略不支持指针捕获的环境 */ }

    const localX = e.clientX - metrics.dockRect.left;
    const startItem = activeItem || findItemAtCenter(localX, metrics.items);
    const startW = startItem.offsetWidth;
    const startLeft = activeItem
      ? activeItem.offsetLeft
      : Math.max(metrics.minX, Math.min(metrics.maxRight - startW, localX - startW / 2));

    // 如果手指直接落在当前高亮胶囊上，保留相对抓握偏移；落在别处则以指尖为中心吸附跟随
    const insideActive = activeItem && localX >= startLeft && localX <= startLeft + startW;
    grabOffset = insideActive ? localX - startLeft : startW / 2;

    spring.x = startLeft;
    spring.w = startW;
    spring.vx = 0;
    spring.lift = 0;
    spring.glintX = 50;
    setLensVertical(metrics);
    updateDragPosition(e.clientX, metrics);
  }

  function updateDragPosition(clientX, cachedMetrics) {
    const metrics = cachedMetrics || getDockMetrics();
    if (!metrics) return;
    const localX = clientX - metrics.dockRect.left;
    const w = spring.w || metrics.items[0].offsetWidth;
    const rawX = localX - grabOffset;
    const minX = metrics.minX;
    const maxX = Math.max(minX, metrics.maxRight - w);

    // 边缘橡皮筋弹性阻尼
    let clampedX = rawX;
    if (rawX < minX) clampedX = minX + (rawX - minX) * 0.22;
    else if (rawX > maxX) clampedX = maxX + (rawX - maxX) * 0.22;

    const targetItem = findItemAtCenter(clampedX + w / 2, metrics.items);
    setHovered(targetItem);
    spring.targetX = clampedX;
    spring.targetW = targetItem.offsetWidth;

    if (reducedMotion()) {
      spring.x = clampedX;
      spring.w = targetItem.offsetWidth;
      applyLensTransform(spring.x, spring.w, 1, 1, 50);
    } else {
      kickSpring();
    }
  }

  function finishDrag(cancelled = false) {
    detachWindowListeners();
    delete tabbar.dataset.pressing;
    if (!dragging) {
      pointerId = null;
      return;
    }
    const target = cancelled ? activeItem : hoveredItem;
    dragging = false;
    stopSpring();
    if (pointerId !== null) {
      try {
        if (tabbar.hasPointerCapture(pointerId)) tabbar.releasePointerCapture(pointerId);
      } catch { /* 忽略 */ }
      pointerId = null;
    }
    delete tabbar.dataset.dragging;
    lens.classList.remove('is-instant');
    setHovered(null);

    const willNavigate = !cancelled && target && target.href && target !== activeItem;
    snapToItem(willNavigate ? target : activeItem, true);

    suppressTimer = window.setTimeout(() => { suppressClick = false; }, 160);

    if (willNavigate) {
      // 已经在本页完成平滑吸附，清除切页二次滑行标记避免目标页重复动画
      try { sessionStorage.removeItem(DOCK_FROM_KEY); } catch { /* 忽略 */ }
      const delay = reducedMotion() ? 0 : 145;
      navTimer = window.setTimeout(() => {
        window.location.href = target.href;
      }, delay);
    }
  }

  // 触屏按在底栏上拖动时彻底锁死浏览器滚动与橡皮筋页面拖动
  function onWindowTouchMove(e) {
    if (pointerId !== null && isFlat()) e.preventDefault();
  }

  function onPointerMove(e) {
    if (pointerId === null || e.pointerId !== pointerId || !isFlat()) return;
    const dx = e.clientX - startX;
    if (!dragging) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      beginDrag(e);
      return;
    }
    e.preventDefault();
    updateDragPosition(e.clientX);
  }

  function onPointerUp(e) {
    if (pointerId === null || e.pointerId !== pointerId) return;
    if (dragging) {
      e.preventDefault();
      finishDrag(false);
    } else {
      finishDrag(true);
    }
  }

  function onPointerCancel(e) {
    if (pointerId === null || e.pointerId !== pointerId) return;
    finishDrag(true);
  }

  tabbar.addEventListener('pointerdown', (e) => {
    if (!isFlat()) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!navItems().length) return;
    pointerId = e.pointerId;
    startX = e.clientX;
    dragging = false;
    tabbar.dataset.pressing = 'true';
    // 在 window 级跟踪，即使手指/鼠标上下微偏出底栏高度也不会丢手势或触发页面拖动
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('touchmove', onWindowTouchMove, { passive: false });
  });

  // 防止在底栏上长按/拖动链接被浏览器当成拖拽网页链接或滚动页面
  tabbar.addEventListener('dragstart', (e) => {
    if (isFlat()) e.preventDefault();
  });
  tabbar.addEventListener('touchmove', (e) => {
    if (isFlat()) e.preventDefault();
  }, { passive: false });

  // 拖拽松手后阻止底层 <a> 触发重复原生点击；普通轻点则记录起点供下一页丝滑衔接
  tabbar.addEventListener('click', (e) => {
    if (!isFlat()) return;
    if (suppressClick) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const link = e.target instanceof Element ? e.target.closest('a.lg-search-btn[href]') : null;
    if (!link || link === activeItem || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (activeItem) {
      try {
        sessionStorage.setItem(DOCK_FROM_KEY, JSON.stringify({
          href: activeItem.getAttribute('href'),
          t: Date.now(),
        }));
      } catch { /* 忽略 */ }
    }
    snapToItem(link, true);
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dragging) finishDrag(true);
  });

  const resizeObserver = new ResizeObserver(() => {
    if (!dragging) syncDock(false);
  });
  resizeObserver.observe(tabbar);

  window.addEventListener('lightaria:style', () => syncDock(false));
  window.addEventListener('pageshow', () => syncDock(false));
  document.fonts?.ready?.then(() => { if (!dragging) syncDock(false); });

  syncDock(true);
})();
