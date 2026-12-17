"use strict";
/* GYANSETU live SSC/RRB portal — Supabase public client + RLS-protected admin */
const SUPABASE_URL = "https://wxbwqjvhosjjdigyhmxa.supabase.co";
const SUPABASE_KEY = "sb_publishable_ix3-l1d6g_JOJGXl9iXTlA_Dtk8ilwk";
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const LOCAL_CONTENT_KEY = "gyansetu-admin-local-content-v1";
function readLocalContent(){try{const v=JSON.parse(localStorage.getItem(LOCAL_CONTENT_KEY)||"{}");return {alerts:Array.isArray(v.alerts)?v.alerts:[],affairs:Array.isArray(v.affairs)?v.affairs:[],pdfs:Array.isArray(v.pdfs)?v.pdfs:[],tests:Array.isArray(v.tests)?v.tests:[]};}catch(e){console.warn("GYANSETU local backup read failed:",e);return {alerts:[],affairs:[],pdfs:[],tests:[]};}}
function combineLocal(type,remote){const local=readLocalContent()[type].filter(x=>x._localOnly),ids=new Set(local.map(x=>String(x.id)));return [...local,...(remote||[]).filter(x=>!ids.has(String(x.id)))];}
const isAdminRoute = location.pathname.replace(/\/+$/, "").endsWith("/admin");
const escPortal = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const datePortal = v => {
  if (!v) return "—";
  const d = new Date(String(v).slice(0,10) + "T00:00:00");
  return Number.isNaN(d.getTime()) ? escPortal(v) : d.toLocaleDateString("hi-IN",{day:"2-digit",month:"short",year:"numeric"});
};
const officialPortalUrl = value => {
  try {
    const u = new URL(value);
    const host = u.hostname.toLowerCase();
    const allowed = ["ssc.gov.in","rrbcdg.gov.in","rrbapply.gov.in","ibps.in","upsc.gov.in","nta.ac.in","joinindianarmy.nic.in","agnipathvayu.cdac.in","joinindiannavy.gov.in","ctet.nic.in","psc.cg.gov.in","vyapamcg.cgstate.gov.in","cgpolice.gov.in","forest.cg.gov.in","highcourt.cg.gov.in","erojgar.cg.gov.in"].some(domain => host === domain || host.endsWith("."+domain)) || host.endsWith(".indianrailways.gov.in");
    return u.protocol === "https:" && allowed ? u.href : "";
  } catch { return ""; }
};
let portalUser = null;
let portalAlerts = [], portalAffairs = [], portalPdfs = [], portalTests = [];
let dailyQuizQuestions = [], dailyQuizSubmitted = false;
let adminRecords = {alerts:[],affairs:[],pdfs:[],tests:[]};

function renderPortalAlerts() {
  const targets = {recruitment:$("#recruitmentFeed"),admit_card:$("#admitFeed"),result:$("#resultFeed")};
  Object.entries(targets).forEach(([kind,el]) => {
    if (!el) return;
    const rows = portalAlerts.filter(x => x.category === kind && x.is_published !== false);
    el.innerHTML = rows.length ? rows.map(a => {
      const url = officialPortalUrl(a.link);
      return '<article class="live-card searchable-item" data-global-search="'+escPortal([a.title,a.body,a.organization].join(" "))+'">'+
        '<div class="live-meta"><span class="live-tag">'+escPortal(a.organization || "SSC / RRB")+'</span><span class="live-tag">'+escPortal(a.status || "Update")+'</span></div>'+
        '<h4>'+escPortal(a.title)+'</h4><p>'+escPortal(a.body || "")+'</p>'+
        '<p>आवेदन: '+datePortal(a.application_start_date)+' · अंतिम तिथि: '+datePortal(a.last_date)+'<br>परीक्षा / जारी: '+datePortal(a.exam_date)+'</p>'+
        (url ? '<a class="live-link" href="'+escPortal(url)+'" target="_blank" rel="noopener">आधिकारिक नोटिस देखें ↗</a>' : '<small>आधिकारिक लिंक उपलब्ध नहीं</small>')+
      '</article>';
    }).join("") : '<div class="live-empty">अभी कोई सत्यापित अपडेट प्रकाशित नहीं है। नए नोटिस के लिए SSC / RRB की आधिकारिक वेबसाइट देखें।</div>';
  });
  const stamp = $("#alertsUpdated");
  if (stamp) stamp.textContent = "अंतिम अपडेट: " + new Date().toLocaleString("hi-IN");
}

function renderDailyQuiz() {
  const el = $("#dailyQuiz");
  if (!el) return;
  if (!dailyQuizQuestions.length) {
    el.innerHTML = '<div class="live-empty">आज के पोस्ट के साथ Admin द्वारा 5 सवालों का Quiz जोड़ना बाकी है।</div>';
    return;
  }
  dailyQuizSubmitted = false;
  el.innerHTML = dailyQuizQuestions.map((q,i) =>
    '<div class="quiz-question"><b>'+(i+1)+'. '+escPortal(q.question)+'</b>'+
    (q.options || []).slice(0,4).map((option,j) =>
      '<label class="quiz-option"><input type="radio" name="dailyq'+i+'" value="'+j+'"> '+escPortal(option)+'</label>'
    ).join("")+'<div id="dailyFeedback'+i+'"></div></div>'
  ).join("")+'<button class="btn primary" id="submitDailyQuiz" style="margin-top:12px">क्विज़ सबमिट करें</button><div id="dailyQuizResult" class="admin-status"></div>';
  $("#submitDailyQuiz").addEventListener("click", async () => {
    if (dailyQuizSubmitted) return;
    dailyQuizSubmitted = true;
    let score = 0;
    const answers = {};
    dailyQuizQuestions.forEach((q,i) => {
      const chosen = document.querySelector('input[name="dailyq'+i+'"]:checked');
      const value = chosen ? Number(chosen.value) : -1;
      answers[i] = value;
      const correct = value === Number(q.answer);
      if (correct) score++;
      $("#dailyFeedback"+i).innerHTML = '<div class="quiz-feedback">'+
        (correct ? "✓ सही उत्तर" : "✗ सही उत्तर: "+escPortal((q.options || [])[Number(q.answer)] || ""))+
        '<br>'+escPortal(q.explanation || "")+'</div>';
    });
    const best = Math.max(Number(localStorage.getItem("gyansetu-daily-best") || 0),score);
    localStorage.setItem("gyansetu-daily-best",String(best));
    $("#dailyQuizResult").textContent = "आपका स्कोर: "+score+"/"+dailyQuizQuestions.length+" · बेस्ट: "+best;
    const challenge=document.createElement("a");challenge.className="whatsapp-challenge";challenge.textContent="📲 WhatsApp पर दोस्तों को चैलेंज करें";challenge.href="https://wa.me/?text="+encodeURIComponent("मैंने GYANSETU Daily Mini Quiz में "+score+"/"+dailyQuizQuestions.length+" अंक पाए। आप भी खेलें: https://prashantdewangan666-hash.github.io/gyansetu/");challenge.target="_blank";challenge.rel="noopener";$("#dailyQuizResult").insertAdjacentElement("afterend",challenge);
    if (portalUser) {
      const {error} = await sb.from("quiz_results").insert({
        student_id:portalUser.id, score, total_questions:dailyQuizQuestions.length, answers
      });
      if (error) console.warn("Quiz result could not be synced:",error.message);
    }
  });
}

function renderPortalAffairs() {
  const feed = $("#affairsFeed");
  if (!feed) return;
  if (!portalAffairs.length) {
    feed.innerHTML = '<div class="live-empty">अभी Current Affairs पोस्ट नहीं हैं। Admin Dashboard से आज की सत्यापित खबरें जोड़ें।</div>';
    if ($("#dailyQuiz")) $("#dailyQuiz").innerHTML = '<div class="live-empty">आज का क्विज़ अभी उपलब्ध नहीं है।</div>';
    if ($("#monthlyPdfs")) $("#monthlyPdfs").innerHTML = "";
    return;
  }
  const sorted = [...portalAffairs].sort((a,b) => String(b.article_date).localeCompare(String(a.article_date)));
  const latest = sorted[0];
  if ($("#affairsDate")) $("#affairsDate").textContent = "नवीनतम: " + datePortal(latest.article_date);
  feed.innerHTML = sorted.map(a =>
    '<article class="affair-item searchable-item" data-global-search="'+escPortal([a.title,a.content,a.category].join(" "))+'">'+
    '<div class="live-meta"><span class="live-tag">'+datePortal(a.article_date)+'</span><span class="live-tag">'+escPortal(a.category || "Current Affairs")+'</span></div>'+
    '<h3>'+escPortal(a.title)+'</h3><p>'+escPortal(a.content || "")+'</p>'+(a.source_url && /^https:\/\//i.test(a.source_url) ? '<a class="live-link" href="'+escPortal(a.source_url)+'" target="_blank" rel="noopener">मूल सरकारी स्रोत ↗</a>' : '')+'</article>'
  ).join("");
  const seenMonths = new Set();
  const monthly = sorted.filter(a => {
    const month = String(a.article_date || "").slice(0,7);
    if (!a.monthly_pdf_url || seenMonths.has(month)) return false;
    seenMonths.add(month); return true;
  });
  if ($("#monthlyPdfs")) $("#monthlyPdfs").innerHTML = monthly.map(a =>
    '<a class="pdf-item searchable-item" data-global-search="'+escPortal(a.title)+'" href="'+escPortal(a.monthly_pdf_url)+'" target="_blank" rel="noopener" style="text-decoration:none;color:var(--text)">'+
    '<b>📄 '+escPortal(String(a.article_date || "").slice(0,7))+' Current Affairs PDF</b><small>'+escPortal(a.title)+'</small><span class="live-link">PDF डाउनलोड ↗</span></a>'
  ).join("");
  dailyQuizQuestions = (latest.quiz && latest.quiz.length ? latest.quiz : demoPortalData.affairs[0].quiz).slice(0,5);
  renderDailyQuiz();
}

function renderPortalPdfs() {
  const markup = portalPdfs.map(p =>
    '<a class="pdf-item searchable-item" data-global-search="'+escPortal([p.title,p.subject].join(" "))+'" href="'+escPortal(p.public_url)+'" target="_blank" rel="noopener" style="text-decoration:none;color:var(--text)">'+
    '<b>📘 '+escPortal(p.title)+'</b><small>'+escPortal(p.subject || "Study Material")+'</small><span class="live-link">PDF डाउनलोड ↗</span></a>'
  ).join("") || '<div class="live-empty">अभी PDF उपलब्ध नहीं हैं। Admin Dashboard से PDF जोड़ें।</div>';
  if ($("#pdfLibrary")) $("#pdfLibrary").innerHTML = markup;
}

function renderPortalTests() {
  const el = $("#dynamicTests");
  if (!el) return;
  el.innerHTML = portalTests.map(t =>
    '<article class="dynamic-test-card searchable-item" data-global-search="'+escPortal(t.title)+'">'+
    '<span class="pill">SSC / RAILWAY · SECURE CBT</span>'+
    '<h3>'+escPortal(t.title)+'</h3><p>'+Number(t.total_marks || 0)+' अंक · '+Number(t.duration_minutes || 15)+' मिनट · उत्तर जमा होने पर सर्वर पर जाँच</p>'+
    '<button type="button" class="btn primary" data-run-dynamic="'+escPortal(t.id)+'">टेस्ट शुरू करें →</button></article>'
  ).join("") || '<div class="live-empty">अभी कोई नया सुरक्षित CBT टेस्ट प्रकाशित नहीं है। नीचे दिए गए अभ्यास सेट से तैयारी जारी रखें।</div>';
}

const demoPortalData = {
 alerts:[
 {category:"recruitment",title:"SSC — आधिकारिक भर्ती पोर्टल",organization:"Staff Selection Commission",status:"आधिकारिक वेबसाइट",body:"नई भर्ती, आवेदन और नोटिफिकेशन की पुष्टि SSC के आधिकारिक पोर्टल पर करें।",link:"https://ssc.gov.in/"},
 {category:"admit_card",title:"SSC — Admit Card और Exam Status",organization:"SSC",status:"आधिकारिक अपडेट",body:"एडमिट कार्ड और परीक्षा स्थिति के लिए क्षेत्रीय SSC वेबसाइट/पोर्टल देखें।",link:"https://ssc.gov.in/"},
 {category:"result",title:"RRB — Result और Answer Key",organization:"Railway Recruitment Boards",status:"आधिकारिक अपडेट",body:"परिणाम, उत्तर कुंजी और उम्मीदवार लॉगिन के लिए आधिकारिक RRB पोर्टल देखें।",link:"https://www.rrbcdg.gov.in/"}
 ],
 affairs:[{title:"भारतीय संविधान: महत्वपूर्ण परीक्षा तथ्य",category:"Static GK · Demo",article_date:new Date().toISOString().slice(0,10),content:"भारतीय संविधान सभा ने संविधान को 26 नवंबर 1949 को अंगीकृत किया। संविधान 26 जनवरी 1950 को लागू हुआ। निर्माण में 2 वर्ष, 11 माह और 18 दिन लगे।",source_url:"https://legislative.gov.in/constitution-of-india/",quiz:[{question:"भारतीय संविधान कब अंगीकृत किया गया?",options:["15 अगस्त 1947","26 नवंबर 1949","26 जनवरी 1950","2 अक्टूबर 1950"],answer:1,explanation:"संविधान सभा ने 26 नवंबर 1949 को संविधान अंगीकृत किया।"},{question:"संविधान कब लागू हुआ?",options:["26 जनवरी 1950","26 नवंबर 1949","15 अगस्त 1947","1 जनवरी 1950"],answer:0,explanation:"संविधान 26 जनवरी 1950 को लागू हुआ।"}]}],
 pdfs:[{title:"भारतीय संविधान — महत्वपूर्ण अनुच्छेद एवं अनुसूचियाँ",subject:"General Studies · Hindi Notes",public_url:"notes/ssc-railway-polity-articles-schedules.html"},{title:"भारतीय संविधान — मूल बातें",subject:"General Studies · Hindi Notes",public_url:"notes/ssc-railway-indian-polity-basics.html"}],
 tests:[]
};
function useDemoPortalData(){
 portalAlerts=[];portalAffairs=demoPortalData.affairs;portalPdfs=demoPortalData.pdfs;portalTests=demoPortalData.tests;
 renderPortalAlerts();renderPortalAffairs();renderPortalPdfs();renderPortalTests();
 if($("#alertsUpdated"))$("#alertsUpdated").textContent="डेमो/सैंपल सामग्री — आधिकारिक लिंक से पुष्टि करें";
}
async function loadPortalContent() {
 try {
  const queryBatch=Promise.all([
   sb.from("exam_notifications").select("*").order("created_at",{ascending:false}).limit(80),
   sb.from("current_affairs").select("*").eq("is_published",true).order("article_date",{ascending:false}).limit(60),
   sb.from("study_pdfs").select("*").order("created_at",{ascending:false}).limit(60),
   sb.from("tests").select("id,title,description,duration_minutes,total_marks").eq("is_published",true).order("created_at",{ascending:false}).limit(60)
  ]);
  const [alerts,affairs,pdfs,tests]=await Promise.race([queryBatch,new Promise((_,reject)=>setTimeout(()=>reject(new Error("Content request timed out")),9000))]);
  const failed=[alerts,affairs,pdfs,tests].some(x=>x.error);
  if(failed){console.warn("GYANSETU sample fallback used because a content query failed");useDemoPortalData();return;}
  portalAlerts=combineLocal("alerts",alerts.data||[]);
  portalAffairs=combineLocal("affairs",affairs.data?.length?affairs.data:demoPortalData.affairs).filter(x=>x.is_published!==false);
  portalPdfs=combineLocal("pdfs",pdfs.data?.length?pdfs.data:demoPortalData.pdfs);
  portalTests=combineLocal("tests",tests.data||[]).filter(x=>x.is_published!==false);
  renderPortalAlerts();renderPortalAffairs();renderPortalPdfs();renderPortalTests();
  if($("#alertsUpdated"))$("#alertsUpdated").textContent="अंतिम अपडेट: "+new Date().toLocaleString("hi-IN")+(alerts.data?.length?"":" · कोई नया अलर्ट नहीं");
 } catch(error) {
  console.error("GYANSETU live content load failed; using local backup:",error);
  const local=readLocalContent();
  portalAlerts=local.alerts;portalAffairs=local.affairs.filter(x=>x.is_published!==false);
  portalPdfs=local.pdfs;portalTests=local.tests.filter(x=>x.is_published!==false);
  if(!portalAffairs.length)portalAffairs=demoPortalData.affairs;
  if(!portalPdfs.length)portalPdfs=demoPortalData.pdfs;
  renderPortalAlerts();renderPortalAffairs();renderPortalPdfs();renderPortalTests();
  if($("#alertsUpdated"))$("#alertsUpdated").textContent="स्थानीय बैकअप दिखाया जा रहा है · सर्वर सिंक उपलब्ध नहीं";
 }
}
/* Quick Access Job Alert modal */
const jobLinksModal = $("#jobLinksModal");
const jobLinksOpener = $("[data-open-job-links]");
function openJobLinksModal() {
 if (!jobLinksModal) return;
 jobLinksModal.classList.add("show");
 jobLinksModal.setAttribute("aria-hidden","false");
 document.body.style.overflow="hidden";
 const closeButton=jobLinksModal.querySelector("[data-close-job-links]");
 if(closeButton) closeButton.focus();
}
function closeJobLinksModal() {
 if (!jobLinksModal) return;
 jobLinksModal.classList.remove("show");
 jobLinksModal.setAttribute("aria-hidden","true");
 document.body.style.overflow="";
 if(jobLinksOpener) jobLinksOpener.focus();
}
if(jobLinksOpener) jobLinksOpener.addEventListener("click",e=>{e.preventDefault();openJobLinksModal();});
if(jobLinksModal){
 const closeButton=jobLinksModal.querySelector("[data-close-job-links]");
 if(closeButton) closeButton.addEventListener("click",closeJobLinksModal);
 jobLinksModal.addEventListener("click",e=>{if(e.target===jobLinksModal)closeJobLinksModal();});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&jobLinksModal.classList.contains("show"))closeJobLinksModal();});
}
if ($("#refreshAlerts")) $("#refreshAlerts").addEventListener("click",loadPortalContent);
if ($("#siteSearch")) $("#siteSearch").addEventListener("input",e => {
  const q = e.target.value.trim().toLocaleLowerCase("hi");
  $$(".searchable-item").forEach(el => {
    const text = (el.textContent+" "+(el.dataset.globalSearch || "")).toLocaleLowerCase("hi");
    el.style.display = !q || text.includes(q) ? "" : "none";
  });
});

/* Admin panel: Supabase Auth identity + database role + RLS */
function adminStatus(message) { if ($("#adminLoginStatus")) $("#adminLoginStatus").textContent = message; }
function populateForm(formId,values) {
  const form = $("#"+formId);
  if (!form) return;
  Object.entries(values).forEach(([id,value]) => {
    const field = $("#"+id);
    if (!field || !form.contains(field)) return;
    if (field.type === "checkbox") field.checked = !!value;
    else field.value = value ?? "";
  });
}
function resetAdminForm(formId) {
  const form = $("#"+formId);
  if (!form) return;
  form.reset();
  const hidden = form.querySelector('input[type="hidden"]');
  if (hidden) hidden.value = "";
  if (formId === "alertForm" && $("#alertPublished")) $("#alertPublished").checked = true;
  if (formId === "affairForm") {
    if ($("#affairPublished")) $("#affairPublished").checked = true;
    if ($("#affairDate")) $("#affairDate").value = new Date().toISOString().slice(0,10);
  }
  if (formId === "testForm") {
    if ($("#testPublished")) $("#testPublished").checked = true;
    if ($("#testDuration")) $("#testDuration").value = 10;
  }
}
function adminRowsMarkup(rows,type) {
  return rows.map(row => {
    let meta = "";
    if (type === "alerts") meta = [row.organization,row.category,row.status].filter(Boolean).join(" · ");
    if (type === "affairs") meta = datePortal(row.article_date)+" · "+(row.category || "");
    if (type === "pdfs") meta = row.subject || "PDF";
    if (type === "tests") meta = [row.exam_type,row.subject,(row.questions || []).length+" प्रश्न"].filter(Boolean).join(" · ");
    return '<div class="admin-row"><div><b>'+escPortal(row.title)+'</b><small>'+escPortal(meta)+'</small></div>'+
      '<div class="admin-actions"><button data-edit="'+type+'" data-id="'+escPortal(row.id)+'">Edit</button><button data-delete="'+type+'" data-id="'+escPortal(row.id)+'">Delete</button></div></div>';
  }).join("") || '<div class="live-empty">अभी कोई रिकॉर्ड नहीं है। ऊपर फॉर्म से नया कंटेंट जोड़ें।</div>';
}
async function refreshAdminLists() {
  const [alerts,affairs,pdfs,tests] = await Promise.all([
    sb.from("exam_notifications").select("*").order("created_at",{ascending:false}),
    sb.from("current_affairs").select("*").order("article_date",{ascending:false}),
    sb.from("study_pdfs").select("*").order("created_at",{ascending:false}),
    sb.from("mock_tests").select("*").order("created_at",{ascending:false})
  ]);
  for (const result of [alerts,affairs,pdfs,tests]) if (result.error) throw result.error;
  adminRecords = {alerts:alerts.data || [],affairs:affairs.data || [],pdfs:pdfs.data || [],tests:tests.data || []};
  $("#adminAlertList").innerHTML = adminRowsMarkup(adminRecords.alerts,"alerts");
  $("#adminAffairList").innerHTML = adminRowsMarkup(adminRecords.affairs,"affairs");
  $("#adminPdfList").innerHTML = adminRowsMarkup(adminRecords.pdfs,"pdfs");
  $("#adminTestList").innerHTML = adminRowsMarkup(adminRecords.tests,"tests");
  $("#statAlerts").textContent = adminRecords.alerts.length;
  $("#statAffairs").textContent = adminRecords.affairs.length;
  $("#statPdfs").textContent = adminRecords.pdfs.length;
  $("#statTests").textContent = adminRecords.tests.length;
}
async function verifyAdminSession() {
  const {data:{session},error:sessionError} = await sb.auth.getSession();
  if (sessionError || !session) {
    if ($("#adminLogin")) $("#adminLogin").style.display = "block";
    if ($("#adminDashboard")) $("#adminDashboard").style.display = "none";
    if ($("#adminLogout")) $("#adminLogout").style.display = "none";
    return;
  }
  const {data:profile,error} = await sb.from("profiles").select("role,full_name").eq("id",session.user.id).single();
  if (error || !profile || profile.role !== "admin") {
    await sb.auth.signOut();
    if ($("#adminLogin")) $("#adminLogin").style.display = "block";
    if ($("#adminDashboard")) $("#adminDashboard").style.display = "none";
    adminStatus("इस अकाउंट को Admin अनुमति नहीं है।");
    return;
  }
  portalUser = session.user;
  $("#adminLogin").style.display = "none";
  $("#adminDashboard").style.display = "block";
  $("#adminLogout").style.display = "inline-flex";
  $("#adminWelcome").textContent = (profile.full_name || session.user.email)+" — आप कंटेंट मैनेज कर सकते हैं।";
  try { await refreshAdminLists(); }
  catch (error) { adminStatus("डेटा लोड त्रुटि: "+error.message); }
}
if ($("#adminLoginForm")) $("#adminLoginForm").addEventListener("submit",async e => {
  e.preventDefault();
  adminStatus("लॉगिन जाँचा जा रहा है…");
  const {error} = await sb.auth.signInWithPassword({
    email:$("#adminEmail").value.trim(),
    password:$("#adminPassword").value
  });
  if (error) { adminStatus("लॉगिन नहीं हुआ: "+error.message); return; }
  await verifyAdminSession();
});
if ($("#adminLogout")) $("#adminLogout").addEventListener("click",async () => {
  await sb.auth.signOut(); portalUser = null; await verifyAdminSession();
});
if ($("#adminTheme")) $("#adminTheme").addEventListener("click",() => {
  const dark = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  localStorage.setItem("gyansetu-theme",dark ? "dark" : "light");
});
if (localStorage.getItem("gyansetu-theme") === "dark") document.documentElement.dataset.theme = "dark";
$$("[data-admin-tab]").forEach(button => button.addEventListener("click",() => {
  $$("[data-admin-tab]").forEach(x => x.classList.toggle("active",x === button));
  $$(".admin-panel").forEach(panel => panel.classList.toggle("active",panel.id === "adminPanel-"+button.dataset.adminTab));
}));
$$("[data-reset]").forEach(button => button.addEventListener("click",() => resetAdminForm(button.dataset.reset)));

if ($("#alertForm")) $("#alertForm").addEventListener("submit",async e => {
  e.preventDefault();
  const link = $("#alertLink").value.trim();
  if (!officialPortalUrl(link)) { alert("केवल आधिकारिक SSC / RRB वेबसाइट का HTTPS लिंक जोड़ें।"); return; }
  const id = $("#alertId").value;
  const payload = {
    title:$("#alertTitle").value.trim(),category:$("#alertCategory").value,organization:$("#alertOrg").value,
    body:$("#alertBody").value.trim(),application_start_date:$("#alertStart").value || null,
    last_date:$("#alertLast").value || null,exam_date:$("#alertExam").value || null,
    link,status:$("#alertStatus").value,is_published:$("#alertPublished").checked
  };
  const query = id ? sb.from("exam_notifications").update(payload).eq("id",id) : sb.from("exam_notifications").insert(payload);
  const {error} = await query;
  if (error) { alert("सेव नहीं हुआ: "+error.message); return; }
  resetAdminForm("alertForm"); await refreshAdminLists(); await loadPortalContent();
});
if ($("#affairForm")) $("#affairForm").addEventListener("submit",async e => {
  e.preventDefault();
  let quiz = [];
  try { quiz = $("#affairQuiz").value.trim() ? JSON.parse($("#affairQuiz").value) : []; }
  catch { alert("Quiz JSON सही नहीं है।"); return; }
  if (!Array.isArray(quiz)) { alert("Quiz JSON एक Array होना चाहिए।"); return; }
  quiz = quiz.slice(0,5);
  const id = $("#affairId").value;
  const payload = {
    title:$("#affairTitle").value.trim(),content:$("#affairContent").value.trim(),
    category:$("#affairCategory").value,article_date:$("#affairDate").value,
    monthly_pdf_url:$("#affairPdf").value.trim() || null,source_url:$("#affairSource").value.trim() || null,quiz,is_published:$("#affairPublished").checked
  };
  const query = id ? sb.from("current_affairs").update(payload).eq("id",id) : sb.from("current_affairs").insert(payload);
  const {error} = await query;
  if (error) { alert("सेव नहीं हुआ: "+error.message); return; }
  resetAdminForm("affairForm"); await refreshAdminLists(); await loadPortalContent();
});
if ($("#pdfForm")) $("#pdfForm").addEventListener("submit",async e => {
  e.preventDefault();
  const id = $("#pdfId").value;
  const file = $("#pdfFile").files[0];
  let storagePath = "";
  let publicUrl = $("#pdfUrl").value.trim();
  if (file) {
    if (file.type !== "application/pdf" || file.size > 50*1024*1024) { alert("कृपया 50 MB से छोटी PDF फ़ाइल चुनें।"); return; }
    storagePath = "gyansetu/"+Date.now()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
    const upload = await sb.storage.from("study-pdfs").upload(storagePath,file,{contentType:"application/pdf",upsert:false});
    if (upload.error) { alert("PDF अपलोड नहीं हुई: "+upload.error.message); return; }
    publicUrl = sb.storage.from("study-pdfs").getPublicUrl(storagePath).data.publicUrl;
  }
  if (!publicUrl) { alert("PDF अपलोड करें या सार्वजनिक PDF URL डालें।"); return; }
  const old = adminRecords.pdfs.find(x => String(x.id) === id);
  const payload = {
    title:$("#pdfTitle").value.trim(),subject:$("#pdfSubject").value,
    storage_path:storagePath || (old ? old.storage_path : "external"),public_url:publicUrl
  };
  const query = id ? sb.from("study_pdfs").update(payload).eq("id",id) : sb.from("study_pdfs").insert(payload);
  const {error} = await query;
  if (error) { alert("PDF रिकॉर्ड सेव नहीं हुआ: "+error.message); return; }
  resetAdminForm("pdfForm"); await refreshAdminLists(); await loadPortalContent();
});
if ($("#testForm")) $("#testForm").addEventListener("submit",async e => {
  e.preventDefault();
  let questions = [];
  try { questions = JSON.parse($("#testQuestions").value); }
  catch { alert("Questions JSON सही नहीं है।"); return; }
  const valid = Array.isArray(questions) && questions.length > 0 && questions.every(q =>
    q && typeof q.question === "string" && Array.isArray(q.options) && q.options.length === 4 &&
    Number.isInteger(Number(q.answer)) && Number(q.answer) >= 0 && Number(q.answer) <= 3
  );
  if (!valid) { alert("हर प्रश्न में question, 4 options और answer 0 से 3 होना चाहिए।"); return; }
  const id = $("#testId").value;
  const payload = {
    title:$("#testTitle").value.trim(),subject:$("#testSubject").value,exam_type:$("#testExam").value,
    duration_minutes:Number($("#testDuration").value),questions,is_published:$("#testPublished").checked,
    updated_at:new Date().toISOString()
  };
  const query = id ? sb.from("mock_tests").update(payload).eq("id",id) : sb.from("mock_tests").insert(payload);
  const {error} = await query;
  if (error) { alert("टेस्ट सेव नहीं हुआ: "+error.message); return; }
  resetAdminForm("testForm"); await refreshAdminLists(); await loadPortalContent();
});

document.addEventListener("click",async e => {
  const edit = e.target.closest("[data-edit]");
  if (edit) {
    const type = edit.dataset.edit;
    const row = adminRecords[type].find(x => String(x.id) === edit.dataset.id);
    if (!row) return;
    if (type === "alerts") populateForm("alertForm",{
      alertId:row.id,alertTitle:row.title,alertCategory:row.category,alertOrg:row.organization,
      alertStatus:row.status,alertBody:row.body,alertStart:row.application_start_date,
      alertLast:row.last_date,alertExam:row.exam_date,alertLink:row.link,alertPublished:row.is_published
    });
    if (type === "affairs") populateForm("affairForm",{
      affairId:row.id,affairTitle:row.title,affairCategory:row.category,affairContent:row.content,
      affairDate:row.article_date,affairPdf:row.monthly_pdf_url,affairSource:row.source_url,affairQuiz:JSON.stringify(row.quiz || [],null,2),
      affairPublished:row.is_published
    });
    if (type === "pdfs") populateForm("pdfForm",{pdfId:row.id,pdfTitle:row.title,pdfSubject:row.subject,pdfUrl:row.public_url});
    if (type === "tests") populateForm("testForm",{
      testId:row.id,testTitle:row.title,testSubject:row.subject,testExam:row.exam_type,
      testDuration:row.duration_minutes,testQuestions:JSON.stringify(row.questions || [],null,2),
      testPublished:row.is_published
    });
    window.scrollTo({top:0,behavior:"smooth"});
  }
  const del = e.target.closest("[data-delete]");
  if (del) {
    const type = del.dataset.delete;
    const row = adminRecords[type].find(x => String(x.id) === del.dataset.id);
    if (!row || !confirm('"'+row.title+'" हटाना चाहते हैं?')) return;
    const table = {alerts:"exam_notifications",affairs:"current_affairs",pdfs:"study_pdfs",tests:"mock_tests"}[type];
    const {error} = await sb.from(table).delete().eq("id",row.id);
    if (error) { alert("डिलीट नहीं हुआ: "+error.message); return; }
    await refreshAdminLists(); await loadPortalContent();
  }
  const run = e.target.closest("[data-run-dynamic]");
  if (run) {
    const test = portalTests.find(x => String(x.id) === run.dataset.runDynamic);
    if (test) startPortalTest(test);
  }
});

/* Subject-wise CBT runner */
let portalTestRun = null, portalTestTimer = null;
function startPortalTest(test) {
  const questions = test.questions || [];
  if (!questions.length) return;
  portalTestRun = {test,answers:Array(questions.length).fill(-1),index:0,seconds:Number(test.duration_minutes || 10)*60,done:false};
  $("#dynamicTestTitle").textContent = test.title;
  renderPortalQuestion();
  $("#dynamicTestModal").classList.add("show");
  document.body.style.overflow = "hidden";
  clearInterval(portalTestTimer);
  portalTestTimer = setInterval(() => {
    if (!portalTestRun || portalTestRun.done) return;
    portalTestRun.seconds--;
    const timer = $("#dynamicTimer");
    if (timer) timer.textContent = Math.floor(portalTestRun.seconds/60)+":"+String(portalTestRun.seconds%60).padStart(2,"0");
    if (portalTestRun.seconds <= 0) finishPortalTest();
  },1000);
}
function renderPortalQuestion() {
  const run = portalTestRun;
  if (!run) return;
  const i = run.index, q = run.test.questions[i];
  $("#dynamicTestBody").innerHTML =
    '<div class="live-toolbar"><small>प्रश्न '+(i+1)+' / '+run.test.questions.length+'</small>'+
    '<b class="timer" id="dynamicTimer">'+Math.floor(run.seconds/60)+':'+String(run.seconds%60).padStart(2,"0")+'</b></div>'+
    '<div class="question">'+escPortal(q.question)+'</div><div class="options">'+
    q.options.map((option,j) => '<label class="option"><input type="radio" name="portalAnswer" value="'+j+'" '+(run.answers[i] === j ? "checked" : "")+'> '+escPortal(option)+'</label>').join("")+
    '</div><div class="q-actions"><button class="btn outline" id="portalPrev" '+(i===0?"disabled":"")+'>पिछला</button>'+
    '<button class="btn outline" id="portalNext" '+(i===run.test.questions.length-1?"disabled":"")+'>अगला</button>'+
    '<button class="btn primary" id="portalSubmit">टेस्ट सबमिट करें</button></div>';
}
if ($("#dynamicTestBody")) {
  $("#dynamicTestBody").addEventListener("change",e => {
    if (e.target.name === "portalAnswer" && portalTestRun) portalTestRun.answers[portalTestRun.index] = Number(e.target.value);
  });
  $("#dynamicTestBody").addEventListener("click",e => {
    if (!portalTestRun) return;
    if (e.target.id === "portalPrev") { portalTestRun.index = Math.max(0,portalTestRun.index-1); renderPortalQuestion(); }
    if (e.target.id === "portalNext") { portalTestRun.index = Math.min(portalTestRun.test.questions.length-1,portalTestRun.index+1); renderPortalQuestion(); }
    if (e.target.id === "portalSubmit") finishPortalTest();
  });
}
async function finishPortalTest() {
  const run = portalTestRun;
  if (!run || run.done) return;
  run.done = true; clearInterval(portalTestTimer);
  let correct = 0, wrong = 0, attempted = 0;
  const questions = run.test.questions;
  questions.forEach((q,i) => {
    const answer = run.answers[i];
    if (answer !== -1) { attempted++; if (answer === Number(q.answer)) correct++; else wrong++; }
  });
  const score = correct*2 - wrong*0.5;
  const accuracy = attempted ? Math.round(correct/attempted*100) : 0;
  const details = questions.map((q,i) =>
    '<div class="quiz-question"><b>'+(i+1)+'. '+escPortal(q.question)+'</b>'+
    '<p>आपका उत्तर: '+(run.answers[i] === -1 ? "नहीं दिया" : escPortal(q.options[run.answers[i]]))+
    '<br>सही उत्तर: <b>'+escPortal(q.options[Number(q.answer)])+'</b></p>'+
    '<div class="quiz-feedback">'+escPortal(q.explanation || "व्याख्या उपलब्ध नहीं")+'</div></div>'
  ).join("");
  $("#dynamicTestBody").innerHTML =
    '<div class="dynamic-result"><h2>आपका Scorecard</h2><div class="admin-stats">'+
    '<div class="admin-stat"><b>'+score+'</b><small>Score</small></div>'+
    '<div class="admin-stat"><b>'+correct+'</b><small>सही</small></div>'+
    '<div class="admin-stat"><b>'+wrong+'</b><small>गलत</small></div>'+
    '<div class="admin-stat"><b>'+accuracy+'%</b><small>Accuracy</small></div></div>'+
    '<p>Attempted: '+attempted+' / '+questions.length+'</p></div><h3>Step-by-step Hindi Solutions</h3>'+
    details+'<button class="btn primary" id="closePortalResult">बंद करें</button>';
  const bestKey = "gyansetu-test-best-"+run.test.id;
  localStorage.setItem(bestKey,String(Math.max(Number(localStorage.getItem(bestKey) || 0),score)));
  if (portalUser) {
    const {error} = await sb.from("quiz_results").insert({
      student_id:portalUser.id,score,total_questions:questions.length,
      answers:{test_id:run.test.id,selected:run.answers,correct,wrong,accuracy}
    });
    if (error) console.warn("Test result sync failed:",error.message);
  }
  $("#closePortalResult").addEventListener("click",() => {
    $("#dynamicTestModal").classList.remove("show");
    if (!$(".modal.show")) document.body.style.overflow = "";
    portalTestRun = null;
  });
}

if (isAdminRoute) { document.body.classList.add("admin-route"); verifyAdminSession(); }
loadPortalContent();

const gyansetuLiveChannel = sb.channel("gyansetu-live-content")
  .on("postgres_changes",{event:"*",schema:"public",table:"exam_notifications"},loadPortalContent)
  .on("postgres_changes",{event:"*",schema:"public",table:"current_affairs"},loadPortalContent)
  .on("postgres_changes",{event:"*",schema:"public",table:"study_pdfs"},loadPortalContent)
  .on("postgres_changes",{event:"*",schema:"public",table:"mock_tests"},loadPortalContent)
  .subscribe();
