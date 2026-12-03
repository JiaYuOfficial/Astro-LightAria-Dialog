// 内容增强：代码块工具条、友链复制、封面比例自适应、图片懒加载淡入。
// 其中「代码块工具条」与「正文图片淡入」在加密文章解密后需要重跑，故抽成以 root 为参数的幂等函数。

function prepareCodeLines(code) {
  let lineCount = code.querySelectorAll(':scope > .line').length;
  if (!lineCount && !code.childElementCount && code.textContent) {
    // 纯文本代码也使用 Shiki 的行结构，保留源码中的换行和空行。
    const lines = code.textContent.split('\n');
    const endsWithNewline = lines.at(-1) === '';
    if (endsWithNewline) lines.pop();
    const content = document.createDocumentFragment();
    lines.forEach((text, index) => {
      const line = document.createElement('span');
      line.className = 'line';
      line.textContent = text;
      content.append(line);
      if (index < lines.length - 1 || endsWithNewline) content.append('\n');
    });
    code.replaceChildren(content);
    lineCount = lines.length;
  }
  if (lineCount >= 100) code.style.setProperty('--code-line-digits', String(lineCount).length);
  return lineCount > 0;
}

// 文章代码块：行号、语言标签和复制按钮。
// （Astro Shiki 渲染结构：<pre class="astro-code" data-language="xxx"><code>…）
function enhanceCodeBlocks(root) {
  root.querySelectorAll('.md pre').forEach((pre) => {
    // 幂等守卫：已注入过复制按钮的代码块直接跳过（解密后重跑时避免重复注入）
    if (pre.querySelector('.code-copy')) return;
    const code = pre.querySelector('code');
    if (!code) return;
    const hasCodeLines = prepareCodeLines(code);
    pre.classList.add('code-block');
    // 语言：优先 pre[data-language]，兜底 code class="language-*"
    const lang =
      pre.dataset.language ||
      ((code.className.match(/language-([\w+#.-]+)/) || [])[1] || '');
    if (lang) {
      const tag = document.createElement('span');
      tag.className = 'code-lang';
      tag.textContent = lang;
      pre.appendChild(tag);
    }
    // 复制按钮（右上角）
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy';
    btn.setAttribute('aria-label', '复制代码');
    btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
    btn.addEventListener('click', () => {
      const text = hasCodeLines ? code.textContent : code.innerText;
      const copy = async () => {
        try { await navigator.clipboard.writeText(text); }
        catch (e) {
          const ta = document.createElement('textarea');
          ta.value = text; document.body.appendChild(ta); ta.select();
          document.execCommand('copy'); document.body.removeChild(ta);
        }
      };
      copy().then(() => {
        btn.classList.add('is-copied');
        btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
        setTimeout(() => {
          btn.classList.remove('is-copied');
          btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
        }, 1500);
      });
    });
    pre.appendChild(btn);
  });
}

// 正文图片：懒加载（避免整页图同时下载）+ 加载完成淡入（消除闪白）
function enhanceMdImages(root) {
  root.querySelectorAll('.md img').forEach((im) => {
    if (!im.loading) im.loading = 'lazy';
    // 幂等守卫：同一张图不重复绑定 load 监听
    if (im.dataset.enhanced) return;
    im.dataset.enhanced = '1';
    im.addEventListener('load', () => im.classList.add('loaded'), { once: true });
    if (im.complete && im.naturalWidth) im.classList.add('loaded');
  });
}

// 表格自适应容器：宽屏保持 100% 全宽，窄屏平滑横向滚动
function enhanceTables(root) {
  root.querySelectorAll('.md table').forEach((table) => {
    if (table.parentElement?.classList.contains('md-table-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'md-table-wrap';
    table.parentNode?.insertBefore(wrap, table);
    wrap.appendChild(table);
  });
}

// 内容增强入口（可对指定子树重跑）
function enhanceContent(root) {
  enhanceCodeBlocks(root);
  enhanceTables(root);
  enhanceMdImages(root);
}
enhanceContent(document);

// 加密文章解密后：对注入的正文重跑增强。
// 必须重跑，否则代码块没有复制按钮，且 .md img 的 opacity 恒为 0（图片不可见）。
window.addEventListener('lightaria:decrypted', () => {
  enhanceContent(document.getElementById('decrypted-content') || document);
});

// 友链页：矩形行一键复制
document.querySelectorAll('.friends-info__copy').forEach((btn) => {
  btn.addEventListener('click', () => {
    const val = btn.getAttribute('data-value') || '';
    const copy = async () => {
      try { await navigator.clipboard.writeText(val); }
      catch (e) {
        const ta = document.createElement('textarea');
        ta.value = val; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); document.body.removeChild(ta);
      }
    };
    copy().then(() => {
      btn.classList.add('is-copied');
      btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
      }, 1500);
    });
  });
});

// 首页信息流封面图：加载完成淡入（消除滚动懒加载时的闪动）
document.querySelectorAll('.work-cover img').forEach((im) => {
  im.addEventListener('load', () => im.classList.add('loaded'), { once: true });
  if (im.complete && im.naturalWidth) im.classList.add('loaded');
});
