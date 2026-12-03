// 图片灯箱：点击正文 / 图集 / 动态图片放大（支持多图 + 缩略图预览 + 键盘翻页）
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxThumbs = document.getElementById('lightboxThumbs');
let lbImages = [], lbIndex = 0;
function collectImages() {
  // hero 封面不可点击预览；图集轮播图与正文图、动态图可预览
  return Array.from(document.querySelectorAll('.md img, .gallery__slide img, .moment-img'));
}
function renderLightbox(animateSwap = false) {
  const img = lbImages[lbIndex];
  if (!img) return;
  const nextSrc = img.currentSrc || img.src;
  const applySrc = () => {
    lightboxImg.src = nextSrc;
    lightboxImg.alt = img.alt || '';
    lightboxImg.style.opacity = '';
  };
  if (animateSwap && lightboxImg.src && lightboxImg.src !== nextSrc && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lightboxImg.style.opacity = '0.25';
    requestAnimationFrame(applySrc);
  } else {
    applySrc();
  }
  lightboxThumbs.querySelector('.lightbox__thumb--active')?.classList.remove('lightbox__thumb--active');
  const thumb = lightboxThumbs.children[lbIndex];
  if (thumb) {
    thumb.classList.add('lightbox__thumb--active');
    thumb.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}
function openLightboxAt(img) {
  lbImages = collectImages();
  lbIndex = lbImages.indexOf(img);
  if (lbIndex < 0) return;
  const many = lbImages.length > 1;
  lightboxPrev.style.display = many ? '' : 'none';
  lightboxNext.style.display = many ? '' : 'none';
  lightboxThumbs.style.display = many ? '' : 'none';
  lightboxThumbs.innerHTML = '';
  lbImages.forEach((im, i) => {
    const t = document.createElement('img');
    t.loading = 'lazy';
    t.decoding = 'async';
    t.src = im.currentSrc || im.src;
    t.alt = im.alt || '';
    t.className = 'lightbox__thumb';
    t.addEventListener('click', () => { lbIndex = i; renderLightbox(true); });
    lightboxThumbs.appendChild(t);
  });
  window.openPanel(lightbox);
  renderLightbox(false);
}
function stepLightbox(d) {
  if (!lbImages.length) return;
  lbIndex = (lbIndex + d + lbImages.length) % lbImages.length;
  renderLightbox(true);
}
document.addEventListener('click', (e) => {
  // 与 collectImages 保持一致：hero 封面不可预览，正文/图集/动态图可预览
  const img = e.target.closest('.md img, .gallery__slide img, .moment-img');
  if (!img) return;
  openLightboxAt(img);
});
lightboxClose?.addEventListener('click', () => { window.closePanel(lightbox); });
lightboxPrev?.addEventListener('click', () => stepLightbox(-1));
lightboxNext?.addEventListener('click', () => stepLightbox(1));
lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) window.closePanel(lightbox); });
document.addEventListener('keydown', (e) => {
  if (lightbox.hidden) return;
  if (e.key === 'ArrowLeft') stepLightbox(-1);
  if (e.key === 'ArrowRight') stepLightbox(1);
  if (e.key === 'Escape') window.closePanel(lightbox);
});
