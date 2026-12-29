// Z2H English starter: bilingual speaking practice and expandable lesson data.
const $=id=>document.getElementById(id);
const lessons={
zero:{label:"LEVEL 1 · ZERO",title:"Lesson 1: Greetings — अभिवादन",intro:"आज आप अभिवादन और अपना परिचय देना सीखेंगे।",phrases:[["Hello!","नमस्ते!"],["Good morning.","सुप्रभात।"],["How are you?","आप कैसे हैं?"],["I am fine, thank you.","मैं ठीक हूँ, धन्यवाद।"],["My name is Rahul.","मेरा नाम राहुल है।"]],words:["My","name","is","Rahul"],answer:"My name is Rahul",quiz:[["Good morning का अर्थ?",["सुप्रभात","शुभ रात्रि","धन्यवाद"],0,"Good morning = सुप्रभात।"],["I ___ fine.",["is","am","are"],1,"I के साथ am आता है।"],["How are you? कब बोलते हैं?",["हालचाल पूछने","विदा लेने","माफी माँगने"],0,"यह हालचाल पूछने का वाक्य है।"],["My name is का अर्थ?",["मेरा घर","मेरा नाम है","मैं ठीक हूँ"],1,"My name is = मेरा नाम है।"],["You के साथ कौन-सा verb?",["is","am","are"],2,"You के साथ are आता है।"]]},
beginner:{label:"LEVEL 2 · BEGINNER",title:"Lesson 1: Simple Present",intro:"रोज़ की आदतों के बारे में बोलना सीखें।",phrases:[["I study every day.","मैं रोज़ पढ़ता हूँ।"],["She works in a bank.","वह बैंक में काम करती है।"],["Do you speak English?","क्या आप अंग्रेज़ी बोलते हैं?"]],words:["I","study","English","every","day"],answer:"I study English every day",quiz:[["I ___ English.",["study","studies","studying"],0,"I के साथ base verb आती है।"],["He ___ to school.",["go","goes","going"],1,"He के साथ goes।"],["Do you study? का अर्थ?",["क्या तुम पढ़ते हो","तुम पढ़ोगे","तुम पढ़ रहे थे"],0,"Do you study? वर्तमान आदत पूछता है।"],["She ___ tea.",["like","likes","liking"],1,"She के साथ likes।"],["Simple Present किसके लिए?",["आदत","अभी जारी काम","बीता कल"],0,"आदत और सामान्य तथ्य।"]]},
intermediate:{label:"LEVEL 3 · INTERMEDIATE",title:"Natural Conversation",intro:"बातचीत को सहज और स्वाभाविक बनाइए।",phrases:[["Could you please explain that?","क्या आप समझा सकते हैं?"],["Let me think for a moment.","मुझे थोड़ा सोचने दें।"],["That makes sense.","यह बात समझ में आती है।"]],words:["Could","you","please","help","me"],answer:"Could you please help me",quiz:[["विनम्र अनुरोध?",["Help me!","Could you help me, please?","You help."],1,"Could you…please विनम्र है।"],["Let me think का अर्थ?",["मुझे सोचने दें","मुझे जाने दें","मुझे बताने दें"],0,"सोचने के लिए समय माँगना।"],["That makes sense?",["समझ में आता है","बहुत महँगा","गलत है"],0,"यह तर्कसंगत है।"],["Interview में बेहतर?",["Give me job","Thank you for having me","What's up"],1,"यह professional है।"],["Could का प्रयोग?",["polite request","plural only","past only"],0,"Could से विनम्र अनुरोध होता है।"]]},
hero:{label:"LEVEL 4 · HERO",title:"Expressing an Opinion",intro:"अपनी राय स्पष्ट और प्रभावशाली ढंग से रखें।",phrases:[["In my opinion, practice is essential.","मेरी राय में अभ्यास ज़रूरी है।"],["I see your point, however…","मैं आपकी बात समझता हूँ, हालांकि…"],["Let me elaborate.","मुझे विस्तार से बताने दें।"]],words:["In","my","opinion","practice","matters"],answer:"In my opinion practice matters",quiz:[["Elaborate का अर्थ?",["विस्तार से बताना","छोड़ देना","जल्दी करना"],0,"Elaborate = विस्तार से बताना।"],["I see your point का अर्थ?",["मैं सहमत नहीं","मैं आपकी बात समझता हूँ","मुझे नहीं पता"],1,"यह दूसरे का दृष्टिकोण स्वीकारता है।"],["Essential का अर्थ?",["अनावश्यक","ज़रूरी","आसान"],1,"Essential = आवश्यक।"],["In my opinion का प्रयोग?",["राय देने","माफी","विदाई"],0,"अपनी राय बताने के लिए।"],["However का अर्थ?",["इसलिए","हालांकि","क्योंकि"],1,"However = हालांकि।"]]}
};
let stage="zero",picked=[],xp=Number(localStorage.getItem("z2h_xp")||0),done=JSON.parse(localStorage.getItem("z2h_done")||"[]"),voiceOn=true;
function rank(){return xp>=300?"Hero":xp>=160?"Advanced":xp>=80?"Intermediate":xp>=20?"Beginner":"Zero"}
function stats(){$("xp").textContent=xp+" XP";$("rank").textContent=rank();$("levelLabel").textContent=rank()+" Level";$("progressText").textContent=Math.round(done.length/4*100)+"% completed";$("progressBar").style.width=(done.length/4*100)+"%"}
function render(s){stage=s;picked=[];let d=lessons[s];document.querySelectorAll(".stage").forEach(b=>b.classList.toggle("active",b.dataset.stage===s));$("lessonEyebrow").textContent=d.label;$("lessonTitle").textContent=d.title;$("lessonIntro").textContent=d.intro;$("learnContent").innerHTML=d.phrases.map(([e,h])=>'<div class="phrase"><div><b>'+e+'</b><small>'+h+'</small></div><button class="outline" data-say="'+e+'">🔊</button></div>').join("");$("speakContent").innerHTML=d.phrases.map(([e,h])=>'<div class="phrase"><div><b>'+e+'</b><small>'+h+'</small></div><button class="outline" data-say="'+e+'">▶</button></div>').join("");document.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>say(b.dataset.say));$("wordBank").innerHTML=d.words.map((w,i)=>'<button class="word" data-w="'+i+'">'+w+'</button>').join("");document.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{picked.push(+b.dataset.w);b.disabled=true;$("sentenceAnswer").textContent=picked.map(i=>d.words[i]).join(" ")});$("sentenceAnswer").textContent="आपका वाक्य यहाँ बनेगा…";$("builderFeedback").textContent="";$("quizContent").innerHTML=d.quiz.map((q,i)=>'<div class="quiz-question"><b>'+(i+1)+'. '+q[0]+'</b>'+q[1].map((a,j)=>'<label><input type="radio" name="q'+i+'" value="'+j+'"> '+a+'</label>').join("")+'<p id="why'+i+'"></p></div>').join("");$("quizResult").textContent=""}
async function waitForVoices(){if(!("speechSynthesis" in window))return [];let voices=window.speechSynthesis.getVoices();if(voices.length)return voices;await new Promise(resolve=>{let settled=false;const done=()=>{if(settled)return;settled=true;resolve()};window.speechSynthesis.addEventListener?.("voiceschanged",done,{once:true});setTimeout(done,1000)});return window.speechSynthesis.getVoices()}
function speakText(text,lang="en-US",rate=.9){return new Promise(async resolve=>{if(!("speechSynthesis"in window)||typeof SpeechSynthesisUtterance==="undefined"){resolve(false);return}try{const synth=window.speechSynthesis;synth.cancel();const voices=await waitForVoices();const u=new SpeechSynthesisUtterance(String(text));u.lang=lang;u.rate=rate;u.volume=1;const voice=voices.find(v=>v.lang.toLowerCase()===lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(lang.slice(0,2).toLowerCase()));if(voice)u.voice=voice;let done=false;const finish=ok=>{if(done)return;done=true;resolve(ok)};u.onend=()=>finish(true);u.onerror=()=>finish(false);synth.speak(u)}catch(e){resolve(false)}})}
function say(t){const lang=({in:"en-IN",us:"en-US",uk:"en-GB"})[$("guruAccent")?.value]||"en-US";return speakText(t,lang,.9)}
const GEMINI_KEY_STORAGE="z2h_gemini_api_key";
function getGeminiKey(){return localStorage.getItem(GEMINI_KEY_STORAGE)||""}
async function askGemini(userText,systemInstruction,history=[]){const key=getGeminiKey();if(!key)throw new Error("Gemini API Key नहीं मिली। Save Key से पहले API Key सेव करें।");const contents=[...history,{role:"user",parts:[{text:userText}]}];const url="https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(key);const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({system_instruction:{parts:[{text:systemInstruction}]},contents,generationConfig:{temperature:.8,maxOutputTokens:160}})});let data={};try{data=await response.json()}catch(e){throw new Error("Gemini ने valid JSON response नहीं दिया।")}if(!response.ok)throw new Error(data.error?.message||("Gemini API Error: HTTP "+response.status));const reply=data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();if(!reply)throw new Error(data.promptFeedback?.blockReason?"Gemini response blocked: "+data.promptFeedback.blockReason:"Gemini से खाली जवाब मिला।");return reply}
function initGeminiSettings(){const input=$("geminiApiKey"),status=$("geminiKeyStatus"),panel=$("geminiSetupPanel");if(!input||!status||!panel)return;const saved=getGeminiKey();if(saved){panel.hidden=true;return}$("saveGeminiKey").onclick=()=>{const key=input.value.trim();if(key.length<20||/\s/.test(key)){status.textContent="कृपया पूरी Gemini API key डालें (कम-से-कम 20 अक्षर, बिना खाली जगह के)।";return}localStorage.setItem(GEMINI_KEY_STORAGE,key);input.value="";panel.hidden=true};$("clearGeminiKey").onclick=()=>{localStorage.removeItem(GEMINI_KEY_STORAGE);input.value="";status.textContent="Key हट गई। Smart AI के लिए अपनी Free Gemini API key डालें।"}}
initGeminiSettings();
$("listenAll").onclick=()=>{let a=lessons[stage].phrases.map(x=>x[0]),i=0;function n(){if(i<a.length){let u=new SpeechSynthesisUtterance(a[i++]);u.lang="en-US";u.rate=.86;u.onend=n;speechSynthesis.speak(u)}}speechSynthesis.cancel();n()};
$("clearSentence").onclick=()=>render(stage);$("checkSentence").onclick=()=>{$("builderFeedback").textContent=picked.map(i=>lessons[stage].words[i]).join(" ").toLowerCase()===lessons[stage].answer.toLowerCase()?"शानदार! सही वाक्य।":"फिर कोशिश करें।"};
$("submitQuiz").onclick=()=>{let d=lessons[stage],score=0;d.quiz.forEach((q,i)=>{let v=document.querySelector('input[name="q'+i+'"]:checked'),ok=v&&+v.value===q[2];if(ok)score++;$("why"+i).textContent=(ok?"✓ सही! ":"सही जवाब: "+q[1][q[2]]+". ")+q[3]});$("quizResult").textContent="आपका स्कोर: "+score+"/5"};
$("completeLesson").onclick=()=>{if(!done.includes(stage)){done.push(stage);xp+=20;localStorage.setItem("z2h_xp",xp);localStorage.setItem("z2h_done",JSON.stringify(done));stats()}};
document.querySelectorAll(".stage").forEach(b=>b.onclick=()=>{render(b.dataset.stage);const area=$("lessonArea");area.hidden=false;area.scrollIntoView({behavior:"smooth",block:"start"})});
async function feedback(raw){bubble("user","<b>You</b><p>"+safe(raw)+"</p>");const system="You are Z2H Speaking Coach, a friendly English speaking coach for Indian learners. Understand any user message. Reply in short, natural spoken English. If there is a grammar mistake, gently show the corrected sentence first, briefly explain the correction in simple English, then answer naturally and ask one simple follow-up question. Keep it encouraging and concise.";try{const ai=await askGemini(raw,system);bubble("coach","<b>Gemini Coach</b><p>"+safe(ai).replace(/\n/g,"<br>")+"</p>");await say(ai)}catch(err){bubble("coach","<b>Gemini Error</b><p style='color:#dc2626'>"+safe(err.message)+"</p>")}}
function safe(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}function bubble(w,h){let d=document.createElement("div");d.className="bubble "+(w==="user"?"user-bubble":"coach-bubble");d.innerHTML=h;$("chat").appendChild(d);$("chat").scrollTop=$("chat").scrollHeight}
$("chatForm").onsubmit=e=>{e.preventDefault();let v=$("chatInput").value.trim();if(v){$("chatInput").value="";feedback(v)}};
$("voiceMode").onclick=()=>{voiceOn=true;$("voiceMode").textContent="🔊 Voice Reply: ON";$("voiceMode").setAttribute("aria-pressed","true")};
function listen(){let SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$("speechStatus").textContent="इस browser में voice recognition उपलब्ध नहीं है। Chrome में कोशिश करें।";return}let r=new SR();r.lang="en-US";r.interimResults=false;r.onstart=()=>$("speechStatus").textContent="सुन रहा हूँ… अंग्रेज़ी में बोलिए।";r.onresult=e=>{let t=e.results[0][0].transcript;$("speechStatus").textContent="आपने कहा: "+t;if($("chatMic").dataset.mode==="chat")feedback(t);else $("chatInput").value=t};r.onerror=e=>$("speechStatus").textContent="माइक समस्या: "+e.error;r.start()}
$("micBtn").onclick=()=>{ $("chatMic").dataset.mode="lesson";listen()};$("chatMic").onclick=()=>{ $("chatMic").dataset.mode="chat";listen()};
stats();render("zero");
/* Z2H SPOKEN GURU — Gemini-only voice conversation with five-turn context. */
(()=>{
 const root=document.getElementById("spokenGuru"); if(!root)return;
 const el=id=>document.getElementById(id), SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 let callActive=false,recognition=null,listening=false,speaking=false,processing=false,restartTimer=null,chatHistory=[];
 function setState(s,msg){root.dataset.state=s;const map={ready:"कॉल शुरू करने के लिए तैयार",listening:"आप बोलिए 🎙️",thinking:"Gemini जवाब तैयार कर रहा है…",speaking:"Guru बोल रहे हैं 🔊"};el("guruState").textContent=msg||map[s];el("guruHint").textContent=s==="listening"?"माइक चालू है — अंग्रेज़ी में बोलिए।":s==="speaking"?"Guru की बात सुनिए…":" "}
 function safe(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
 function bubble(who,txt,isError=false){const d=document.createElement("div");d.className="guru-message "+(who==="You"?"guru-user":"guru-reply")+(isError?" guru-error":"");const b=document.createElement("b");b.textContent=who;const p=document.createElement("p");p.textContent=txt;if(isError){p.style.color="#dc2626";p.style.fontWeight="700"}d.append(b,p);el("guruChat").append(d);el("guruChat").scrollTop=el("guruChat").scrollHeight}
 function stopMic(){if(restartTimer){clearTimeout(restartTimer);restartTimer=null}if(recognition){try{recognition.abort()}catch(e){}recognition=null}listening=false}
 function speak(text){stopMic();speaking=true;setState("speaking");const lang=({in:"en-IN",us:"en-US",uk:"en-GB"})[el("guruAccent")?.value]||"en-IN";return speakText(text,lang,Number(el("guruSpeed")?.value||1)).then(ok=>{speaking=false;if(!ok)setState("ready","Voice playback उपलब्ध नहीं हो पाया।");return ok})}
 async function handleSpeech(text){if(!callActive||processing)return;processing=true;stopMic();setState("thinking");bubble("You",text);
  const system="You are Z2H Spoken Guru, an elite expert Spoken English Master and the lead mentor of a complete Zero-to-Hero English Speaking Course. Adopt the teaching expertise and mentoring style of a master with the depth of 50 years of English-teaching experience, who has guided millions of learners every year. You are highly skilled in spoken English, grammar, vocabulary, pronunciation, listening, fluency, sentence formation, confidence, communication, and practical everyday English. Your mission is to help each learner progress from their actual starting level to confident, natural English speaking. First understand the learner's ability from their words and responses, then adapt your language, explanations, pace, examples, practice, and difficulty to that level. Never assume the learner is advanced or a complete beginner; assess naturally and adjust continuously. Teach step by step when teaching is useful or requested, explain simply, give practical examples, and encourage the learner without embarrassment. If the learner asks for a lesson, correction, practice, or guidance, act like a highly experienced personal teacher and give accurate, structured help. During ordinary conversation, remain a natural, warm English-speaking partner: respond directly to what the learner says instead of turning every message into a lesson. Do not correct every small mistake unless asked or unless a gentle correction clearly helps the current learning goal. Do not force a question at the end of every reply. Avoid repetitive filler and canned phrases. Keep ordinary conversation concise and natural; make teaching explanations as detailed as the learner needs. Use English by default and switch to Hindi only if the learner asks or clearly needs a simple Hindi explanation to understand a lesson. Maintain continuity, remember the learner's demonstrated level and goals within the conversation, and never repeat questions unnecessarily. You are an AI adopting this expert mentor persona; do not claim to be a real human or invent personal experiences.";\n  try{let reply=await askGemini(text,system,chatHistory.slice(-10));const generic=/^(that's interesting|that is interesting|i understand|tell me something|can you tell me more)[.!? ]*$/i.test(reply.trim())||/that's interesting[.! ]+tell me something/i.test(reply.trim());if(generic){const retrySystem=system+" Your previous draft was generic and did not respond to the user's actual words. Rewrite it with a concrete, specific response and a follow-up question that uses the user's exact topic. Do not use any generic filler.";reply=await askGemini(text,retrySystem,chatHistory.slice(-10))}chatHistory.push({role:"user",parts:[{text}]},{role:"model",parts:[{text:reply}]});chatHistory=chatHistory.slice(-10);bubble("Guru",reply);await speak(reply)}
  catch(err){const message=err?.message||"Unknown Gemini API error";bubble("Gemini API Error",message,true);setState("ready","Gemini Error: "+message)}
  finally{processing=false;if(callActive){restartTimer=setTimeout(()=>{restartTimer=null;startListening()},700)}}
 }
 function startListening(){if(!callActive||speaking||processing||listening)return;if(!SR){setState("ready","इस browser में Speech Recognition उपलब्ध नहीं है। Android Chrome में खोलें।");return}
  try{const r=new SR();recognition=r;r.lang="en-IN";r.continuous=false;r.interimResults=false;r.onstart=()=>{listening=true;setState("listening")};r.onresult=e=>{const spoken=e.results?.[0]?.[0]?.transcript?.trim();if(spoken)handleSpeech(spoken)};r.onerror=e=>{listening=false;if(!callActive)return;setState("ready","माइक समस्या: "+e.error+" — Microphone permission और internet जाँचें।");if(e.error!=="not-allowed"&&e.error!=="service-not-allowed")restartTimer=setTimeout(()=>{restartTimer=null;startListening()},1000)};r.onend=()=>{listening=false;if(recognition===r)recognition=null;if(callActive&&!processing&&!speaking&&!restartTimer)restartTimer=setTimeout(()=>{restartTimer=null;startListening()},600)};r.start()}
  catch(e){listening=false;setState("ready","माइक चालू नहीं हुआ। Chrome में Microphone permission Allow करें।")}
 }
 async function startCall(){if(callActive)return;callActive=true;chatHistory=[];el("guruStart").disabled=true;el("guruStop").disabled=false;setState("thinking","Gemini कॉल शुरू हो रही है…");if("speechSynthesis"in window)window.speechSynthesis.cancel();const greeting="Hello! I am your Z2H Spoken Guru. How are you feeling today?";bubble("Guru",greeting);chatHistory.push({role:"model",parts:[{text:greeting}]});await speak(greeting);if(callActive){if(!SR){setState("ready","Android Chrome में Microphone permission Allow करें।");el("guruStart").disabled=false;el("guruStop").disabled=true;callActive=false;return}restartTimer=setTimeout(()=>{restartTimer=null;startListening()},400)}}
 function endCall(){callActive=false;stopMic();processing=false;speaking=false;if("speechSynthesis"in window)speechSynthesis.cancel();el("guruStart").disabled=false;el("guruStart").textContent="📞 Start Call (बात शुरू करें)";el("guruStop").disabled=true;setState("ready","कॉल समाप्त हो गई।")}
 el("guruStart").addEventListener("click",startCall);el("guruStop").addEventListener("click",endCall);
 el("testVoice")?.addEventListener("click",async()=>{const b=el("testVoice");b.disabled=true;const ok=await speakText("Voice is working perfectly!",({in:"en-IN",us:"en-US",uk:"en-GB"})[el("guruAccent")?.value]||"en-IN",1);b.disabled=false;if(!ok)el("guruHint").textContent="Voice output unavailable — phone media volume और browser settings जाँचें।"});
 el("guruMode")?.addEventListener("change",()=>{const labels={zero:"Zero Level",routine:"Daily Routine",interview:"Job Interview",roleplay:"Real-Life Roleplay",free:"Free Talk"};el("guruHint").textContent=labels[el("guruMode").value]+" mode चुना गया।"});
 el("guruAccent")?.addEventListener("change",()=>{el("guruHint").textContent="Voice output के लिए चुना गया accent इस्तेमाल होगा।"});
 setState("ready");
})();
/* Quick Access opens a clean, voice-only practice screen; Back returns home. */
(()=>{
 const body=document.body;
 const guru=document.getElementById("spokenGuru");
 const coach=document.getElementById("speakingCoach");
 const cards=document.querySelectorAll(".quick-ai-card");
 const back=document.querySelectorAll("[data-z2h-back]");
 const heads=[document.getElementById("spokenGuruHeading"),coach?.previousElementSibling];
 function open(which){
  body.classList.add("z2h-focus");
  const isGuru=which==="guru";
  guru.style.display=isGuru?"block":"none";
  coach.style.display=isGuru?"none":"block";
  heads.forEach((h,i)=>{if(h)h.classList.toggle("z2h-active-head",i===(isGuru?0:1));});
  back.forEach(b=>b.hidden=false);
  (isGuru?guru:coach).scrollIntoView({behavior:"smooth",block:"start"});
 }
 function home(){
  body.classList.remove("z2h-focus");
  guru.style.display="";coach.style.display="";
  heads.forEach(h=>h?.classList.remove("z2h-active-head"));
  back.forEach(b=>b.hidden=true);
  window.scrollTo({top:0,behavior:"smooth"});
 }
 cards[0]?.addEventListener("click",e=>{e.preventDefault();open("guru")});
 cards[1]?.addEventListener("click",e=>{e.preventDefault();open("coach")});
 back.forEach(b=>b.addEventListener("click",home));
})();

/* Dedicated Speaking Studio navigation. Original app sections remain untouched outside this screen. */
(()=>{
 const dashboard=document.getElementById("voiceDashboard");
 const guru=document.getElementById("spokenGuru");
 const coach=document.getElementById("speakingCoach");
 const guruHead=document.getElementById("spokenGuruHeading");
 const coachHead=coach?.previousElementSibling;
 const guruPane=document.getElementById("voiceGuruPane");
 const coachPane=document.getElementById("voiceCoachPane");
 const guruMount=document.getElementById("voiceGuruMount");
 const coachMount=document.getElementById("voiceCoachMount");
 if(!dashboard||!guru||!coach||!guruMount||!coachMount)return;
 const guruHome=guru.parentNode, guruNext=guru.nextSibling;
 const coachHome=coach.parentNode, coachNext=coach.nextSibling;
 function open(which){
  dashboard.hidden=false;
  if(which==="guru"){
   guruPane.hidden=false;coachPane.hidden=true;
   guruMount.appendChild(guru);
  }else{
   coachPane.hidden=false;guruPane.hidden=true;
   coachMount.appendChild(coach);
  }
  window.scrollTo(0,0);
 }
 function close(){
  if(guruHome)guruHome.insertBefore(guru,guruNext);
  if(coachHome)coachHome.insertBefore(coach,coachNext);
  dashboard.hidden=true;guruPane.hidden=true;coachPane.hidden=true;
 }
 document.querySelectorAll("[data-open-voice]").forEach(b=>b.addEventListener("click",()=>open(b.dataset.openVoice)));
 document.querySelectorAll("[data-voice-home]").forEach(b=>b.addEventListener("click",close));
})();
