(function(){

/* ===== 阅读站视图切换（合并版：页内全屏层，不跳新窗口） ===== */
(function(){
  function bind(){
    var rv = document.getElementById('readview');
    if(!rv) return;
    function showRead(e){
      if (e) e.preventDefault();
      rv.style.display='block';
      window.scrollTo(0,0);
      history.replaceState(null,'','#read');
    }
    function hideRead(){
      rv.style.display='none';
      window.scrollTo(0,0);
      history.replaceState(null,'','#top');
    }
    document.querySelectorAll('a[href="read.html"]').forEach(function(a){
      a.addEventListener('click', showRead);
    });
    var back = document.getElementById('readBack');
    if(back) back.addEventListener('click', function(e){ e.preventDefault(); hideRead(); });
    if(location.hash === '#read') showRead();
  }
  if(document.readyState !== 'loading') bind();
  else document.addEventListener('DOMContentLoaded', bind);
})();


/* ========== 文章数据：改这里就能换内容 ========== */
const ARTICLES = [
  {
    id: 'start',
    title: '开篇：把想留的东西放进来',
    date: '2026-12-15',
    md: `# 开篇：把想留的东西放进来

夜里翻开的每一页，都停在这片深蓝里。

## 它是什么

一个**单文件**的网页：不需要服务器、不需要数据库，一个 \`index.html\` 就装下了目录、正文排版和下载功能。

- 左侧是文章目录，顶部带搜索框，输入关键词即时筛选
- 右侧是玻璃质感的阅读面板，长文自动排版
- 右上角可以切换深浅色，选择会被记住
- 「下载」页可以把任意一篇导出成 Markdown 或纯文本，**保存位置由你挑**

## 为什么用玻璃

> 玻璃的好处是它不遮挡背景。字在上面，星空在下面，两层都还在。

半透明的面板压不住夜色，反而把光揉软了。读长文的时候，眼睛会舒服一点。

---

*——写于一个灯忘了关的深夜*`
  },
  {
    id: 'notes',
    title: '深夜读书笔记 · 三则',
    date: '2026-12-12',
    md: `# 深夜读书笔记 · 三则

## 一、关于安静

读得越慢，记住的越多。快读得到的是一份**目录**，慢读才得到书本身。

## 二、关于划线

划线是写给未来的自己的一封信，可惜未来的自己很少回信。所以偶尔要回头翻一翻。

- 划了没回看的句子，本质上没读过
- 回看三遍以上的句子，才算是自己的

## 三、关于放下

有些书读不下去，不是你的问题，也不是书的问题，只是**时间没对上**。放回架子上，过两年再拿。

> 一本书最好的位置，未必是读完的那一页，也可能是合上的那一刻。`
  },
  {
    id: 'howto',
    title: '使用说明：怎么加一篇新文章',
    date: '2026-12-10',
    md: `# 使用说明：怎么加一篇新文章

整个站点只有一个 \`index.html\` 文件，文章都写在文件里的 \`ARTICLES\` 数组里。

## 第一步：复制一段结构

\`\`\`js
{
  id: 'my-post',              // 唯一标识，英文，别重复
  title: '文章标题',
  date: '2026-12-20',
  md: \`# 标题

正文内容，支持 Markdown。\`
}
\`\`\`

## 第二步：粘到数组最前面

打开文件搜索 \`const ARTICLES = [\`，把你的段落粘在方括号后面第一行，保存。

刷新页面，新文章就出现在目录最上面了，搜索也能搜到它。

## 支持的写法

- **标题**：\`# 一级\`、\`## 二级\`
- **强调**：\`**加粗**\`、\`*斜体*\`
- **列表**：\`- 无序\`、\`1. 有序\`
- **引用**：行首写 \`>\`
- **代码**：三个反引号包起来

## 小提示

- 文章越多，页面越大；超过五十篇建议拆成多个文件
- 想换配色，只改文件顶部 \`:root\` 与 \`body.light\` 里的变量就行`
  }
];

/* ========== 工具 ========== */
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

/* ========== 章节切分（Markdown 标题 + 小说章节行） ========== */
const CN_NUM = '零一二三四五六七八九十百千万两';
const CHAPTER_RE = new RegExp(
  '^\\s*(' +
  '#{1,6}\\s+[^#\\n]+' +                                   // Markdown 标题
  '|第\\s*[0-9零一二三四五六七八九十百千万两]+\\s*[章节回卷集部篇]\\s*[\\s、:：．.·\\-—]*[^\\n]{0,40}' + // 第X章/回/卷
  '|Chapter\\s+[0-9]+[\\s:：.\\-—]*[^\\n]{0,40}' +          // Chapter X
  '|[0-9]+[\\s、.．:：\\-—][^\\n]{2,40}' +                  // 1. / 一、 式序号（保守，需配合短行）
  '|[' + CN_NUM + ']+[、.．:：][^\\n]{2,40}' +               // 一、二、
  ')\\s*$'
);

function splitChapters(text){
  const lines = String(text).replace(/\r\n?/g,'\n').split('\n');
  const chapters = [];
  let cur = { title: '正文', body: [] };
  let seenTitle = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { cur.body.push(''); continue; }
    const m = line.match(CHAPTER_RE);
    // 序号行要求较短（<40 字）且单独成行，避免误切正文
    if (m && line.length <= 40 && !/^第[0-9]+$/.test(line)) {
      // 去掉 Markdown # 前缀作为章节名
      const title = line.replace(/^#{1,6}\s+/, '').replace(/^[#\s]+/, '').trim();
      if (seenTitle || chapters.length > 0) {
        chapters.push(cur);
      }
      cur = { title: title || '章节', body: [] };
      seenTitle = true;
    } else {
      cur.body.push(raw);
    }
  }
  chapters.push(cur);
  // 清理每章首尾空行
  chapters.forEach(c => {
    let b = c.body;
    while (b.length && !b[0].trim()) b.shift();
    while (b.length && !b[b.length-1].trim()) b.pop();
    c.body = b.join('\n');
  });
  return chapters.filter(c => c.body.trim() || chapters.length === 1);
}

/* 文章 → 章节列表（缓存在文章对象上） */
function getChapters(a){
  if (!a) return [];
  if (a._chapters) return a._chapters;
  const raw = stripLeadingTitle(a.md);
  const chs = splitChapters(raw);
  a._chapters = chs;
  return chs;
}

/* 章内查找：返回命中片段列表 */
function findInChapter(text, q){
  if (!q) return [];
  const idx = [];
  const lower = text.toLowerCase();
  const needle = q.toLowerCase();
  let pos = 0;
  while (pos < lower.length) {
    const i = lower.indexOf(needle, pos);
    if (i < 0) break;
    idx.push(i);
    pos = i + needle.length;
  }
  return idx;
}

/* 高亮一段文本里的所有命中词 */
function highlightText(text, q){
  if (!q) return esc(text);
  const lower = text.toLowerCase();
  const needle = q.toLowerCase();
  let out = '', pos = 0, i;
  while ((i = lower.indexOf(needle, pos)) >= 0) {
    out += esc(text.slice(pos, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>';
    pos = i + q.length;
  }
  out += esc(text.slice(pos));
  return out;
}

/* ========== Markdown 渲染 ========== */
function renderMarkdown(src){
  const store = [];
  const hold = html => { store.push(html); return '\u0000' + (store.length - 1) + '\u0000'; };

  let s = String(src).replace(/\r\n?/g, '\n');

  // 代码块 / 行内代码先抽出来，避免被后续规则破坏
  s = s.replace(/```[^\n]*\n([\s\S]*?)```/g, (m, code) =>
    hold('<pre class="code"><code>' + esc(code.replace(/\n$/, '')) + '</code></pre>'));
  s = s.replace(/`([^`\n]+)`/g, (m, code) => hold('<code class="ic">' + esc(code) + '</code>'));

  s = esc(s);

  const inline = t => t
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/~~([^~\n]+)~~/g, '<del>$1</del>')
    .replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

  const out = [];
  let listType = null;
  let para = [];
  const flushPara = () => {
    if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; }
  };
  const closeList = () => { if (listType) { out.push('</' + listType + '>'); listType = null; } };

  for (const raw of s.split('\n')) {
    const line = raw.trim();
    if (!line) { flushPara(); closeList(); continue; }

    // 代码块占位符单独成块
    if (/^\u0000\d+\u0000$/.test(line)) { flushPara(); closeList(); out.push(line); continue; }

    let m;
    if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
      flushPara(); closeList();
      const lv = m[1].length;
      out.push('<h' + lv + '>' + inline(m[2]) + '</h' + lv + '>');
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) { flushPara(); closeList(); out.push('<hr>'); continue; }
    if ((m = line.match(/^(?:&gt;|>)\s?(.*)$/))) {
      flushPara(); closeList();
      out.push('<blockquote><p>' + inline(m[1]) + '</p></blockquote>');
      continue;
    }
    if ((m = line.match(/^[-*+]\s+(.*)$/))) {
      flushPara();
      if (listType !== 'ul') { closeList(); out.push('<ul>'); listType = 'ul'; }
      out.push('<li>' + inline(m[1]) + '</li>');
      continue;
    }
    if ((m = line.match(/^\d+[.)]\s+(.*)$/))) {
      flushPara();
      if (listType !== 'ol') { closeList(); out.push('<ol>'); listType = 'ol'; }
      out.push('<li>' + inline(m[1]) + '</li>');
      continue;
    }
    para.push(line);
  }
  flushPara(); closeList();

  return out.join('\n').replace(/\u0000(\d+)\u0000/g, (m, i) => store[Number(i)]);
}

/* 去掉正文开头与标题重复的一级标题 */
function stripLeadingTitle(md){
  const lines = String(md).split('\n');
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i++;
  if (i < lines.length && /^#\s+/.test(lines[i].trim())) {
    lines.splice(i, 1);
    if (lines[i] !== undefined && !lines[i].trim()) lines.splice(i, 1);
  }
  return lines.join('\n');
}

/* ========== 纯文本导出 ========== */
function toPlainText(md){
  return md
    .replace(/```[^\n]*\n([\s\S]*?)```/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^[-*+]\s+/gm, '· ')
    .replace(/^(-{3,}|\*{3,})$/gm, '————————')
    .trim();
}

/* ========== 保存文件：优先自选位置 ========== */
function fallbackDownload(name, content, mime){
  const blob = new Blob([content], { type: mime + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function saveFile(name, content, mime, desc){
  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const dot = name.lastIndexOf('.');
      const ext = dot > 0 ? name.slice(dot) : '';
      const handle = await window.showSaveFilePicker({
        suggestedName: name,
        types: [{ description: desc || '文件', accept: { [mime]: ext ? [ext] : [] } }]
      });
      const w = await handle.createWritable();
      await w.write(content);
      await w.close();
      toast('已保存到你选择的位置 ✓');
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') { toast('已取消保存'); return; }
    }
  }
  fallbackDownload(name, content, mime);
  toast('已按浏览器默认方式下载');
}

/* ========== 提示 ========== */
let toastTimer = null;
function toast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
}

/* ========== 主题 ========== */
/* 默认深色；用户手动切换后记住选择。不再跟随系统浅色，避免和主页深空风格冲突 */
function applyTheme(mode){
  const light = mode === 'light';
  document.body.classList.toggle('light', light);
  try { localStorage.setItem('xky-theme', light ? 'light' : 'dark'); } catch (e) {}
  const btn = document.getElementById('themeBtn');
  if (btn) btn.title = light ? '切换到深色' : '切换到浅色';
}
(function initTheme(){
  let saved = null;
  try { saved = localStorage.getItem('xky-theme'); } catch (e) {}
  if (!saved) saved = 'dark';
  applyTheme(saved);
})();

/* ========== 阅读偏好：字号 / 字色 / 背景（本地记忆） ========== */
const PREF_KEY = 'xky-read-pref';
const DEFAULT_PREF = { fontSize: 16, lineHeight: 1.9, textColor: '#3a2a1a', bgMode: 'default', fontFamily: 'shoujin', sound: false };
let pref = loadPref();
function loadPref(){
  try {
    const p = JSON.parse(localStorage.getItem(PREF_KEY));
    return Object.assign({}, DEFAULT_PREF, p || {});
  } catch (e) { return Object.assign({}, DEFAULT_PREF); }
}
function savePref(){
  try { localStorage.setItem(PREF_KEY, JSON.stringify(pref)); } catch (e) {}
}
/* 阅读背景配色方案：键名 → 渐变背景 + 配套文字色 */
const BG_SCHEMES = {
  default:  { bg: '', fg: '' },
  /* 云间暖杏：浅杏渐变，深棕字 */
  warmapricot: { bg: 'linear-gradient(160deg,#FFF8F0,#F7E7D6)', fg: '#6b4a2b' },
  /* 桃霞浅粉：浅粉渐变，砖红字 */
  peachpink:   { bg: 'linear-gradient(160deg,#FFF5F2,#F8D7CF)', fg: '#8a3a2e' },
  /* 浅金秋禾：暖米黄渐变，棕金字 */
  golden:      { bg: 'linear-gradient(160deg,#FFF9EE,#F6E3A8)', fg: '#7a5a20' },
  /* 青茶浅褐：米褐渐变，深咖字 */
  teabrown:    { bg: 'linear-gradient(160deg,#F6F1EA,#E3D2BC)', fg: '#5a4028' },
  /* 茶棕 #6B584C 深棕底，浅字 */
  chabrown:    { bg: 'linear-gradient(160deg,#6B584C,#4e3f33)', fg: '#f0e6d6' },
  /* 黛青 #334ADB 深蓝灰底，浅字 */
  daiqing:     { bg: 'linear-gradient(160deg,#334ADB,#2636a8)', fg: '#e8ecff' },
  paper:   { bg: 'linear-gradient(160deg,#f7f1de,#ece0c2)', fg: '#3a2f1d' },
  night:   { bg: 'linear-gradient(160deg,#101826,#0a101c)', fg: '#dce8f5' },
  slate:   { bg: 'linear-gradient(160deg,#22303e,#16202c)', fg: '#d8e6f2' },
  mint:    { bg: 'linear-gradient(160deg,#e6f2e8,#cfe6d4)', fg: '#1f3d2a' },
  rose:    { bg: 'linear-gradient(160deg,#f6e3e6,#efd0d6)', fg: '#4a1f28' },
  ocean:   { bg: 'linear-gradient(160deg,#dceaf5,#c3dcee)', fg: '#16324a' },
  charcoal:{ bg: 'linear-gradient(160deg,#2a2d33,#1a1c20)', fg: '#e6e9ee' }
};
/* 成套配色：点背景色块时，自动带上配套字色 */
const BG_PAIR = {
  warmapricot: '#6b4a2b',
  peachpink:   '#8a3a2e',
  golden:      '#7a5a20',
  teabrown:    '#5a4028',
  chabrown:    '#f0e6d6',
  daiqing:     '#e8ecff',
  paper:       '#3a2f1d',
  night:       '#dce8f5',
  slate:       '#d8e6f2',
  mint:        '#1f3d2a',
  rose:        '#4a1f28',
  ocean:       '#16324a',
  charcoal:    '#e6e9ee'
};
function applyPref(){
  const tc = pref.textColor || '#3a2a1a';
  const lh = pref.lineHeight || 1.9;
  const ff = pref.fontFamily || 'system';
  const FONT_STACK = {
    system: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    song:   "SimSun, 'Songti SC', serif",
    kai:    "KaiTi, 'STKaiti', serif",
    hei:    "'Microsoft YaHei', 'PingFang SC', sans-serif",
    shoujin: "'Ma Shan Zheng', 'ShouJin Shu', 'ShouJin', '瘦金体', 'STShouJin', KaiTi, serif"
  };
  // 阅读页正文：直接给 prose 及其内部文字上色，避免被 CSS 的 color:var(--text) 盖掉
  const prose = document.querySelector('#readview .prose');
  if (prose) {
    prose.style.fontSize = pref.fontSize + 'px';
    prose.style.lineHeight = lh;
    prose.style.fontFamily = FONT_STACK[ff] || FONT_STACK.system;
    prose.style.color = tc;
    prose.querySelectorAll('*').forEach(n => { n.style.color = tc; });
  }
  const cv = document.querySelector('#readview .content');
  if (cv) {
    // 自定义背景：bgMode 以 'custom:' 开头，后面跟颜色值
    if (pref.bgMode && pref.bgMode.startsWith('custom:')) {
      cv.style.background = pref.bgMode.slice(7);
      cv.style.color = tc;
    } else if (pref.bgMode === 'default') {
      cv.style.background = '';
      cv.style.color = '';
    } else {
      const sc = BG_SCHEMES[pref.bgMode] || BG_SCHEMES.default;
      cv.style.background = sc.bg;
      cv.style.color = tc;
    }
  }
  // 主页只同步字号，字色保持主页原生深空配色，不被阅读偏好覆盖
  const home = document.querySelector('main#top');
  if (home) {
    home.style.setProperty('--home-fs', pref.fontSize + 'px');
  }
  // 同步取色器当前值
  const tp = document.querySelector('.txtPick');
  if (tp) tp.value = tc;
  const bp = document.querySelector('.bgPick');
  if (bp) {
    if (pref.bgMode && pref.bgMode.startsWith('custom:')) bp.value = pref.bgMode.slice(7);
    else bp.value = '#0b1a2a';
  }
  const v = document.getElementById('fontSizeVal');
  if (v) v.textContent = pref.fontSize + 'px';
  const lv = document.getElementById('lineHeightVal');
  if (lv) lv.textContent = (+(pref.lineHeight || 1.9)).toFixed(1);
  const hv = document.getElementById('homeFontSizeVal');
  if (hv) hv.textContent = pref.fontSize + 'px';
}

/* ========== 翻页音效（WebAudio 合成，无外部文件） ========== */
let audioCtx = null;
function playFlip(up){
  if (!pref.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(up ? 520 : 380, audioCtx.currentTime);
    o.frequency.exponentialRampToValueAtTime(up ? 680 : 300, audioCtx.currentTime + 0.12);
    g.gain.setValueAtTime(0.06, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.18);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + 0.2);
  } catch (e) {}
}

/* ========== 状态 ========== */
const state = {
  view: 'read',
  currentId: ARTICLES[0] ? ARTICLES[0].id : null,
  query: '',
  chapter: 0,
  readerQuery: '',
  readerHit: -1,
  imported: [],  // 运行时导入的书籍
  remote: []    // 从 GitHub files/ 目录拉取的 txt/md
};

function allArticles(){ return ARTICLES.concat(state.remote, state.imported); }
function currentArticle(){
  return allArticles().find(a => a.id === state.currentId) || allArticles()[0] || null;
}

/* 章内查找：在当前文章所有章节里搜，命中章节可跳转 */
function chapterHits(a, q){
  const chs = getChapters(a);
  if (!q) return [];
  return chs.map((c, i) => ({ i, n: findInChapter(c.body, q).length })).filter(x => x.n > 0);
}

function filteredArticles(){
  const q = state.query.trim().toLowerCase();
  const pool = allArticles();
  if (!q) return pool;
  return pool.filter(a =>
    a.title.toLowerCase().includes(q) || String(a.md).toLowerCase().includes(q)
  );
}

function highlight(title){
  const q = state.query.trim();
  if (!q) return esc(title);
  const idx = title.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return esc(title);
  return esc(title.slice(0, idx)) + '<mark>' + esc(title.slice(idx, idx + q.length)) + '</mark>' + esc(title.slice(idx + q.length));
}

/* ========== 视图 ========== */
function renderSidebar(){
  const list = filteredArticles();
  const items = list.map(a => {
    const active = a.id === state.currentId ? ' active' : '';
    return '<button class="art-item' + active + '" data-id="' + a.id + '">'
      + '<span class="t">' + highlight(a.title) + '</span>'
      + '<span class="d">' + esc(a.date || '') + '</span>'
      + '</button>';
  }).join('');

  const countText = state.query.trim()
    ? '匹配 ' + list.length + ' / ' + allArticles().length + ' 篇'
    : '共 ' + allArticles().length + ' 篇';

  return '<aside class="glass sidebar">'
    + '<div class="side-title">目录</div>'
    + '<div class="search' + (state.query ? ' has-value' : '') + '">'
    + '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>'
    + '<input id="searchInput" type="search" placeholder="搜索标题或正文" value="' + esc(state.query) + '">'
    + '<button class="clear" id="searchClear" title="清空">×</button>'
    + '</div>'
    + '<div class="side-count">' + countText + '</div>'
    + '<div class="list-wrap">'
    + (list.length ? items : '<div class="empty">没有匹配的文章<br>换个词试试</div>')
    + '</div></aside>';
}

function renderRead(){
  const a = currentArticle();
  if (!a) {
    return '<section class="glass content"><div class="empty">还没有文章，点右上角上传按钮导入一本 TXT 吧</div></section>';
  }
  const chs = getChapters(a);
  const q = state.readerQuery.trim();

  // 章内查找结果（跨章节）
  let hitList = [];
  if (q) hitList = chapterHits(a, q);

  // 章节目录
  const toc = chs.map((c, i) => {
    const active = i === state.chapter ? ' active' : '';
    const n = q ? findInChapter(c.body, q).length : 0;
    return '<button class="chap-item' + active + '" data-chap="' + i + '">'
      + '<span class="cnum">' + (i + 1) + '</span>'
      + '<span class="ct">' + highlightText(c.title, q) + '</span>'
      + (n ? '<span class="chit">' + n + ' 处</span>' : '')
      + '</button>';
  }).join('');

  // 当前章节正文（章内高亮）
  let bodyHtml;
  if (chs[state.chapter]) {
    const raw = chs[state.chapter].body;
    bodyHtml = renderMarkdown(q ? highlightText(raw, q) : raw);
  } else {
    bodyHtml = renderMarkdown(stripLeadingTitle(a.md));
  }

  // 查找条
  const findBar = q
    ? '<div class="findbar"><span>找到 ' + hitList.length + ' 章 / ' + hitList.reduce((s,x)=>s+x.n,0) + ' 处</span>'
      + '<button class="btn sm" data-act="find-prev" type="button">↑ 上一处</button>'
      + '<button class="btn sm" data-act="find-next" type="button">↓ 下一处</button></div>'
    : '<div class="findbar"><input id="readerFind" type="text" placeholder="在本书内查找关键词…" value="' + esc(q) + '"><span class="find-hint">回车/输入即搜，↑↓ 切换命中</span></div>';

  // 翻章按钮（目录下方一排）
  const hasPrev = state.chapter > 0;
  const hasNext = state.chapter < chs.length - 1;
  const chapNav = '<div class="chap-nav">'
    + '<button class="btn sm" data-act="chap-prev" type="button"' + (hasPrev ? '' : ' disabled') + '>← 上一章</button>'
    + '<span class="chap-pos">' + (state.chapter + 1) + ' / ' + chs.length + '</span>'
    + '<button class="btn sm" data-act="chap-next" type="button"' + (hasNext ? '' : ' disabled') + '>下一章 →</button>'
    + '<button class="btn sm" data-act="to-top" type="button">回到顶部 ↑</button>'
    + '</div>';

  // 右下角悬浮翻章条（长文阅读时随手可点）
  const floatNav = '<div class="float-nav">'
    + '<span class="fn-pos">' + (state.chapter + 1) + ' / ' + chs.length + '</span>'
    + '<button class="fn-btn" data-act="chap-prev" type="button" title="上一章 (←)"' + (hasPrev ? '' : ' disabled') + '>‹</button>'
    + '<button class="fn-btn fn-top" data-act="to-top" type="button" title="回到顶部">↑</button>'
    + '<button class="fn-btn" data-act="chap-next" type="button" title="下一章 (→)"' + (hasNext ? '' : ' disabled') + '>›</button>'
    + '<div class="fn-progress"><div class="fn-bar" id="fnBar"></div><span class="fn-pct" id="fnPct">0%</span></div>'
    + '</div>';

  // 阅读偏好工具条：字号 / 字色 / 背景
  const prefBar = '<div class="pref-bar">'
    + '<span class="pref-label">字号</span>'
    + '<button class="pref-btn" data-act="font-dec" type="button">A−</button>'
    + '<span class="pref-val" id="fontSizeVal">' + pref.fontSize + 'px</span>'
    + '<button class="pref-btn" data-act="font-inc" type="button">A+</button>'
    + '<span class="pref-sep"></span>'
    + '<span class="pref-label">行距</span>'
    + '<button class="pref-btn" data-act="lh-dec" type="button">−</button>'
    + '<span class="pref-val" id="lineHeightVal">' + (pref.lineHeight || 1.9).toFixed(1) + '</span>'
    + '<button class="pref-btn" data-act="lh-inc" type="button">+</button>'
    + '<span class="pref-sep"></span>'
    + '<span class="pref-label">字体</span>'
    + '<button class="pref-btn" data-act="font-system" type="button">默认</button>'
    + '<button class="pref-btn" data-act="font-song" type="button">宋体</button>'
    + '<button class="pref-btn" data-act="font-kai" type="button">楷体</button>'
    + '<button class="pref-btn" data-act="font-hei" type="button">黑体</button>'
    + '<button class="pref-btn" data-act="font-shoujin" type="button">瘦金体</button>'
    + '<span class="pref-sep"></span>'
    + '<span class="pref-label">字色</span>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#FFF8F0" style="background:#FFF8F0" title="云间暖杏 · 杏白"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#F7E7D6" style="background:#F7E7D6" title="云间暖杏 · 杏白"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#E8D3B3" style="background:#E8D3B3" title="云间暖杏 · 棕棕"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#D6B899" style="background:#D6B899" title="云间暖杏 · 裙"></button>'
    + '<span class="pref-group-sep"></span>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#FFF5F2" style="background:#FFF5F2" title="桃霞浅粉 · 桃霞"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#F8D7CF" style="background:#F8D7CF" title="桃霞浅粉 · 桃白"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#F0B8A8" style="background:#F0B8A8" title="桃霞浅粉 · 绯红"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#D99A90" style="background:#D99A90" title="桃霞浅粉 · 淡绛"></button>'
    + '<span class="pref-group-sep"></span>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#FFF9EE" style="background:#FFF9EE" title="浅金秋禾 · 素白"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#F6E3A8" style="background:#F6E3A8" title="浅金秋禾 · 羊白"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#E9CE8E" style="background:#E9CE8E" title="浅金秋禾 · 羊藤"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#D2B48C" style="background:#D2B48C" title="浅金秋禾 · 浅绛"></button>'
    + '<span class="pref-group-sep"></span>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#F6F1EA" style="background:#F6F1EA" title="青茶浅褐 · 云白"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#E3D2BC" style="background:#E3D2BC" title="青茶浅褐 · 浅茶"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#CDB49A" style="background:#CDB49A" title="青茶浅褐 · 粉稻"></button>'
    + '<button class="pref-swatch" data-act="text-color" data-color="#B89A7E" style="background:#B89A7E" title="青茶浅褐 · 去栗"></button>'
    + '<span class="pref-sep"></span>'
    + '<span class="pref-label">背景</span>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="default" style="background:linear-gradient(135deg,#0b1a2a,#050a11)" title="深空默认"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="warmapricot" style="background:linear-gradient(160deg,#FFF8F0,#F7E7D6)" title="云间暖杏"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="peachpink" style="background:linear-gradient(160deg,#FFF5F2,#F8D7CF)" title="桃霞浅粉"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="golden" style="background:linear-gradient(160deg,#FFF9EE,#F6E3A8)" title="浅金秋禾"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="teabrown" style="background:linear-gradient(160deg,#F6F1EA,#E3D2BC)" title="青茶浅褐"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="chabrown" style="background:linear-gradient(160deg,#6B584C,#4e3f33)" title="茶棕"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="daiqing" style="background:linear-gradient(160deg,#334ADB,#2636a8)" title="黛青"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="paper" style="background:linear-gradient(160deg,#f7f1de,#ece0c2)" title="米黄纸张"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="night" style="background:linear-gradient(160deg,#101826,#0a101c)" title="深夜蓝"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="slate" style="background:linear-gradient(160deg,#22303e,#16202c)" title="青灰"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="mint" style="background:linear-gradient(160deg,#e6f2e8,#cfe6d4)" title="护眼薄荷"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="rose" style="background:linear-gradient(160deg,#f6e3e6,#efd0d6)" title="樱花粉"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="ocean" style="background:linear-gradient(160deg,#dceaf5,#c3dcee)" title="浅海蓝"></button>'
    + '<button class="pref-swatch" data-act="bg-color" data-color="charcoal" style="background:linear-gradient(160deg,#2a2d33,#1a1c20)" title="炭黑"></button>'
    + '<span class="pref-sep"></span>'
    + '<label class="custom-pick" title="自定义字色"><input type="color" class="txtPick" value="#3a2a1a"><span>自定义字色</span></label>'
    + '<label class="custom-pick" title="自定义背景"><input type="color" class="bgPick" value="#0b1a2a"><span>自定义背景</span></label>'
    + '<span class="pref-sep"></span>'
    + '<button class="pref-btn" data-act="sound-toggle" type="button" title="翻页音效">' + (pref.sound ? '音效·开' : '音效·关') + '</button>'
    + '</div>';
  return '<div class="layout">'
    + renderSidebar()
    + '<section class="glass content">'
    + '<div class="article-head"><h1>' + esc(a.title) + '</h1>'
    + '<div class="meta"><span><b>日期</b> ' + esc(a.date || '—') + '</span>'
    + '<span><b>章节</b> ' + (chs.length) + ' 章</span>'
    + '<span><b>字数</b> ' + a.md.replace(/\s/g, '').length + '</span></div></div>'
    + prefBar
    + findBar
    + '<div class="chap-tabs">' + toc + '</div>'
    + chapNav
    + '<article class="prose" id="chapBody">' + bodyHtml + '</article>'
    + '<div class="actions">'
    + '<button class="btn primary" data-act="save-md">保存为 Markdown</button>'
    + '<button class="btn" data-act="save-txt">保存为纯文本</button>'
    + '<button class="btn" data-act="copy">复制全文</button>'
    + '</div></section></div>'
    + floatNav;
}

/* 翻章 */
function jumpChapter(dir){
  const a = currentArticle();
  if (!a) return;
  const chs = getChapters(a);
  const next = state.chapter + dir;
  if (next < 0 || next >= chs.length) return;
  state.chapter = next;
  playFlip(dir > 0);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* 章内查找：跳转到下一个命中章节 */
function jumpHit(dir){
  const a = currentArticle();
  if (!a || !state.readerQuery.trim()) return;
  const hits = chapterHits(a, state.readerQuery.trim());
  if (!hits.length) return;
  let cur = hits.findIndex(x => x.i === state.chapter);
  let next;
  if (cur < 0) next = hits[0].i;
  else next = hits[(cur + dir + hits.length) % hits.length].i;
  state.chapter = next;
  playFlip(dir > 0);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function sizeLabel(text){
  const b = new Blob([text]).size;
  return b < 1024 ? b + ' B' : (b / 1024).toFixed(1) + ' KB';
}

function renderDownload(){
  const list = filteredArticles();
  const rows = list.map(a => (
    '<div class="dl-row">'
    + '<div class="dl-info"><span class="n">' + esc(a.title) + '</span>'
    + '<span class="s">' + esc(a.date || '') + ' · ' + sizeLabel(a.md) + '</span></div>'
    + '<div class="dl-ops">'
    + '<button class="btn sm primary" data-dl="md" data-id="' + a.id + '">选位置保存 .md</button>'
    + '<button class="btn sm" data-dl="txt" data-id="' + a.id + '">保存 .txt</button>'
    + '</div></div>'
  )).join('');

  return '<section class="glass dl-wrap">'
    + '<div class="dl-head"><h2>下载文章</h2>'
    + '<p>点按钮后会弹出系统的「另存为」窗口，保存文件夹和文件名都由你自己定。</p></div>'
    + '<div class="hint">Chrome / Edge 桌面版会弹出选择位置的窗口；手机浏览器或 Safari 不支持时，会自动改成浏览器默认下载，文件落到默认下载目录。</div>'
    + (list.length ? rows : '<div class="empty">没有匹配的文章</div>')
    + '<div class="actions"><button class="btn" data-act="save-all">导出全部（Markdown 合集）</button></div>'
    + '</section>';
}

/* ========== 导入 TXT / MD ========== */
function importFile(file){
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || '');
    const name = file.name.replace(/\.(txt|md|markdown)$/i, '');
    const id = 'imp_' + Date.now();
    const chs = splitChapters(text);
    // 把切好的章节重新拼成带 # 标题的 Markdown，方便保存
    const md = chs.map(c => '# ' + c.title + '\n\n' + c.body).join('\n\n\n');
    const art = {
      id, title: name || '未命名书籍', date: new Date().toLocaleDateString('zh-CN'),
      md, imported: true
    };
    state.imported.unshift(art);
    state.currentId = id;
    state.chapter = 0;
    state.readerQuery = '';
    state.view = 'read';
    render();
    toast('已导入，识别出 ' + chs.length + ' 章 ✓');
  };
  reader.onerror = () => toast('读取文件失败');
  reader.readAsText(file, 'UTF-8');
}

/* ========== 从 GitHub files/ 目录自动拉取 txt/md 作为阅读文章 ========== */
/* 仓库需公开；文件放在 files/ 目录，支持 .txt / .md / .markdown */
/* VAULT 配置在文件舱脚本块里（owner/repo/branch/dir），这里直接读取 */
function fetchRemoteBooks(){
  const CFG = {
    owner: 'Li15398126068',
    repo: 'Li15398126068.github.io',
    branch: 'main',
    dir: 'files'
  };
  // 用 jsDelivr 镜像列目录，规避 api.github.com 的 403 限流；失败再回退 API
  const api = 'https://api.github.com/repos/' + CFG.owner + '/' + CFG.repo + '/contents/' + CFG.dir + '?ref=' + CFG.branch;
  fetch('https://data.jsdelivr.com/v1/packages/gh/' + CFG.owner + '/' + CFG.repo + '@' + CFG.branch + '?structure=flat', { headers: { Accept: 'application/vnd.github+json' } })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => {
      if (!data || !Array.isArray(data.files)) return;
      const files = data.files.filter(f => /\.(txt|md|markdown)$/i.test(f.name));
      Promise.all(files.map(f =>
        fetch('https://cdn.jsdelivr.net/gh/' + CFG.owner + '/' + CFG.repo + '@' + CFG.branch + '/' + encodeURIComponent(f.name))
          .then(r => r.text())
          .then(text => {
            const chs = splitChapters(text);
            const md = chs.map(c => '# ' + c.title + '\n\n' + c.body).join('\n\n\n');
            return {
              id: 'remote_' + f.name,
              title: f.name.replace(/\.(txt|md|markdown)$/i, ''),
              date: '',
              md,
              remote: true
            };
          })
      )).then(arts => {
        state.remote = arts.filter(Boolean);
        // 若当前没有选中文章，默认选第一篇
        if (!currentArticle() && state.remote.length) {
          state.currentId = state.remote[0].id;
        }
        render();
        restoreReadPos();
      });
    })
    .catch(() => { /* 仓库未公开 / 目录不存在 / 限流：静默，不影响内置文章 */ });
}

/* ========== 阅读位置记忆：记住文章 / 章节 / 滚动位置 ========== */
const READ_POS_KEY = 'xky-read-pos';
function saveReadPos(){
  const a = currentArticle();
  if (!a || state.view !== 'read') return;
  try {
    localStorage.setItem(READ_POS_KEY, JSON.stringify({
      id: a.id,
      chapter: state.chapter,
      scroll: window.scrollY
    }));
  } catch (e) {}
}
function restoreReadPos(){
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(READ_POS_KEY)); } catch (e) {}
  if (!saved || !saved.id) return;
  const a = allArticles().find(x => x.id === saved.id);
  if (!a) return;
  state.currentId = a.id;
  state.chapter = Math.max(0, Math.min(saved.chapter || 0, getChapters(a).length - 1));
  requestAnimationFrame(() => {
    if (typeof saved.scroll === 'number') window.scrollTo(0, saved.scroll);
  });
}
window.addEventListener('scroll', () => { saveReadPos(); }, { passive: true });
window.addEventListener('beforeunload', saveReadPos);

function render(){
  const app = document.getElementById('app');
  app.innerHTML = state.view === 'download' ? renderDownload() : renderRead();
  document.getElementById('navRead').classList.toggle('active', state.view === 'read');
  document.getElementById('navDl').classList.toggle('active', state.view === 'download');
  requestAnimationFrame(() => { applyPref(); updateProgress(); });
}

/* 只刷新目录，输入框保持焦点 */
function refreshSidebar(){
  const side = document.querySelector('.sidebar');
  if (!side) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = renderSidebar();
  side.replaceWith(wrap.firstElementChild);
  const input = document.getElementById('searchInput');
  if (input) {
    input.focus();
    const n = state.query.length;
    try { input.setSelectionRange(n, n); } catch (e) {}
  }
}

/* ========== 事件 ========== */
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'searchInput') {
    state.query = e.target.value;
    refreshSidebar();
  }
});

document.getElementById('app').addEventListener('click', e => {
  const navBtn = e.target.closest('[data-go]');
  if (navBtn) { state.view = navBtn.dataset.go; render(); return; }

  if (e.target.id === 'searchClear') {
    state.query = '';
    render();
    const i = document.getElementById('searchInput');
    if (i) i.focus();
    return;
  }

  const chap = e.target.closest('[data-chap]');
  if (chap) {
    state.chapter = Number(chap.dataset.chap);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const item = e.target.closest('.art-item');
  if (item) {
    state.currentId = item.dataset.id;
    state.chapter = 0;
    state.readerQuery = '';
    state.view = 'read';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const dl = e.target.closest('[data-dl]');
  if (dl) {
    const a = allArticles().find(x => x.id === dl.dataset.id);
    if (!a) return;
    if (dl.dataset.dl === 'md') saveFile(a.title + '.md', a.md, 'text/markdown', 'Markdown 文件');
    else saveFile(a.title + '.txt', toPlainText(a.md), 'text/plain', '文本文件');
    return;
  }

  // 偏好色块 / 按钮：单独拦截，避免被上面的分支提前 return
  const prefBtn = e.target.closest('[data-act]');
  if (prefBtn && ['text-color','bg-color','font-inc','font-dec','lh-inc','lh-dec','font-system','font-song','font-kai','font-hei','font-shoujin','pref-reset'].includes(prefBtn.dataset.act)) {
    const kind = prefBtn.dataset.act;
    if (kind === 'font-inc') { pref.fontSize = Math.min(28, pref.fontSize + 1); savePref(); applyPref(); }
    else if (kind === 'font-dec') { pref.fontSize = Math.max(12, pref.fontSize - 1); savePref(); applyPref(); }
    else if (kind === 'lh-inc') { pref.lineHeight = Math.min(2.8, +(pref.lineHeight || 1.9) + 0.1); savePref(); applyPref(); }
    else if (kind === 'lh-dec') { pref.lineHeight = Math.max(1.4, +(pref.lineHeight || 1.9) - 0.1); savePref(); applyPref(); }
    else if (kind === 'font-system') { pref.fontFamily = 'system'; savePref(); applyPref(); }
    else if (kind === 'font-song') { pref.fontFamily = 'song'; savePref(); applyPref(); }
    else if (kind === 'font-kai') { pref.fontFamily = 'kai'; savePref(); applyPref(); }
    else if (kind === 'font-hei') { pref.fontFamily = 'hei'; savePref(); applyPref(); }
    else if (kind === 'font-shoujin') { pref.fontFamily = 'shoujin'; savePref(); applyPref(); }
    else if (kind === 'text-color') { pref.textColor = prefBtn.dataset.color || ''; savePref(); applyPref(); }
    else if (kind === 'bg-color') {
      pref.bgMode = prefBtn.dataset.color || 'default';
      // 成套：点背景自动带上配套字色
      const pair = BG_PAIR[pref.bgMode];
      if (pair) pref.textColor = pair;
      savePref(); applyPref();
    }
    else if (kind === 'pref-reset') { pref = Object.assign({}, DEFAULT_PREF); savePref(); applyPref(); toast('已重置为默认'); }
    return;
  }

  const act = e.target.closest('[data-act]');
  if (act) {
    const a = currentArticle();
    const kind = act.dataset.act;
    if (kind === 'save-md' && a) saveFile(a.title + '.md', a.md, 'text/markdown', 'Markdown 文件');
    if (kind === 'save-txt' && a) saveFile(a.title + '.txt', toPlainText(a.md), 'text/plain', '文本文件');
    if (kind === 'save-all') {
      const all = allArticles().map(x => x.md).join('\n\n\n');
      saveFile('星空阅读站合集.md', all, 'text/markdown', 'Markdown 文件');
    }
    if (kind === 'copy' && a) {
      const text = toPlainText(a.md);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => toast('已复制全文 ✓'), () => toast('复制失败，请手动选择'));
      } else {
        toast('当前浏览器不支持自动复制');
      }
    }
    if (kind === 'find-prev') { jumpHit(-1); return; }
    if (kind === 'find-next') { jumpHit(1); return; }
    if (kind === 'chap-prev') { jumpChapter(-1); return; }
    if (kind === 'chap-next') { jumpChapter(1); return; }
    if (kind === 'to-top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    // 阅读偏好：字号 / 行距 / 字体
    if (kind === 'font-inc') { pref.fontSize = Math.min(28, pref.fontSize + 1); savePref(); applyPref(); return; }
    if (kind === 'font-dec') { pref.fontSize = Math.max(12, pref.fontSize - 1); savePref(); applyPref(); return; }
    if (kind === 'lh-inc') { pref.lineHeight = Math.min(2.8, +(pref.lineHeight || 1.9) + 0.1); savePref(); applyPref(); return; }
    if (kind === 'lh-dec') { pref.lineHeight = Math.max(1.4, +(pref.lineHeight || 1.9) - 0.1); savePref(); applyPref(); return; }
    if (kind === 'font-system') { pref.fontFamily = 'system'; savePref(); applyPref(); return; }
    if (kind === 'font-song') { pref.fontFamily = 'song'; savePref(); applyPref(); return; }
    if (kind === 'font-kai') { pref.fontFamily = 'kai'; savePref(); applyPref(); return; }
    if (kind === 'font-hei') { pref.fontFamily = 'hei'; savePref(); applyPref(); return; }
    if (kind === 'font-shoujin') { pref.fontFamily = 'shoujin'; savePref(); applyPref(); return; }
    if (kind === 'sound-toggle') {
      pref.sound = !pref.sound;
      savePref();
      act.textContent = pref.sound ? '音效·开' : '音效·关';
      toast(pref.sound ? '翻页音效已开' : '翻页音效已关');
      return;
    }
    // 阅读偏好：字色 / 背景（点色块）
    if (kind === 'text-color') { pref.textColor = act.dataset.color || ''; savePref(); applyPref(); return; }
    if (kind === 'bg-color') {
      pref.bgMode = act.dataset.color || 'default';
      const pair = BG_PAIR[pref.bgMode];
      if (pair) pref.textColor = pair;
      savePref(); applyPref(); return;
    }
    if (kind === 'pref-reset') { pref = Object.assign({}, DEFAULT_PREF); savePref(); applyPref(); toast('已重置为默认'); return; }
  }
});

/* 主页偏好工具条：事件委托（主页不在 #app 内，单独绑） */
document.getElementById('homePrefBar').addEventListener('click', e => {
  const sw = e.target.closest('[data-act]');
  if (!sw) return;
  const kind = sw.dataset.act;
  if (kind === 'font-inc') { pref.fontSize = Math.min(28, pref.fontSize + 1); savePref(); applyPref(); }
  else if (kind === 'font-dec') { pref.fontSize = Math.max(12, pref.fontSize - 1); savePref(); applyPref(); }
  else if (kind === 'text-color') { pref.textColor = sw.dataset.color || ''; savePref(); applyPref(); }
  else if (kind === 'bg-color') { pref.bgMode = sw.dataset.color || 'default'; savePref(); applyPref(); }
  else if (kind === 'pref-reset') { pref = Object.assign({}, DEFAULT_PREF); savePref(); applyPref(); toast('已重置为默认'); }
  else if (kind === 'pref-toggle') {
    const bar = document.getElementById('homePrefBar');
    bar.classList.toggle('collapsed');
    const t = bar.querySelector('.pref-toggle');
    if (t) t.textContent = bar.classList.contains('collapsed') ? '▸' : '▾';
    try { localStorage.setItem('home-bar-collapsed', bar.classList.contains('collapsed') ? '1' : '0'); } catch (e) {}
  }
});

/* 阅读页工具条：滚动 1.5 秒不动自动淡出，悬停恢复 */
(function(){
  const bar = document.querySelector('#readview .pref-bar');
  if (!bar) return;
  let t = null;
  function show(){
    bar.classList.remove('auto-hide');
    clearTimeout(t);
    t = setTimeout(() => { if (!bar.matches(':hover')) bar.classList.add('auto-hide'); }, 1500);
  }
  window.addEventListener('scroll', show, { passive: true });
  bar.addEventListener('mouseenter', () => { bar.classList.remove('auto-hide'); clearTimeout(t); });
  bar.addEventListener('mouseleave', show);
  show();
})();

/* 主页悬浮条：按住把手拖动位置，位置本地记忆 */
(function(){
  const bar = document.getElementById('homePrefBar');
  if (!bar) return;
  const grip = bar.querySelector('.pref-drag');
  let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false;
  // 恢复上次位置
  try {
    const pos = JSON.parse(localStorage.getItem('home-bar-pos') || 'null');
    if (pos) { bar.style.left = pos.x + 'px'; bar.style.top = pos.y + 'px'; bar.style.right = 'auto'; }
  } catch (e) {}
  function down(e){
    if (!grip.contains(e.target)) return;
    dragging = true;
    sx = e.clientX; sy = e.clientY;
    const r = bar.getBoundingClientRect();
    ox = r.left; oy = r.top;
    e.preventDefault();
  }
  function move(e){
    if (!dragging) return;
    const cx = (e.touches ? e.touches[0].clientX : e.clientX);
    const cy = (e.touches ? e.touches[0].clientY : e.clientY);
    bar.style.left = (ox + cx - sx) + 'px';
    bar.style.top = (oy + cy - sy) + 'px';
    bar.style.right = 'auto';
  }
  function up(){
    if (!dragging) return;
    dragging = false;
    const r = bar.getBoundingClientRect();
    try { localStorage.setItem('home-bar-pos', JSON.stringify({ x: r.left, y: r.top })); } catch (e) {}
  }
  grip.addEventListener('mousedown', down);
  grip.addEventListener('touchstart', down, { passive: true });
  window.addEventListener('mousemove', move);
  window.addEventListener('touchmove', move, { passive: true });
  window.addEventListener('mouseup', up);
  window.addEventListener('touchend', up);
  // 双击把手复位到右上角默认位置
  grip.addEventListener('dblclick', () => {
    bar.style.left = 'auto';
    bar.style.top = '84px';
    bar.style.right = '18px';
    try { localStorage.removeItem('home-bar-pos'); } catch (e) {}
  });
})();

/* 离线缓存：把当前页内联资源缓存到 CacheStorage，断网可开（GitHub Pages 同源可用） */
if ('caches' in window) {
  (async () => {
    try {
      const cache = await caches.open('orbital-v1');
      const res = await fetch(location.href, { cache: 'no-store' });
      if (res.ok) await cache.put(location.href, res.clone());
    } catch (e) {}
  })();
}

/* 阅读页自定义取色器：字色 / 背景任意取色 */
document.addEventListener('input', e => {
  if (e.target && e.target.classList && e.target.classList.contains('txtPick')) {
    pref.textColor = e.target.value; savePref(); applyPref();
  } else if (e.target && e.target.classList && e.target.classList.contains('bgPick')) {
    pref.bgMode = 'custom:' + e.target.value; savePref(); applyPref();
  }
});

/* 章内查找输入框 */
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'readerFind') {
    state.readerQuery = e.target.value;
    state.chapter = 0;
    render();
    const i = document.getElementById('readerFind');
    if (i) {
      i.focus();
      const n = i.value.length;
      try { i.setSelectionRange(n, n); } catch (err) {}
    }
  }
});

/* 导入按钮 */
document.getElementById('uploadBtn').addEventListener('click', () => {
  document.getElementById('txtInput').click();
});
document.getElementById('txtInput').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0];
  if (f) importFile(f);
  e.target.value = '';
});

document.querySelector('.nav').addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (!b) return;
  state.view = b.dataset.go;
  render();
});

document.getElementById('themeBtn').addEventListener('click', () => {
  const light = document.body.classList.contains('light');
  applyTheme(light ? 'dark' : 'light');
});

document.addEventListener('keydown', e => {
  if (e.key === '/' && state.view === 'read') {
    const i = document.getElementById('readerFind');
    if (i && document.activeElement !== i) { e.preventDefault(); i.focus(); return; }
    const si = document.getElementById('searchInput');
    if (si && document.activeElement !== si) { e.preventDefault(); si.focus(); }
  }
  if (e.key === 'F3' || (e.key === 'Enter' && document.activeElement && document.activeElement.id === 'readerFind')) {
    e.preventDefault(); jumpHit(e.shiftKey ? -1 : 1);
  }
  // 左右方向键翻章（输入框内不触发）
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && state.view === 'read'
      && document.activeElement && !['readerFind','searchInput'].includes(document.activeElement.id)) {
    jumpChapter(e.key === 'ArrowRight' ? 1 : -1);
  }
  if (e.key === 'Escape') {
    const i = document.getElementById('searchInput');
    const r = document.getElementById('readerFind');
    if (i && state.query) { state.query = ''; render(); }
    if (r && state.readerQuery) { state.readerQuery = ''; render(); }
  }
});

/* ========== 阅读进度条（悬浮条底部） ========== */
function updateProgress(){
  const bar = document.getElementById('fnBar');
  const pct = document.getElementById('fnPct');
  if (!bar) return;
  const h = document.documentElement.scrollHeight - window.innerHeight;
  const p = h > 0 ? Math.min(100, Math.round(window.scrollY / h * 100)) : 0;
  bar.style.width = p + '%';
  if (pct) pct.textContent = p + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);

/* ========== 星空背景 ========== */
(function starfield(){
  const cv = document.getElementById('stars');
  const cx = cv.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0, list = [];

  function init(){
    W = cv.width = Math.floor(innerWidth * dpr);
    H = cv.height = Math.floor(innerHeight * dpr);
    cv.style.width = innerWidth + 'px';
    cv.style.height = innerHeight + 'px';
    const n = Math.min(240, Math.round(innerWidth * innerHeight / 7200));
    list = [];
    for (let i = 0; i < n; i++) {
      list.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: (Math.random() * 1.15 + 0.35) * dpr,
        p: Math.random() * Math.PI * 2,
        s: Math.random() * 0.018 + 0.004
      });
    }
  }

  function tick(){
    const light = document.body.classList.contains('light');
    cx.clearRect(0, 0, W, H);
    for (const st of list) {
      st.p += st.s;
      const a = 0.26 + 0.6 * Math.abs(Math.sin(st.p));
      cx.beginPath();
      cx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      cx.fillStyle = light ? 'rgba(90,130,210,' + (a * 0.55).toFixed(3) + ')' : 'rgba(214,236,255,' + a.toFixed(3) + ')';
      cx.fill();
    }
    requestAnimationFrame(tick);
  }

  init();
  addEventListener('resize', init);
  requestAnimationFrame(tick);
})();

render();
restoreReadPos();
applyPref();
fetchRemoteBooks();

/* 恢复主页悬浮条的收起状态 */
(function(){
  const bar = document.getElementById('homePrefBar');
  if (!bar) return;
  let c = '0';
  try { c = localStorage.getItem('home-bar-collapsed') || '0'; } catch (e) {}
  if (c === '1') {
    bar.classList.add('collapsed');
    const t = bar.querySelector('.pref-toggle');
    if (t) t.textContent = '▸';
  }
})();

})();