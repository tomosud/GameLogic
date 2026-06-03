/* GameLogic Docs — クライアントサイド Markdown ビューア
 *
 * 表示するMarkdownの一覧は次の順で取得する:
 *   1) manifest.json （tools/gen_manifest.py や GitHub Actions が自動生成）
 *   2) 上記が無ければ GitHub API でリポジトリ内の .md を自動列挙（github.io 上のみ）
 * どちらも相対パスで .md を fetch して marked でHTML化して表示する。
 */

const state = { files: [], current: null };

const legacyPaths = {
  'docs/01_MDA_translation.md': 'docs/MDA/translation.md',
  'docs/02_MDA_summary.md': 'docs/MDA/summary.md',
  'docs/03_MDA_explanation.md': 'docs/MDA/explanation.md',
  'docs/04_GameFlow_translation.md': 'docs/GameFlow/translation.md',
  'docs/05_GameFlow_summary.md': 'docs/GameFlow/summary.md',
  'docs/06_GameFlow_explanation.md': 'docs/GameFlow/explanation.md',
};

// ---- marked / highlight.js 設定 ----
if (window.marked) {
  marked.setOptions({
    gfm: true,
    breaks: false,
    highlight(code, lang) {
      if (window.hljs && lang && hljs.getLanguage(lang)) {
        try { return hljs.highlight(code, { language: lang }).value; } catch (_) {}
      }
      return code;
    },
  });
}

// ---- ファイル一覧の取得 ----
async function loadFileList() {
  try {
    const res = await fetch('manifest.json', { cache: 'no-cache' });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.files) && data.files.length) {
        setMeta(`manifest.json（${data.files.length}件 / 生成: ${data.generated || '不明'}）`);
        return data.files;
      }
    }
  } catch (_) { /* manifest が無ければフォールバックへ */ }
  const gh = await loadFromGitHub();
  if (gh.length) setMeta(`GitHub API 自動検出（${gh.length}件）`);
  return gh;
}

async function loadFromGitHub() {
  const host = location.hostname;
  if (!host.endsWith('github.io')) return [];
  const owner = host.split('.')[0];
  const parts = location.pathname.split('/').filter(Boolean);
  const repo = parts.length ? parts[0] : `${owner}.github.io`;
  const api = `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`;
  try {
    const res = await fetch(api);
    if (!res.ok) return [];
    const data = await res.json();
    const exclude = /^(\.|temp\/|tmp\/|node_modules\/|assets\/|tools\/)/;
    return (data.tree || [])
      .filter((n) => n.type === 'blob' && /\.md$/i.test(n.path) && !exclude.test(n.path))
      .map((n) => ({ path: n.path, title: n.path.split('/').pop().replace(/\.md$/i, '') }))
      .sort(sortFiles);
  } catch (_) {
    return [];
  }
}

function sortFiles(a, b) {
  const ra = a.path.toLowerCase() === 'readme.md';
  const rb = b.path.toLowerCase() === 'readme.md';
  if (ra !== rb) return ra ? -1 : 1;
  return a.path.localeCompare(b.path, 'ja');
}

// ---- サイドバー構築 ----
function buildSidebar(files) {
  const nav = document.getElementById('nav');
  nav.innerHTML = '';
  const groups = {};
  for (const f of files) {
    const segs = f.path.split('/');
    const seg = segs[0] === 'docs' && segs.length > 2 ? segs[1] : (f.path.includes('/') ? segs[0] : '（ルート）');
    (groups[seg] = groups[seg] || []).push(f);
  }
  for (const [group, items] of Object.entries(groups)) {
    const h = document.createElement('div');
    h.className = 'nav-group';
    h.textContent = group;
    nav.appendChild(h);
    for (const f of items) {
      const a = document.createElement('a');
      a.href = '#' + encodeURI(f.path);
      a.textContent = f.title || f.path;
      a.dataset.path = f.path;
      nav.appendChild(a);
    }
  }
}

function highlightActive() {
  document.querySelectorAll('#nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.path === state.current);
  });
}

function setMeta(text) {
  const el = document.getElementById('meta');
  if (el) el.textContent = text;
}

// ---- レンダリング ----
async function render(path) {
  const content = document.getElementById('content');
  path = resolveLegacyPath(path);
  const file = state.files.find((f) => f.path === path) || state.files[0];
  if (!file) {
    content.innerHTML = '<p>表示できる Markdown が見つかりませんでした。</p>';
    return;
  }
  state.current = file.path;
  highlightActive();
  try {
    const res = await fetch(encodeURI(file.path), { cache: 'no-cache' });
    if (!res.ok) throw new Error(String(res.status));
    const md = await res.text();
    const html = marked.parse(md);
    const safeHtml = window.DOMPurify ? DOMPurify.sanitize(html) : html;
    const tpl = document.createElement('template');
    tpl.innerHTML = safeHtml;
    addHeadingIds(tpl.content);
    rewriteLinks(tpl.content, file.path);
    rewriteImages(tpl.content, file.path);
    content.replaceChildren(tpl.content.cloneNode(true));
    document.title = (file.title || file.path) + ' — GameLogic Docs';
    window.scrollTo(0, 0);
    content.scrollTop = 0;
  } catch (e) {
    content.innerHTML = `<p>読み込みに失敗しました: <code>${file.path}</code>（${e.message}）</p>`;
  }
}

function addHeadingIds(root) {
  root.querySelectorAll('h1,h2,h3,h4').forEach((h) => {
    if (!h.id) h.id = slug(h.textContent);
  });
}

function slug(s) {
  return (s || '').trim().toLowerCase()
    .replace(/[^\w぀-ヿ㐀-鿿\- ]/g, '')
    .replace(/\s+/g, '-');
}

// 相対 .md リンク → ハッシュ遷移、その他の相対リンク → 別タブ、外部 → 別タブ
function rewriteLinks(root, basePath) {
  const baseDir = basePath.includes('/') ? basePath.slice(0, basePath.lastIndexOf('/') + 1) : '';
  root.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href) return;
    if (/^[a-z]+:\/\//i.test(href) || href.startsWith('//') || href.startsWith('mailto:')) {
      a.target = '_blank'; a.rel = 'noopener'; return;
    }
    if (href.startsWith('#')) return; // ページ内アンカー
    const [targetRaw, frag] = href.split('#');
    const resolved = normalizePath(baseDir + targetRaw);
    if (/\.md$/i.test(targetRaw)) {
      a.setAttribute('href', '#' + encodeURI(resolved) + (frag ? '#' + frag : ''));
    } else {
      a.setAttribute('href', encodeURI(resolved));
      a.target = '_blank'; a.rel = 'noopener';
    }
  });
}

function rewriteImages(root, basePath) {
  const baseDir = basePath.includes('/') ? basePath.slice(0, basePath.lastIndexOf('/') + 1) : '';
  root.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (shouldKeepUrl(src)) return;
    img.setAttribute('src', resolveRelativeUrl(src, baseDir));
  });
  root.querySelectorAll('img[srcset], source[srcset]').forEach((el) => {
    const srcset = el.getAttribute('srcset');
    if (!srcset) return;
    if (/\bdata:/i.test(srcset)) return;
    el.setAttribute('srcset', srcset.split(',').map((candidate) => {
      const parts = candidate.trim().split(/\s+/);
      if (!parts.length || shouldKeepUrl(parts[0])) return candidate.trim();
      parts[0] = resolveRelativeUrl(parts[0], baseDir);
      return parts.join(' ');
    }).join(', '));
  });
}

function shouldKeepUrl(url) {
  return !url || /^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//') || url.startsWith('/');
}

function resolveRelativeUrl(url, baseDir) {
  const match = url.match(/^([^?#]*)(.*)$/);
  const path = match ? match[1] : url;
  const suffix = match ? match[2] : '';
  if (!path) return url;
  return encodeURI(normalizePath(baseDir + path)) + suffix;
}

function normalizePath(p) {
  const out = [];
  for (const seg of p.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') out.pop();
    else out.push(seg);
  }
  return out.join('/');
}

function scrollToId(id) {
  if (!id) return;
  const el = document.getElementById(id) || document.getElementById(slug(id));
  if (el) el.scrollIntoView();
}

// ---- ルーティング ----
function onHashChange() {
  const raw = decodeURI(location.hash.slice(1));
  if (!raw) { render(defaultPath()); return; }
  const [p, frag] = raw.split('#');
  const path = resolveLegacyPath(p);
  if (state.files.some((f) => f.path === path)) {
    if (path !== p) {
      location.replace('#' + encodeURI(path) + (frag ? '#' + frag : ''));
      return;
    }
    if (path !== state.current) render(path).then(() => scrollToId(frag));
    else scrollToId(frag);
  } else {
    scrollToId(raw); // ページ内アンカー扱い
  }
}

function resolveLegacyPath(path) {
  return legacyPaths[path] || path;
}

function defaultPath() {
  const readme = state.files.find((f) => f.path.toLowerCase() === 'readme.md');
  return readme ? readme.path : (state.files[0] && state.files[0].path);
}

// ---- 起動 ----
async function main() {
  state.files = await loadFileList();
  buildSidebar(state.files);

  const filter = document.getElementById('filter');
  filter.addEventListener('input', () => {
    const q = filter.value.toLowerCase();
    document.querySelectorAll('#nav a').forEach((a) => {
      const hit = a.textContent.toLowerCase().includes(q) || a.dataset.path.toLowerCase().includes(q);
      a.style.display = hit ? '' : 'none';
    });
  });

  const sidebar = document.getElementById('sidebar');
  document.getElementById('menuToggle').addEventListener('click', () => sidebar.classList.toggle('open'));
  document.getElementById('nav').addEventListener('click', (e) => {
    if (e.target.tagName === 'A') sidebar.classList.remove('open');
  });

  window.addEventListener('hashchange', onHashChange);

  if (location.hash) onHashChange();
  else render(defaultPath());
}

main();
