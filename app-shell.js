(()=>{if(window.__gyansetuShell)return;window.__gyansetuShell=true;const css=`
:root{--gs-navy:#101d38;--gs-gold:#e9bd58;--gs-muted:#8190a8}
body{padding-bottom:86px!important;-webkit-tap-highlight-color:transparent}
.gs-bottom{position:fixed;z-index:99999;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));height:66px;background:rgba(16,29,56,.97);border:1px solid #ffffff20;border-radius:20px;display:grid;grid-template-columns:repeat(6,1fr);align-items:center;padding:5px;box-shadow:0 10px 35px #101d3850;backdrop-filter:blur(16px)}
.gs-bottom a{height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:#b9c4d5;text-decoration:none;font:600 10px Arial,sans-serif;border-radius:14px}
.gs-bottom a span:first-child{font-size:20px;line-height:22px}
.gs-bottom a.gs-active{color:var(--gs-gold);background:#ffffff12}
.gs-topline{position:fixed;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#e9bd58,#f7e4a8,#e9bd58);z-index:100000;transform:scaleX(0);transform-origin:left;transition:transform .25s}
.gs-splash{position:fixed;inset:0;background:linear-gradient(145deg,#0b1730,#203f68);z-index:100001;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;transition:opacity .35s,visibility .35s}
.gs-splash.gs-hide{opacity:0;visibility:hidden;pointer-events:none}
.gs-mark{width:82px;height:82px;border-radius:25px;background:linear-gradient(145deg,#f8df91,#d6a83d);display:grid;place-items:center;color:#101d38;font-size:39px;box-shadow:0 12px 35px #0005}
.gs-splash strong{font:800 27px Arial,sans-serif;letter-spacing:2px;margin-top:18px;color:#f5d982}
.gs-splash small{margin-top:7px;color:#d5deec;font:14px Arial}
a,button{touch-action:manipulation}
@media(min-width:700px){.gs-bottom{max-width:520px;left:50%;right:auto;width:calc(100% - 30px);transform:translateX(-50%)}}
`;const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const splash=document.createElement('div');splash.className='gs-splash';splash.innerHTML='<div class="gs-mark">📚</div><strong>GYANSETU</strong><small>ज्ञान से सफलता तक</small>';document.body.appendChild(splash);setTimeout(()=>splash.classList.add('gs-hide'),950);setTimeout(()=>splash.remove(),1450);
const bar=document.createElement('nav');bar.className='gs-bottom';const items=[['⌂','होम','index.html'],['▤','GK-GS','gk-gs.html'],['✦','AI','ai-assistant.html'],['❖','PYQ','pyq.html'],['✎','टेस्ट','test.html'],['♙','प्रोफाइल','student.html']];const current=location.pathname.split('/').pop()||'index.html';for(const [icon,label,url] of items){const a=document.createElement('a');a.href=url;a.innerHTML='<span>'+icon+'</span><span>'+label+'</span>';if(current===url||(current==='dashboard.html'&&url==='student.html'))a.classList.add('gs-active');bar.appendChild(a)}document.body.appendChild(bar);
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(a&&a.origin===location.origin){const top=document.querySelector('.gs-topline')||document.body.appendChild(Object.assign(document.createElement('div'),{className:'gs-topline'}));top.style.transform='scaleX(.72)'}});
})();