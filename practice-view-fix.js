(()=>{"use strict";
const css=[
"#gsIndependentStudy,#gsIndependentPractice,#gsIndependentTest,#gsPracticeCBT{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;max-height:100dvh!important;margin:0!important;border-radius:0!important;overflow-y:auto!important;overscroll-behavior:contain!important}",
"#gsIndependentStudy{z-index:99999!important;background:#fff!important;padding:0!important}",
"#gsIndependentStudy>article{width:100%!important;max-width:none!important;min-height:100%!important;max-height:none!important;margin:0!important;border-radius:0!important;padding:16px!important;overflow:visible!important}",
"#gsIndependentStudy header{position:sticky;top:0;z-index:3;background:#fff;padding:8px 0;border-bottom:1px solid #e2e8f0}",
"#gsIndependentStudy [data-gs-study-back]{background:#1d4ed8;color:#fff;border:0;border-radius:10px;padding:10px 14px;font-weight:800}",
"#gsIndependentTest{z-index:100000!important;background:#f1f5f9!important}",
"#gsIndependentTest>header{position:sticky!important;top:0!important}",
"#gsPracticeCBT{z-index:100000!important;background:#f1f5f9!important}",
"#gsPracticeCBT .gs-cbt-box{width:100%!important;max-width:none!important;min-height:100%!important;max-height:none!important;margin:0!important;border-radius:0!important;overflow-y:auto!important;padding:16px!important}",
"#gsIndependentPractice{z-index:99999!important;background:#fff!important;padding:0!important}",
"#gsIndependentPractice>article{width:100%!important;max-width:none!important;min-height:100%!important;max-height:none!important;margin:0!important;border-radius:0!important}",
"@media(max-width:600px){#gsIndependentStudy>article{padding:12px!important}#gsIndependentStudy [data-gs-study-back]{width:100%;margin-bottom:8px}}"
].join("\n");
const style=document.createElement("style");style.id="gs-practice-view-fix-css";style.textContent=css;document.head.appendChild(style);
function install(){
const study=document.getElementById("gsIndependentStudy"),test=document.getElementById("gsIndependentTest");
if(study&&!study.querySelector("[data-gs-study-back]")){const head=study.querySelector("header");if(head){const back=document.createElement("button");back.type="button";back.dataset.gsStudyBack="";back.textContent="← वापस जाएँ (Back)";back.addEventListener("click",()=>{study.style.display="none";document.body.style.overflow="";});head.prepend(back);}}
if(typeof window.openStudyNote==="function"&&!window.openStudyNote.__gsFixed){const original=window.openStudyNote;const wrapped=function(subject,chapter){original(subject,chapter);const view=document.getElementById("gsIndependentStudy");if(view){view.style.display="block";view.style.position="fixed";view.style.inset="0";view.style.zIndex="99999";view.style.overflowY="auto";view.style.background="#fff";document.body.style.overflow="hidden";}install();};wrapped.__gsFixed=true;window.openStudyNote=wrapped;}
if(typeof window.openChapterTest==="function"&&!window.openChapterTest.__gsFixed){const original=window.openChapterTest;const wrapped=function(subject,chapter){original(subject,chapter);if(test){test.style.display="flex";test.style.position="fixed";test.style.inset="0";test.style.zIndex="100000";test.style.overflowY="auto";test.style.background="#f1f5f9";}document.body.style.overflow="hidden";};wrapped.__gsFixed=true;window.openChapterTest=wrapped;}
}
function hideTechnicalErrors(root){const walker=document.createTreeWalker(root||document.body,NodeFilter.SHOW_ELEMENT);let node;while((node=walker.nextNode())){if(node.id==="gs-practice-view-fix-css")continue;const t=(node.childElementCount===0?node.textContent:"").trim();if(/Invalid API key|डेटाबेस सामग्री लोड नहीं हुई/i.test(t)){node.style.display="none";node.setAttribute("aria-hidden","true");}}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install);else install();
const observer=new MutationObserver(()=>{install();hideTechnicalErrors(document.body);});observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true});hideTechnicalErrors(document.body);
})();