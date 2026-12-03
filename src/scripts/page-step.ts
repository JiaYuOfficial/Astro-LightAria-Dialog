// 页码在原地切换，只移动更新的内容，保留分页按钮的位置。
export function animatePageStep(content: HTMLElement | null, step: number) {
  if (!content || !step || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const animation of content.getAnimations()) {
    if (animation.id === 'page-step') animation.cancel();
  }
  const offset = Math.sign(step) * 14;
  content.animate([
    { transform: `translateX(${offset}px)`, opacity: 0.42,
      clipPath: `inset(0 ${Math.max(0, offset)}px 0 ${Math.max(0, -offset)}px)` },
    { transform: 'translateX(0)', opacity: 1, clipPath: 'inset(0)' },
  ], { id: 'page-step', duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
}
