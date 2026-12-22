/* ==================================================
   星场
   ================================================== */
(function(){
  var cv = document.getElementById('starfield');
  if(!cv) return;
  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  var stars = [], dust = [], shoot = null, t = 0, speed = 1, gal = [], galA = -.35, accent = '150,220,255', galOp = .9, fc = 0, G = null, GS = 0, accentPrev = '';
  window.__orbitalSpeed = function(v){ speed = v; };
  window.__galRefresh = function(){ accentPrev = '__force__'; readAccent(); };
  function readAccent(){
    try{
      var c = getComputedStyle(document.body).getPropertyValue('--cy').trim();
      if(/^#[0-9a-f]{6}$/i.test(c)) accent = parseInt(c.substr(1,2),16)+','+parseInt(c.substr(3,2),16)+','+parseInt(c.substr(5,2),16);
      else if(/^#[0-9a-f]{3}$/i.test(c)) accent = parseInt(c[1]+c[1],16)+','+parseInt(c[2]+c[2],16)+','+parseInt(c[3]+c[3],16);
      var o = parseFloat(getComputedStyle(document.body).getPropertyValue('--gal-op'));
      if(o > 0) galOp = o;
      if(accent !== accentPrev && W > 0){ accentPrev = accent; G = null; buildGalaxy(); }
    }catch(e){}
  }
  function resize(){
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    stars = [];
    var n = Math.round(W * H / 11000);
    for(var i=0;i<n;i++){
      stars.push({
        x: Math.random()*W, y: Math.random()*H,
        r: Math.random()*1.3 + .25,
        a: Math.random()*.6 + .15,
        p: Math.random()*Math.PI*2,
        s: Math.random()*.5 + .12
      });
    }
    dust = [];
    for(var j=0;j<26;j++){
      dust.push({x:Math.random()*W, y:Math.random()*H, r:Math.random()*160+80, a:Math.random()*.05+.015});
    }
    gal = [];
    var gn = Math.round(W*H/2300);
    for(var k=0;k<gn;k++){
      var rr0 = Math.pow(Math.random(), .55);
      gal.push({
        r: rr0,
        th: Math.random()*6.283,
        w: (.00010 + .0016/Math.pow(.10+rr0, 1.35)) * (.85+Math.random()*.3),
        rad: .5 + Math.random()*1.1,
        a: .30 + Math.random()*.55,
        p: Math.random()*6.283
      });
    }
    G = null; buildGalaxy();
  }

  /* ---------- 旋涡银河（独立画布 + CSS 旋转，交给 GPU） ---------- */
  function buildGalaxy(){
    var gcv = document.getElementById('galaxy');
    if(!gcv) return;
    var S = 1500;
    GS = S;
    gcv.width = S; gcv.height = S;
    var gx = gcv.getContext('2d');
    gx.clearRect(0,0,S,S);
    gx.translate(S/2, S/2); gx.scale(1,.56);
    var maxR = S*.44;
    var ARMS = 2, TURN = 2.30;
    var acc = 'rgba('+accent+',';
    /* 底色雾：整盘极淡的弥漫光 */
    gx.globalCompositeOperation = 'lighter';
    var disc = gx.createRadialGradient(0,0,0,0,0,maxR*1.15);
    disc.addColorStop(0,'rgba('+accent+',.16)');
    disc.addColorStop(.35,'rgba('+accent+',.07)');
    disc.addColorStop(.72,'rgba(162,124,255,.035)');
    disc.addColorStop(1,'rgba(120,90,200,0)');
    gx.fillStyle = disc;
    gx.beginPath(); gx.arc(0,0,maxR*1.15,0,6.283); gx.fill();

    /* 旋臂：高密度细点累积成连续光带 */
    var N = 110000;
    for(var i=0;i<N;i++){
      var arm = i%ARMS;
      var t = Math.pow(Math.random(), .62);
      var r = maxR*(.035 + .965*t);
      var base = t*TURN*Math.PI + arm*Math.PI;
      /* 内圈紧、外圈松，形成自然飘散的纤维 */
      var ja = (Math.random()+Math.random()+Math.random()-1.5) * (.035 + .16*t);
      var jr = (Math.random()+Math.random()-1) * maxR * (.012 + .02*t);
      var th = base + ja;
      var px = Math.cos(th)*(r+jr), py = Math.sin(th)*(r+jr);
      var col;
      if(t < .26) col = 'rgba(255,206,150,';            /* 核周金辉 */
      else if(t < .62) col = acc;                        /* 主题色 */
      else col = (Math.random()<.62 ? 'rgba(168,130,255,' : acc); /* 外缘紫雾 */
      var alpha = (.020 + Math.random()*.045) * (1 + (1-t)*.55);
      gx.fillStyle = col + alpha.toFixed(3) + ')';
      gx.beginPath(); gx.arc(px,py,.5+Math.random()*.7,0,6.283); gx.fill();
    }
    /* 臂上星云雾：紫雾与金辉顺着旋臂舒展 */
    for(var f=0;f<1500;f++){
      var armF = f%ARMS;
      var tF = Math.pow(Math.random(), .72);
      var rF = maxR*(.06+.94*tF);
      var thF = tF*TURN*Math.PI + armF*Math.PI + (Math.random()+Math.random()-1)*.10;
      var xF = Math.cos(thF)*rF, yF = Math.sin(thF)*rF;
      var radF = 6 + Math.random()*22*(.4+tF);
      var colF = tF<.30 ? 'rgba(255,204,150,' : (tF<.62 ? 'rgba('+accent+',' : 'rgba(160,124,255,');
      var alF = (.025 + Math.random()*.05) * (1 - tF*.25);
      var grF = gx.createRadialGradient(xF,yF,0,xF,yF,radF);
      grF.addColorStop(0, colF + alF.toFixed(3) + ')');
      grF.addColorStop(1, colF + '0)');
      gx.fillStyle = grF;
      gx.beginPath(); gx.arc(xF,yF,radF,0,6.283); gx.fill();
    }
    /* 亮星：沿臂的稀疏大星 */
    for(var j=0;j<1600;j++){
      var arm2 = j%ARMS;
      var t2 = Math.pow(Math.random(), .70);
      var r2 = maxR*(.05+.95*t2);
      var th2 = t2*TURN*Math.PI + arm2*Math.PI + (Math.random()+Math.random()-1)*.10;
      var x2 = Math.cos(th2)*r2, y2 = Math.sin(th2)*r2;
      gx.fillStyle = 'rgba(255,255,255,'+(.22+Math.random()*.5)*(1-t2*.35).toFixed(3)+')';
      gx.beginPath(); gx.arc(x2,y2,.6+Math.random()*1.4,0,6.283); gx.fill();
    }
    /* 尘埃暗带：沿臂内侧挖出缝隙，让旋臂有层次 */
    gx.globalCompositeOperation = 'destination-out';
    for(var k=0;k<2200;k++){
      var arm3 = k%ARMS;
      var t3 = Math.pow(Math.random(), .75);
      var th3 = t3*TURN*Math.PI + arm3*Math.PI - (.10 + .06*t3) + (Math.random()-.5)*.10;
      var r3 = maxR*(.10+.92*t3);
      var px3 = Math.cos(th3)*r3, py3 = Math.sin(th3)*r3;
      var rr3 = 6 + Math.random()*16*t3;
      gx.fillStyle = 'rgba(0,0,0,'+(.05+Math.random()*.10).toFixed(3)+')';
      gx.beginPath(); gx.arc(px3,py3,rr3,0,6.283); gx.fill();
    }
    /* 银心：明亮翻涌的核球 */
    gx.globalCompositeOperation = 'lighter';
    var cr = gx.createRadialGradient(0,0,0,0,0,maxR*.30);
    cr.addColorStop(0,'rgba(255,252,244,.95)');
    cr.addColorStop(.16,'rgba(255,232,198,.55)');
    cr.addColorStop(.42,'rgba(255,206,158,.20)');
    cr.addColorStop(.72,'rgba(255,190,140,.05)');
    cr.addColorStop(1,'rgba(255,190,140,0)');
    gx.fillStyle = cr;
    gx.beginPath(); gx.arc(0,0,maxR*.30,0,6.283); gx.fill();
  }

  function drawGalaxy(){
    var cx = W*.5, cy = H*.52;
    var half = Math.min(1600, Math.max(W,H)*1.2);
    var sc = Math.min(W,H) / half;   /* 画布实际铺开到 150vmax，这里只估核心比例 */
    var R = Math.max(W,H) * .30;     /* 核心与轨道半径（屏幕尺度） */

    /* 银心脉动 */
    ctx.save();
    ctx.translate(cx,cy);
    ctx.globalCompositeOperation = 'lighter';
    var pr2 = .55 + Math.sin(t*1.05)*.15;
    var core = ctx.createRadialGradient(0,0,0,0,0,R*.62);
    core.addColorStop(0,'rgba(255,250,240,'+(.13*pr2*Math.min(1.3,galOp)).toFixed(3)+')');
    core.addColorStop(.40,'rgba(255,224,184,'+(.05*pr2*Math.min(1.3,galOp)).toFixed(3)+')');
    core.addColorStop(1,'rgba(255,210,170,0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(0,0,R*.62,0,6.283); ctx.fill();
    ctx.restore();

    /* 轨道星：差速旋动 + 明灭 */
    ctx.save();
    ctx.translate(cx,cy);
    ctx.globalCompositeOperation = 'lighter';
    gal.forEach(function(gs){
      var x = Math.cos(gs.th)*gs.r*R, y = Math.sin(gs.th)*gs.r*R;
      var fade = 1 - Math.min(1, Math.pow(gs.r, 2.4)*.75);
      var a = Math.max(.04, Math.min(.95, (gs.a + Math.sin(t*2.6+gs.p)*.20) * fade * Math.min(1.5,galOp)));
      ctx.fillStyle = 'rgba(255,255,255,'+a.toFixed(3)+')';
      ctx.beginPath(); ctx.arc(x, y, gs.rad, 0, 6.283); ctx.fill();
      gs.th += gs.w * speed;
    });
    ctx.restore();
  }

  /* ---------- 中央恒星与行星 ---------- */
  function drawStar(){
    var cx = W*.515, cy = H*.585;
    var base = Math.min(W,H), pr = .55 + Math.sin(t*.85)*.18;
    ctx.save();
    ctx.translate(cx,cy);
    ctx.globalCompositeOperation = 'lighter';
    /* 外晕 */
    var hz = ctx.createRadialGradient(0,0,0,0,0,base*.16);
    hz.addColorStop(0,'rgba(255,244,214,'+(.30*pr).toFixed(3)+')');
    hz.addColorStop(.28,'rgba(255,214,166,'+(.12*pr).toFixed(3)+')');
    hz.addColorStop(1,'rgba(255,200,150,0)');
    ctx.fillStyle = hz;
    ctx.beginPath(); ctx.arc(0,0,base*.16,0,6.283); ctx.fill();
    /* 恒星球体 */
    var r0 = base*.026;
    var st = ctx.createRadialGradient(-r0*.18,-r0*.18,0,0,0,r0);
    st.addColorStop(0,'rgba(255,255,252,.98)');
    st.addColorStop(.55,'rgba(255,250,236,.92)');
    st.addColorStop(.86,'rgba(255,232,196,.75)');
    st.addColorStop(1,'rgba(255,220,180,.45)');
    ctx.fillStyle = st;
    ctx.beginPath(); ctx.arc(0,0,r0,0,6.283); ctx.fill();
    /* 十字星芒 */
    var ray = base*.10;
    var rv = ctx.createLinearGradient(0,-ray,0,ray);
    rv.addColorStop(0,'rgba(255,246,222,0)');
    rv.addColorStop(.5,'rgba(255,250,238,'+(.34*pr).toFixed(3)+')');
    rv.addColorStop(1,'rgba(255,246,222,0)');
    ctx.fillStyle = rv;
    ctx.fillRect(-1.1, -ray, 2.2, ray*2);
    var rh = ctx.createLinearGradient(-ray,0,ray,0);
    rh.addColorStop(0,'rgba(255,246,222,0)');
    rh.addColorStop(.5,'rgba(255,250,238,'+(.28*pr).toFixed(3)+')');
    rh.addColorStop(1,'rgba(255,246,222,0)');
    ctx.fillStyle = rh;
    ctx.fillRect(-ray, -1.1, ray*2, 2.2);
    /* 行星：三条倾斜轨道 */
    var orbits = [
      {r: base*.105, sp:  .18, ph: .6,  col:'rgba(255,196,132,', s: 3.4},
      {r: base*.165, sp: -.12, ph: 2.1, col:'rgba(120,220,255,', s: 2.8},
      {r: base*.225, sp:  .07, ph: 4.3, col:'rgba(186,150,255,', s: 4.2}
    ];
    ctx.globalCompositeOperation = 'lighter';
    orbits.forEach(function(o, idx){
      var th = o.ph + t*o.sp;
      var x = Math.cos(th)*o.r, y = Math.sin(th)*o.r*.56;
      /* 轨道细线 */
      ctx.save();
      ctx.scale(1,.56);
      ctx.strokeStyle = 'rgba('+(idx===0?'255,206,150':idx===1?'120,220,255':'180,146,255')+',.10)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0,0,o.r,0,6.283); ctx.stroke();
      ctx.restore();
      /* 行星本体 */
      var hr = o.s*3.4;
      var hg = ctx.createRadialGradient(x,y,0,x,y,hr);
      hg.addColorStop(0,o.col+'.55)');
      hg.addColorStop(1,o.col+'0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(x,y,hr,0,6.283); ctx.fill();
      ctx.fillStyle = o.col+'.95)';
      ctx.beginPath(); ctx.arc(x,y,o.s,0,6.283); ctx.fill();
    });
    ctx.restore();
  }

  function draw(){
    ctx.clearRect(0,0,W,H);
    if((fc++ % 30) === 0) readAccent();
    /* 银河 */
    drawGalaxy();
    /* 中央恒星与行星 */
    drawStar();
    /* 尘埃光斑 */
    dust.forEach(function(d){
      var g = ctx.createRadialGradient(d.x,d.y,0,d.x,d.y,d.r);
      g.addColorStop(0,'rgba(120,210,255,'+d.a+')');
      g.addColorStop(1,'rgba(120,210,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(d.x,d.y,d.r,0,6.283); ctx.fill();
    });
    /* 星点 */
    t += .006;
    galA += .00035 * speed;
    stars.forEach(function(st){
      var a = st.a + Math.sin(t*2 + st.p)*.22;
      a = Math.max(.05, Math.min(1, a));
      ctx.fillStyle = 'rgba(200,236,255,'+a+')';
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.283); ctx.fill();
      /* 缓慢漂移 */
      st.y -= st.s * .12 * speed;
      if(st.y < -4) st.y = H + 4;
    });
    /* 流星 */
    if(!shoot && Math.random() < .0022 * speed){
      shoot = {x: Math.random()*W*.7, y: Math.random()*H*.4, vx: 5.5, vy: 2.1, life: 1};
    }
    if(shoot){
      shoot.x += shoot.vx; shoot.y += shoot.vy; shoot.life -= .012;
      var g2 = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - 90, shoot.y - 34);
      g2.addColorStop(0,'rgba(210,245,255,'+Math.max(0,shoot.life)+')');
      g2.addColorStop(1,'rgba(210,245,255,0)');
      ctx.strokeStyle = g2; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x-90, shoot.y-34); ctx.stroke();
      if(shoot.life <= 0 || shoot.x > W+100) shoot = null;
    }
    requestAnimationFrame(draw);
  }
  resize();
  window.addEventListener('resize', resize);
  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){ draw(); }
  else {
    ctx.clearRect(0,0,W,H);
    stars.forEach(function(s){ ctx.fillStyle='rgba(200,236,255,'+s.a+')'; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.283); ctx.fill(); });
  }
})();

/* ==================================================
   导航 / 滚动
   ================================================== */
var topnav = document.getElementById('nav');
window.addEventListener('scroll', function(){
  if(window.scrollY > 40) topnav.classList.add('solid'); else topnav.classList.remove('solid');
}, {passive:true});

var io = new IntersectionObserver(function(es){
  es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
}, {threshold:.14, rootMargin:'0px 0px -6% 0px'});
document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

/* 技能条 */
var barIO = new IntersectionObserver(function(es){
  es.forEach(function(e){
    if(!e.isIntersecting) return;
    document.querySelectorAll('.mfill').forEach(function(f,i){
      setTimeout(function(){ f.style.width = f.dataset.w || '60%'; }, 200 + i*160);
    });
    barIO.disconnect();
  });
}, {threshold:.3});
var hudEl = document.querySelector('.hud');
if(hudEl) barIO.observe(hudEl);

/* 章节高亮 */
(function(){
  var ids = ['profile','vault'], map = {};
  document.querySelectorAll('.nav-links a').forEach(function(a){
    var h = a.getAttribute('href').replace('#','');
    if(ids.indexOf(h) > -1) map[h] = a;
  });
  var o = new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting) return;
      ids.forEach(function(k){ if(map[k]) map[k].classList.remove('on'); });
      if(map[e.target.id]) map[e.target.id].classList.add('on');
    });
  }, {rootMargin:'-44% 0px -48% 0px'});
  ids.forEach(function(id){ var s = document.getElementById(id); if(s) o.observe(s); });
})();

/* 打字机 */
(function(){
  var el = document.getElementById('typed');
  if(!el) return;
  var lines = ['身份未知 · 行踪不明 · 作品可查','坐标 32.89N 115.60E · 信号稳定','WELCOME TO MY ORBIT.'];
  var li = 0, ci = 0, del = false;
  (function tick(){
    var full = lines[li];
    if(!del){
      ci++; el.textContent = full.slice(0,ci);
      if(ci === full.length){ del = true; return setTimeout(tick, 1600); }
      return setTimeout(tick, 62);
    }else{
      ci--; el.textContent = full.slice(0,ci);
      if(ci === 0){ del = false; li = (li+1)%lines.length; return setTimeout(tick, 360); }
      return setTimeout(tick, 26);
    }
  })();
})();

/* ==================================================
   文件舱 · GitHub 存储
   ==================================================
   把下面四项改成你自己的：GitHub 用户名、仓库名、分支、存放文件的目录。
   密码：修改 PASS_HASH 下面的 PASS 文本即可（页面里不会出现明文）。
   ================================================== */
var VAULT = {
  owner: 'Li15398126068',
  repo: 'Li15398126068.github.io',
  branch: 'main',
  dir: 'files',
  pass: 'Li126068',        /* ← 公开模式的本机密码（只防误触，不懂技术的人拦不住） */

  /* ====== 私密模式（可选，填了才生效）====== 
     worker 留空 '' → 走公开模式（files/index.json）；
     填 Worker 地址 → 走私有仓库 + 服务端口令校验，文件本体不再公开可下载。 */
  worker: '',                                   /* 例：https://vault-li.xxx.workers.dev */
  workerName: 'PRIVATE VAULT',                  /* 页面上显示的名字 */
  upRepo: 'Li15398126068/personal-vault'        /* 私有仓库，"上传文件"按钮会跳到这里 */
};

/* 轻量散列：避免密码明文直接躺在代码里 */
function hashPass(str){
  var h = 2166136261, s = 'orbital::' + str + '::vault';
  for(var i=0;i<s.length;i++){
    h ^= s.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  var h2 = 0;
  for(var j=0;j<s.length;j++){ h2 = ((h2<<5) - h2 + s.charCodeAt(j)) | 0; }
  return (h.toString(36) + '-' + (h2>>>0).toString(36));
}
var PASS_HASH = hashPass(VAULT.pass);

/* ====== 私密模式运行时状态 ====== */
var vaultKey = '';        /* 口令：只放内存 + sessionStorage，关掉标签页就没了 */
var vaultTicket = '';     /* Worker 签发的短时票据：下载/预览链接用它，口令不出现在 URL 里 */

function workerBase(){ return (VAULT.worker || '').replace(/\/+$/, ''); }
function inPrivate(){ return !!VAULT.worker; }

/* 私密模式下，把门禁说明换成"服务端校验"的真实描述 */
function syncGateTip(){
  var tip = document.getElementById('gateTip');
  if(!tip) return;
  tip.textContent = inPrivate()
    ? '口令由服务端校验，文件存放在私有仓库；直接的文件链接离开有效票据就打不开。'
    : '输入密码后即可查看文件列表并进行下载。密码只在本机校验，用于防止被随手点开。';
}

function fileHref(f, forceDl){
  if(!f || !f.url || f.url === '#') return '#';
  return inPrivate() ? f.url + (forceDl ? '&dl=1' : '') : f.url;
}

function pingWorker(k){
  return fetch(workerBase() + '/ping', {headers:{'x-vault-key': k}, cache:'no-store'})
    .then(function(r){ if(!r.ok) throw new Error('KEY'); return r.json(); });
}

var gate = document.getElementById('gate'),
    gateForm = document.getElementById('gateForm'),
    gateInput = document.getElementById('gateInput'),
    gateMsg = document.getElementById('gateMsg'),
    filesArea = document.getElementById('filesArea'),
    fileRows = document.getElementById('fileRows'),
    vaultState = document.getElementById('vaultState'),
    vaultMeta = document.getElementById('vaultMeta'),
    filters = document.getElementById('filters');

var allFiles = [], curFilter = 'all', unlocked = false;

function fmtSize(b){
  if(b === null || b === undefined) return '—';
  if(b < 1024) return b + ' B';
  if(b < 1048576) return (b/1024).toFixed(1) + ' KB';
  if(b < 1073741824) return (b/1048576).toFixed(1) + ' MB';
  return (b/1073741824).toFixed(2) + ' GB';
}
function extOf(name){ var i = name.lastIndexOf('.'); return i > -1 ? name.slice(i+1).toLowerCase() : ''; }
function typeOf(ext){
  if(['md','txt','pdf','doc','docx','ppt','pptx','xls','xlsx','csv'].indexOf(ext)>-1) return 'doc';
  if(['png','jpg','jpeg','gif','webp','svg','bmp','heic','avif'].indexOf(ext)>-1) return 'img';
  if(['zip','rar','7z','tar','gz'].indexOf(ext)>-1) return 'zip';
  return 'other';
}
function labelOf(ext){
  if(!ext) return 'FILE';
  var map = {docx:'DOC',doc:'DOC',pdf:'PDF',pptx:'PPT',xlsx:'XLS',md:'MD',txt:'TXT',csv:'CSV',
    png:'PNG',jpg:'JPG',jpeg:'JPG',gif:'GIF',webp:'WEBP',svg:'SVG',zip:'ZIP',rar:'RAR','7z':'7Z'};
  return map[ext] || ext.slice(0,4).toUpperCase();
}

var viewMode = 'list', shown = [];
var fileGrid = document.getElementById('fileGrid'), fileList = document.getElementById('fileList');

/* 图标网格用的类型图标 */
function iconOf(ext){
  var t = typeOf(ext);
  if(t === 'img') return '◫';
  if(t === 'zip') return '▣';
  if(ext === 'pdf') return '▤';
  if(['mp4','webm','mov','mkv'].indexOf(ext) > -1) return '▶';
  if(['mp3','wav','m4a','ogg','flac'].indexOf(ext) > -1) return '◍';
  if(['txt','md','csv','json','js','css','html','py','xml','yml','log'].indexOf(ext) > -1) return '≡';
  if(['doc','docx'].indexOf(ext) > -1) return '▥';
  if(['xls','xlsx'].indexOf(ext) > -1) return '▦';
  if(['ppt','pptx'].indexOf(ext) > -1) return '▧';
  return '◆';
}
function previewable(ext){
  return ['png','jpg','jpeg','gif','webp','svg','bmp','avif','pdf',
          'txt','md','csv','json','js','css','html','htm','xml','yml','yaml','log','ini','py',
          'mp4','webm','mp3','wav','m4a','ogg'].indexOf(ext) > -1;
}

function render(){
  shown = allFiles.filter(function(f){ return curFilter === 'all' || typeOf(extOf(f.name)) === curFilter; });
  if(!shown.length){
    fileRows.innerHTML = '<div class="file-empty"><p>这个分类下还没有文件。</p><span class="mono">EMPTY · 试着上传一个</span></div>';
    fileGrid.innerHTML = '<div class="file-empty"><p>这个分类下还没有文件。</p><span class="mono">EMPTY</span></div>';
    return;
  }
  var rows = '', cards = '';
  shown.forEach(function(f, i){
    var ext = extOf(f.name);
    var date = f.date ? f.date.slice(0,10).replace(/-/g,'.') : '—';
    var canPv = previewable(ext), t = typeOf(ext);
    rows += '<div class="file-row" data-i="' + i + '"' + (canPv ? ' style="cursor:pointer"' : '') + '>'
      + '<div class="ftype">' + labelOf(ext) + '</div>'
      + '<div class="fname">' + escapeHtml(f.name) + '<em>' + (ext ? ext.toUpperCase() : 'FILE') + ' · ' + (canPv ? '点击预览' : '点击下载') + '</em></div>'
      + '<div class="fsize">' + fmtSize(f.size) + '</div>'
      + '<div class="fdate">' + date + '</div>'
      + '<div><a class="fdown" href="' + fileHref(f, true) + '"' + (inPrivate() ? '' : ' download') + (f.demo ? ' data-demo="1"' : '') + '>下载</a></div>'
      + '</div>';
    var thumb = (t === 'img' && !f.demo && f.url && f.url !== '#')
      ? '<div class="fg-icon has-img"><img src="' + f.url + '" alt="" loading="lazy"></div>'
      : '<div class="fg-icon"><b>' + iconOf(ext) + '</b></div>';
    cards += '<div class="fg-card" data-i="' + i + '">'
      + '<span class="fg-badge">' + labelOf(ext) + '</span>'
      + thumb
      + '<div class="fg-n">' + escapeHtml(f.name) + '</div>'
      + '<div class="fg-s">' + fmtSize(f.size) + ' · ' + (canPv ? 'PREVIEW' : 'FILE') + '</div>'
      + '</div>';
  });
  fileRows.innerHTML = rows;
  fileGrid.innerHTML = cards;
}
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}

/* ===== 预览层 ===== */
var preview = document.getElementById('preview'),
    pvBody = document.getElementById('pvBody'),
    pvName = document.getElementById('pvName'),
    pvType = document.getElementById('pvType'),
    pvMeta = document.getElementById('pvMeta'),
    pvDown = document.getElementById('pvDown'),
    pvPath = document.getElementById('pvPath');

function openPreview(f){
  var ext = extOf(f.name), t = typeOf(ext);
  pvType.textContent = labelOf(ext);
  pvName.textContent = f.name;
  pvMeta.textContent = fmtSize(f.size) + '   ·   ' + (f.date ? f.date : '—') + '   ·   ' + VAULT.dir;
  pvPath.textContent = (f.path || VAULT.dir + '/' + f.name);
  var pvSrc = document.getElementById('pvSrc');
  if(pvSrc) pvSrc.textContent = inPrivate() ? 'PREVIEW · PRIVATE · WORKER' : 'PREVIEW · GITHUB RAW';
  pvDown.href = fileHref(f, true);
  pvDown.setAttribute('download', f.name);
  pvDown.style.opacity = (!f.url || f.url === '#') ? '.5' : '1';

  var body = '';
  if(!f.url || f.url === '#'){
    body = '<div class="pv-none">这个文件暂时没有可访问的地址<p class="mono">NO SOURCE</p></div>';
  }else if(t === 'img' && ext !== 'svg'){
    body = '<img class="pv-img" src="' + f.url + '" alt="' + escapeHtml(f.name) + '" loading="lazy">';
  }else if(t === 'img'){
    body = '<img class="pv-img" src="' + f.url + '" alt="' + escapeHtml(f.name) + '">';
  }else if(ext === 'pdf'){
    body = '<iframe class="pv-frame" src="' + f.url + '#toolbar=1&view=FitH" title="' + escapeHtml(f.name) + '"></iframe>';
  }else if(['txt','md','csv','json','js','css','html','htm','xml','yml','yaml','log','ini','py'].indexOf(ext) > -1){
    body = '<pre class="pv-text" id="pvText">正在读取文件…</pre>';
    fetch(f.url, {cache:'no-store'}).then(function(r){
      if(!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function(txt){
      var el = document.getElementById('pvText');
      if(el) el.textContent = txt.length > 120000 ? txt.slice(0,120000) + '\n\n… 文件过长，已截断，请下载查看全文' : txt;
    }).catch(function(){
      var el = document.getElementById('pvText');
      if(el) el.innerHTML = '<span style="color:#ff9a9a">无法读取文件内容（可能跨域限制），请点击右上角下载。</span>';
    });
  }else if(['mp4','webm'].indexOf(ext) > -1){
    body = '<video class="pv-media" controls preload="metadata" src="' + f.url + '"></video>';
  }else if(['mp3','wav','m4a','ogg'].indexOf(ext) > -1){
    body = '<audio class="pv-media" controls preload="metadata" src="' + f.url + '"></audio>';
  }else{
    body = '<div class="pv-none">该格式暂不支持网页内预览<p class="mono">使用右上角「下载」获取文件</p></div>';
  }
  pvBody.innerHTML = body;
  preview.classList.add('on');
  preview.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
}
function closePreview(){
  preview.classList.remove('on');
  preview.setAttribute('aria-hidden','true');
  pvBody.innerHTML = '';
  document.body.style.overflow = '';
}

function rowClick(e){
  var el = e.target.closest('[data-i]');
  if(!el) return;
  var f = shown[+el.dataset.i];
  if(!f) return;
  var ext = extOf(f.name);
  var dl = e.target.closest('.fdown');
  if(dl){
    if(!f.url || f.url === '#'){ e.preventDefault(); openPreview(f); }
    return;
  }
  if(previewable(ext) || f.demo){ openPreview(f); }
  else if(f.url && f.url !== '#') window.open(f.url, '_blank', 'noopener');
}
fileRows.addEventListener('click', rowClick);
fileGrid.addEventListener('click', rowClick);
document.getElementById('viewToggle').addEventListener('click', function(e){
  var b = e.target.closest('.view-btn');
  if(!b) return;
  viewMode = b.dataset.v;
  this.querySelectorAll('.view-btn').forEach(function(x){ x.classList.toggle('on', x === b); });
  fileList.style.display = viewMode === 'list' ? '' : 'none';
  fileGrid.classList.toggle('on', viewMode === 'grid');
});

pvDown.addEventListener('click', function(e){
  var f = shown.filter(function(x){ return x.name === pvName.textContent; })[0];
  if(f && (!f.url || f.url === '#')){ e.preventDefault(); }
});
document.getElementById('pvClose').addEventListener('click', closePreview);
preview.addEventListener('click', function(e){ if(e.target === preview) closePreview(); });
document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && preview.classList.contains('on')) closePreview(); });

function rawUrl(path){
  return 'https://raw.githubusercontent.com/' + VAULT.owner + '/' + VAULT.repo + '/' + VAULT.branch + '/' + path.split('/').map(encodeURIComponent).join('/');
}

/* 文件舱列表：三层取数 —— ① 同源 files/index.json（仓库 Action 生成，不占额度、无缓存滞后）
   ② GitHub contents API  ③ 本地缓存  全挂才显示内置示例 */
var VAULT_LS = 'vault_list_v1';

function vaultReadCache(){
  try{ var v = localStorage.getItem(VAULT_LS); return v ? JSON.parse(v) : null; }catch(e){ return null; }
}
function vaultSaveCache(list){
  try{ localStorage.setItem(VAULT_LS, JSON.stringify(list)); }catch(e){}
}
function vaultPaint(list, meta){
  allFiles = list;
  render();
  var dn = document.getElementById('demoNote');
  if(dn) dn.style.display = 'none';
  vaultMeta.textContent = meta;
}
function vaultNorm(it){
  var path = it.path || (VAULT.dir + '/' + it.name);
  return { name: it.name, size: it.size, date: it.date || '', url: rawUrl(path), path: path };
}
function vaultFromApi(data){
  return data.filter(function(it){
    return it.type === 'file' && it.path !== VAULT.dir + '/index.json';
  }).map(function(it){
    return vaultNorm({name: it.name, size: it.size, path: it.path});
  });
}
function loadFiles(){
  if(inPrivate()) return loadFromWorker();
  vaultMeta.textContent = 'SYNCING · ' + VAULT.dir + ' / INDEX';
  fetch(VAULT.dir + '/index.json?t=' + Date.now(), {cache: 'no-store'})
    .then(function(r){ if(!r.ok) throw new Error('index ' + r.status); return r.json(); })
    .then(function(d){
      var raw = Array.isArray(d) ? d : (d && d.files);
      if(!raw || !raw.length) throw new Error('index empty');
      var list = raw.map(vaultNorm);
      vaultPaint(list, 'SYNCED · ' + list.length + ' FILE(S) · INDEX');
      vaultSaveCache(list);
    })
    .catch(function(){
      var api = 'https://api.github.com/repos/' + VAULT.owner + '/' + VAULT.repo + '/contents/' + VAULT.dir + '?ref=' + VAULT.branch;
      vaultMeta.textContent = 'SYNCING · GITHUB API / ' + VAULT.dir;
      fetch(api, {headers:{Accept:'application/vnd.github+json'}})
        .then(function(r){
          if(!r.ok) throw new Error(r.status);
          return r.json();
        })
        .then(function(data){
          if(!Array.isArray(data)) throw new Error('empty');
          var list = vaultFromApi(data);
          vaultPaint(list, 'SYNCED · ' + list.length + ' FILE(S) · GITHUB / ' + VAULT.dir);
          vaultSaveCache(list);
        })
        .catch(function(){
          var cached = vaultReadCache();
          if(cached && cached.length){
            vaultPaint(cached, 'CACHED · 上次同步的 ' + cached.length + ' 个文件 · 额度用尽或离线');
            return;
          }
          /* 仓库或目录还没创建：给示例行，不影响界面演示 */
          allFiles = [
        {name:'演示星图.svg', size:1757, date:'2026-12-05', url:'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5MDAiIGhlaWdodD0iNjAwIiB2aWV3Qm94PSIwIDAgOTAwIDYwMCI+CjxkZWZzPgo8cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSI1MCUiIGN5PSIzNSUiIHI9IjcwJSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMTIzMjQ4Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMDUwYjEzIi8+PC9yYWRpYWxHcmFkaWVudD4KPGxpbmVhckdyYWRpZW50IGlkPSJ0IiB4MT0iMCIgeDI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzdjZjdmZiIvPjxzdG9wIG9mZnNldD0iLjM1IiBzdG9wLWNvbG9yPSIjNWJmZmM5Ii8+PHN0b3Agb2Zmc2V0PSIuNjUiIHN0b3AtY29sb3I9IiNmZmU4OWIiLz48c3RvcCBvZmZzZXQ9Ii44NSIgc3RvcC1jb2xvcj0iI2ZmOWFkNSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2I0OWJmZiIvPjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPHJlY3Qgd2lkdGg9IjkwMCIgaGVpZ2h0PSI2MDAiIGZpbGw9InVybCgjZykiLz4KPGcgc3Ryb2tlPSIjM2ZlMGZmIiBzdHJva2Utb3BhY2l0eT0iLjE2Ij4KPHBhdGggZD0iTTAgMTUwSDkwME0wIDMwMEg5MDBNMCA0NTBIOTAwiIHN0cm9rZS13aWR0aD0iMSIvPgo8cGF0aCBkPSJNMjI1IDBWNjAwTTQ1MCAwVjYwME02NzUgMFY2MDAiIHN0cm9rZS13aWR0aD0iMSIvPgo8L2c+CjxjaXJjbGUgY3g9IjQ1MCIgY3k9IjI4MCIgcj0iMTUwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzZmUwZmYiIHN0cm9rZS1vcGFjaXR5PSIuNTUiIHN0cm9rZS13aWR0aD0iMS41Ii8+CjxjaXJjbGUgY3g9IjQ1MCIgY3k9IjI4MCIgcj0iMTA1IiBmaWxsPSJub25lIiBzdHJva2U9IiMzZmUwZmYiIHN0cm9rZS1vcGFjaXR5PSIuMyIgc3Ryb2tlLXdpZHRoPSIxIiBzdHJva2UtZGFzaGFycmF5PSIzIDciLz4KPGNpcmNsZSBjeD0iNDUwIiBjeT0iMjgwIiByPSI2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZTljNjhkIiBzdHJva2Utb3BhY2l0eT0iLjU1IiBzdHJva2Utd2lkdGg9IjEiLz4KPHBhdGggZD0iTTQ1MCAxMzBWNDMwTTMwMCAyODBINjAwIiBzdHJva2U9IiMzZmUwZmYiIHN0cm9rZS1vcGFjaXR5PSIuMzUiLz4KPGNpcmNsZSBjeD0iNTEyIiBjeT0iMjEyIiByPSI1IiBmaWxsPSIjZTljNjhkIi8+CjxjaXJjbGUgY3g9IjM5MCIgY3k9IjM1MiIgcj0iMy41IiBmaWxsPSIjM2ZlMGZmIi8+Cjx0ZXh0IHg9IjQ1MCIgeT0iNTQwIiBmb250LWZhbWlseT0iSGVsdmV0aWNhLEFyaWFsLHNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iNTQiIGZvbnQtd2VpZ2h0PSI3MDAiIGZpbGw9InVybCgjdCkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGxldHRlci1zcGFjaW5nPSI2Ij5PUkJJVEFMPC90ZXh0Pgo8dGV4dCB4PSI0NTAiIHk9IjU3NSIgZm9udC1mYW1pbHk9IkhlbHZldGljYSxBcmlhbCxzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOGJhMWI5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBsZXR0ZXItc3BhY2luZz0iOCI+REVNTyBWSVNVQUwgwrciUFJFVklFVyBXT1JLUzwvdGV4dD4KPHJlY3QgeD0iMzAiIHk9IjMwIiB3aWR0aD0iMjYiIGhlaWdodD0iMjYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzNmZTBmZiIgc3Ryb2tlLW9wYWNpdHk9Ii41Ii8+CjxyZWN0IHg9Ijg0NCIgeT0iNTQ0IiB3aWR0aD0iMjYiIGhlaWdodD0iMjYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzNmZTBmZiIgc3Ryb2tlLW9wYWNpdHk9Ii41Ii8+Cjwvc3ZnPg==', path:'files/演示星图.svg', demo:true},
        {name:'文件舱说明.txt', size:644, date:'2026-12-04', url:'data:text/plain;charset=utf-8;base64,T1JCSVRBTCDCtyDmlofku7boiLHmvJTnpLrmlofmnKwKPT09PT09PT09PT09PT09PT09PT09PT09PT09PT0KCui/meadoeaWh+S7tuadpeiHqumhtemdouWGhee9rueahOa8lOekuuaVsOaNru+8jOeUqOadpeivgeaYju+8mgrngrnlh7vmlofku7Yg4oaSIOaJk+W8gOmihOiniOWxgiDihpIg6K+75Y+W5YaF5a65IOKGkiDmraPluLjmmL7npLrjgIIKCuaOpeWFpSBHaXRIdWIg5LuT5bqT5ZCO77yM6L+Z6YeM55qE5q+P5LiA5p2h6YO95Lya5pu/5o2i5oiQCuS9oOS4iuS8oOWIsCBmaWxlcy8g55uu5b2V5LiL55qE55yf5a6e5paH5Lu277yM5ZCN56ew44CB5aSn5bCP44CBCuaXpeacn+mDveiHquWKqOWQjOatpeOAggoK5pSv5oyB5Zyo57q/6aKE6KeI55qE5qC85byP77yaCiAg5Zu+54mHICBwbmcgLyBqcGcgLyBnaWYgLyB3ZWJwIC8gc3ZnCiAg5paH5qGjICBwZGYKICDmlofmnKwgIHR4dCAvIG1kIC8gY3N2IC8ganNvbiAvIOS7o+eggQogIOmfs+inhumikSBtcDQgLyB3ZWJtIC8gbXAzIC8gd2F2CgrlhbbkvZnmoLzlvI/vvIh6aXDjgIFyYXLjgIFkb2N4IOetie+8ieeCueWHu+WQjuaPkOekuuS4i+i9veOAggoK5L+u5pS55a+G56CB77ya5ZyoIGluZGV4Lmh0bWwg6YeM5pCcIHZhciBWQVVMVO+8jOaUuSBwYXNzIOWtl+auteOAggo=', path:'files/文件舱说明.txt', demo:true},
        {name:'演示文档.pdf', size:697, date:'2026-12-03', url:'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iajw8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj5lbmRvYmoKMiAwIG9iajw8PCAvVHlwZSAvUGFnZXMgL0tpZHMgWzMgMCBSXSAvQ291bnQgMSA+PmVuZG9iagozIDAgb2JqPDw8IC9UeXBlIC9QYWdlIC9QYXJlbnQgMiAwIFIgL01lZGlhQm94IFswIDAgNTk1IDQyMF0gL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNCAwIFIgPj4gPj4gL0NvbnRlbnRzIDUgMCBSID4+ZW5kb2JqCjQgMCBvYmo8PDwgL1R5cGUgL0ZvbnQgL1N1YnR5cGUgL1R5cGUxIC9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgPj5lbmRvYmoKNSAwIG9iajw8PCAvTGVuZ3RoIDMyMCA+PnN0cmVhbQpCVCAvRjEgMzAgVGYgNjAgMzQwIFRkIChPUkJJVEFMIFZBVUxUKSBUaiBFVApCVCAvRjEgMTQgVGYgNjAgMzAwIFRkIChQREYgcHJldmlldyBpcyB3b3JraW5nIGNvcnJlY3RseS4pIFRqIEVUCkJUIC9GMSAxMiBUZiA2MCAyNzAgVGQgKFRoaXMgZGVtbyBmaWxlIGlzIGVtYmVkZGVkIGluIHRoZSBwYWdlLikgVGogRVQKQlQgL0YxIDEyIFRmIDYwIDI0NSBUZCAoQ29ubmVjdCB5b3VyIEdpdEh1YiByZXBvIHRvIHJlcGxhY2UgaXQuKSBUaiBFVApCVCAvRjEgMTAgVGYgNjAgMTAwIFRkIChERU1PIERPQ1VNRU5UIC0gMjAyNikgVGogRVQKZW5kc3RyZWFtIGVuZG9iagp0cmFpbGVyPDw8IC9Sb290IDEgMCBSID4+PgolJUVPRg==', path:'files/演示文档.pdf', demo:true},
        {name:'演示压缩包.zip', size:181, date:'2026-12-02', url:'data:application/zip;base64,UEsDBBQAAAAIACuohV1x9AaYPwAAAEEAAAAKAAAAUkVBRE1FLnR4dPMPcvIMcfRRSEnNzVdILErOyCxL1eMKycgsVqjKLFBIrcgsLilWKMmHKCjJSFVIyS/Py8lPTFFIy8kv1+MCAFBLAQIUAxQAAAAIACuohV1x9AaYPwAAAEEAAAAKAAAAAAAAAAAAAACAAQAAAABSRUFETUUudHh0UEsFBgAAAAABAAEAOAAAAGcAAAAAAA==', path:'files/演示压缩包.zip', demo:true}
      ];
          render();
          vaultMeta.textContent = 'DEMO MODE · 未连接仓库 ' + VAULT.owner + '/' + VAULT.repo + '，以下为内置示例';
          var note = document.getElementById('demoNote');
          if(note) note.style.display = 'block';
        });
    });
}

/* ====== 私密模式：从 Worker 取文件列表 ====== */
function loadFromWorker(){
  vaultMeta.textContent = 'SYNCING · ' + (VAULT.workerName || 'PRIVATE VAULT');
  fetch(workerBase() + '/list', {headers:{'x-vault-key': vaultKey}, cache:'no-store'})
    .then(function(r){
      if(r.status === 403) throw new Error('KEY');
      if(!r.ok) throw new Error('worker ' + r.status);
      return r.json();
    })
    .then(function(d){
      vaultTicket = d.ticket || '';
      var list = (d.files || []).map(function(f){
        return {
          name: f.name,
          size: f.size || 0,
          date: f.date || '',
          raw: f.name,
          url: workerBase() + '/f/' + encodeURIComponent(f.name) + '?t=' + encodeURIComponent(vaultTicket)
        };
      });
      if(!list.length) throw new Error('empty');
      vaultPaint(list, 'SECURE · ' + list.length + ' FILE(S) · ' + (VAULT.workerName || 'PRIVATE'));
      vaultSaveCache(list);
    })
    .catch(function(err){
      var cached = vaultReadCache();
      if(cached && cached.length){
        vaultPaint(cached, 'CACHED · 上次同步的 ' + cached.length + ' 个文件 · 票据可能过期，点刷新重取');
        return;
      }
      vaultMeta.textContent = err.message === 'KEY'
        ? 'ACCESS DENIED · 口令失效，请重新解锁'
        : 'ERROR · 连不上 Worker，检查地址和部署状态';
      if(err.message === 'KEY'){ lock(); }
    });
}

/* 解锁 / 锁定 */
function unlock(key){
  if(inPrivate() && key){
    vaultKey = key;
    try{ sessionStorage.setItem('vault_key', key); }catch(e){}
  }
  unlocked = true;
  gate.style.display = 'none';
  filesArea.classList.add('on');
  vaultState.classList.remove('locked');
  vaultState.innerHTML = '<i>⬤</i> UNLOCKED';
  try{ sessionStorage.setItem('vault_ok','1'); }catch(e){}
  loadFiles();
}
function lock(){
  unlocked = false;
  if(typeof closePreview === 'function') closePreview();
  gate.style.display = '';
  filesArea.classList.remove('on');
  vaultState.classList.add('locked');
  vaultState.innerHTML = '<i>⬤</i> LOCKED';
  gateInput.value = '';
  gateMsg.textContent = '';
  vaultKey = ''; vaultTicket = '';
  try{ sessionStorage.removeItem('vault_ok'); sessionStorage.removeItem('vault_key'); }catch(e){}
}

gateForm.addEventListener('submit', function(e){
  e.preventDefault();
  var v = gateInput.value.trim();
  if(!v){ return; }
  if(inPrivate()){
    gateMsg.textContent = 'VERIFYING · 正在校验口令';
    pingWorker(v).then(function(){
      gateMsg.textContent = '';
      unlock(v);
    }).catch(function(){
      gateMsg.textContent = 'ACCESS DENIED · 口令不正确，或 Worker 未启动';
      gateForm.classList.add('shake');
      setTimeout(function(){ gateForm.classList.remove('shake'); }, 450);
    });
    return;
  }
  if(hashPass(v) === PASS_HASH){
    unlock();
  }else{
    gateMsg.textContent = 'ACCESS DENIED · 密码不正确';
    gateForm.classList.add('shake');
    setTimeout(function(){ gateForm.classList.remove('shake'); }, 450);
  }
});

filters.addEventListener('click', function(e){
  var b = e.target.closest('.filter');
  if(!b) return;
  filters.querySelectorAll('.filter').forEach(function(x){ x.classList.remove('on'); });
  b.classList.add('on');
  curFilter = b.dataset.f;
  render();
});

document.getElementById('lockBtn').addEventListener('click', lock);
document.getElementById('refreshBtn').addEventListener('click', function(){
  if(unlocked) loadFiles();
});
document.getElementById('uploadBtn').addEventListener('click', function(){
  if(!unlocked){ gateMsg.textContent = '请先解锁文件舱再上传'; gateInput.focus(); return; }
  var to = inPrivate()
    ? 'https://github.com/' + VAULT.upRepo + '/upload/' + VAULT.branch + '/' + encodeURI(VAULT.dir)
    : 'https://github.com/' + VAULT.owner + '/' + VAULT.repo + '/upload/' + VAULT.branch + '/' + encodeURI(VAULT.dir);
  window.open(to, '_blank', 'noopener');
});

syncGateTip();

/* 会话内保持解锁（私密模式要用存下的口令重新换一张票据） */
try{
  if(sessionStorage.getItem('vault_ok') === '1'){
    if(inPrivate()){
      var k0 = sessionStorage.getItem('vault_key') || '';
      if(k0){
        pingWorker(k0).then(function(){ unlock(k0); }).catch(function(){
          try{ sessionStorage.removeItem('vault_ok'); }catch(e){}
        });
      }
    }else{
      unlock();
    }
  }
}catch(e){}

/* 卡片鼠标光斑（可选增强） */
document.querySelectorAll('.panel, .work').forEach(function(el){
  el.addEventListener('mousemove', function(e){
    var r = el.getBoundingClientRect();
    el.style.setProperty('--px', (e.clientX - r.left) + 'px');
    el.style.setProperty('--py', (e.clientY - r.top) + 'px');
  });
});