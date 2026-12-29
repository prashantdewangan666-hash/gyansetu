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
function say(t){if(!("speechSynthesis"in window))return; speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.rate=.86;speechSynthesis.speak(u)}
$("listenAll").onclick=()=>{let a=lessons[stage].phrases.map(x=>x[0]),i=0;function n(){if(i<a.length){let u=new SpeechSynthesisUtterance(a[i++]);u.lang="en-US";u.rate=.86;u.onend=n;speechSynthesis.speak(u)}}speechSynthesis.cancel();n()};
$("clearSentence").onclick=()=>render(stage);$("checkSentence").onclick=()=>{$("builderFeedback").textContent=picked.map(i=>lessons[stage].words[i]).join(" ").toLowerCase()===lessons[stage].answer.toLowerCase()?"शानदार! सही वाक्य।":"फिर कोशिश करें।"};
$("submitQuiz").onclick=()=>{let d=lessons[stage],score=0;d.quiz.forEach((q,i)=>{let v=document.querySelector('input[name="q'+i+'"]:checked'),ok=v&&+v.value===q[2];if(ok)score++;$("why"+i).textContent=(ok?"✓ सही! ":"सही जवाब: "+q[1][q[2]]+". ")+q[3]});$("quizResult").textContent="आपका स्कोर: "+score+"/5"};
$("completeLesson").onclick=()=>{if(!done.includes(stage)){done.push(stage);xp+=20;localStorage.setItem("z2h_xp",xp);localStorage.setItem("z2h_done",JSON.stringify(done));stats()}};
document.querySelectorAll(".stage").forEach(b=>b.onclick=()=>{render(b.dataset.stage);const area=$("lessonArea");area.hidden=false;area.scrollIntoView({behavior:"smooth",block:"start"})});
function feedback(raw){let corrected=raw.trim(),explain="अच्छा प्रयास! आपकी बात समझ में आ रही है।";let fixes=[[/\bi am agree\b/i,"I agree.","Agree verb है, इसलिए am agree नहीं कहते।"],[/\bi has\b/i,"I have","I के साथ have आता है।"],[/\byou is\b/i,"You are","You के साथ are आता है।"],[/\bhe go to\b/i,"He goes to…","He के साथ verb में s/es आता है।"],[/\bi fine\b/i,"I am fine.","I के बाद am लगाएँ।"]];for(let [p,r,e] of fixes)if(p.test(corrected)){corrected=corrected.replace(p,r);explain=e;break}let reply=/name|called/i.test(raw)?"Nice to meet you! Tell me about yourself.":/fine|good|well/i.test(raw)?"Great! What did you do today?":"That is interesting. Can you tell me more?";let next=rank()==="Zero"||rank()==="Beginner"?'Say: “I live in …” (मैं … में रहता/रहती हूँ)।':"Explain your answer in two more sentences.";bubble("user","<b>You</b><p>"+safe(raw)+"</p>");bubble("coach","<b>Correction</b><p><b>"+safe(corrected)+"</b><br>"+safe(explain)+"</p><b>Reply</b><p>"+reply+"</p><b>Next Challenge</b><p>"+next+"</p>");say(reply+" "+next);}
function safe(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}function bubble(w,h){let d=document.createElement("div");d.className="bubble "+(w==="user"?"user-bubble":"coach-bubble");d.innerHTML=h;$("chat").appendChild(d);$("chat").scrollTop=$("chat").scrollHeight}
$("chatForm").onsubmit=e=>{e.preventDefault();let v=$("chatInput").value.trim();if(v){$("chatInput").value="";feedback(v)}};
$("voiceMode").onclick=()=>{voiceOn=true;$("voiceMode").textContent="🔊 Voice Reply: ON";$("voiceMode").setAttribute("aria-pressed","true")};
function listen(){let SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$("speechStatus").textContent="इस browser में voice recognition उपलब्ध नहीं है। Chrome में कोशिश करें।";return}let r=new SR();r.lang="en-US";r.interimResults=false;r.onstart=()=>$("speechStatus").textContent="सुन रहा हूँ… अंग्रेज़ी में बोलिए।";r.onresult=e=>{let t=e.results[0][0].transcript;$("speechStatus").textContent="आपने कहा: "+t;if($("chatMic").dataset.mode==="chat")feedback(t);else $("chatInput").value=t};r.onerror=e=>$("speechStatus").textContent="माइक समस्या: "+e.error;r.start()}
$("micBtn").onclick=()=>{ $("chatMic").dataset.mode="lesson";listen()};$("chatMic").onclick=()=>{ $("chatMic").dataset.mode="chat";listen()};
stats();render("zero");
/* Z2H SPOKEN GURU — automatic voice-to-voice phone-call loop.
   No text input in Spoken Guru. Recognition is stopped before Guru speaks. */
(()=>{
 const root=document.getElementById("spokenGuru"); if(!root)return;
 const el=id=>document.getElementById(id);
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 let callActive=false,recognition=null,listening=false,speaking=false,processing=false,restartTimer=null;
 const questions=[
  {test:/how are you|how're you|how r u/i,reply:"I am fine, thank you! How are you today?"},
  {test:/what is your name|what's your name|your name/i,reply:"My name is Spoken Guru. What is your name?"},
  {test:/where are you from|which city.*from|where.*live/i,reply:"I am an AI speaking partner, and I am here with you. Which city are you from?"},
  {test:/what are you doing|what do you do/i,reply:"I am talking with you and helping you practise English. What are you doing right now?"},
  {test:/tell me about yourself|about yourself/i,reply:"I am your friendly English speaking partner. I can help you speak with confidence. Please tell me a little about yourself."},
  {test:/good morning/i,reply:"Good morning! How are you today?"},
  {test:/good evening/i,reply:"Good evening! How was your day?"},
  {test:/thank you|thanks/i,reply:"You are most welcome! What are you going to do today?"},
  {test:/i am fine|i'm fine|i am good|i'm good/i,reply:"That is great to hear! What did you do today?"},
  {test:/my name is (.+)/i,reply:"Nice to meet you! Which city are you from?"},
  {test:/i am from (.+)|i live in (.+)/i,reply:"That sounds lovely! What do you like about your city?"},
  {test:/i don't know|i do not know/i,reply:"That is okay. Take your time. Can you tell me about your daily routine?"},
  {test:/bye|goodbye|see you/i,reply:"It was nice talking with you. Keep practising English. Goodbye!"}
 ];
 function setState(s,msg){root.dataset.state=s;const map={ready:"कॉल शुरू करने के लिए तैयार",listening:"आप बोलिए 🎙️",thinking:"Guru सोच रहे हैं 🤔",speaking:"Guru बोल रहे हैं 🔊"};el("guruState").textContent=msg||map[s];el("guruHint").textContent=s==="listening"?"माइक चालू है — अंग्रेज़ी में बोलिए।":s==="speaking"?"Guru की बात सुनिए…":" "}
 function safe(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
 function bubble(who,txt){const d=document.createElement("div");d.className="guru-message "+(who==="You"?"guru-user":"guru-reply");const b=document.createElement("b");b.textContent=who;const p=document.createElement("p");p.textContent=txt;d.append(b,p);el("guruChat").append(d);el("guruChat").scrollTop=el("guruChat").scrollHeight}
 function stopMic(){if(restartTimer){clearTimeout(restartTimer);restartTimer=null}if(recognition){try{recognition.abort()}catch(e){}recognition=null}listening=false}
 function speak(text){return new Promise(resolve=>{
   stopMic();
   if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){speaking=false;setState("ready","इस browser में voice output उपलब्ध नहीं है।");resolve();return}
   try{
    window.speechSynthesis.cancel();speaking=true;setState("speaking");
    const accentMap={in:"en-IN",us:"en-US",uk:"en-GB"};
    const u=new SpeechSynthesisUtterance(text);u.lang=accentMap[el("guruAccent")?.value]||"en-IN";u.rate=Number(el("guruSpeed")?.value||1);
    const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase()===u.lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(u.lang.slice(0,2).toLowerCase()));if(voice)u.voice=voice;
    let finished=false;const done=()=>{if(finished)return;finished=true;speaking=false;resolve()};
    u.onend=done;u.onerror=done;window.speechSynthesis.speak(u);
    setTimeout(done,12000);
   }catch(err){speaking=false;setState("ready","Voice playback शुरू नहीं हो पाया।");resolve()}
 })}
 function answerFor(text){const s=text.trim();for(const q of questions)if(q.test.test(s))return q.reply;
  if(/^(yes|yeah|yep)\b/i.test(s))return "Great! Can you tell me a little more?";
  if(/^(no|nope)\b/i.test(s))return "Alright, that is okay. What would you like to talk about?";
  if(/\b(i am|i'm)\b/i.test(s))return "Good! Can you tell me why, or give me one more detail?";
  if(/\b(i like|i love)\b/i.test(s))return "That is interesting! Why do you like it?";
  return "I understand. That is interesting. Can you tell me a little more about it?";
 }
 async function handleSpeech(text){if(!callActive||processing)return;processing=true;stopMic();setState("thinking");bubble("You",text);
  const reply=answerFor(text);bubble("Guru",reply);await speak(reply);processing=false;
  if(callActive){restartTimer=setTimeout(()=>{restartTimer=null;startListening()},500)}
 }
 function startListening(){if(!callActive||speaking||processing||listening)return;
  if(!SR){setState("ready","यह सुविधा Android Chrome में खोलें; webkitSpeechRecognition उपलब्ध नहीं है।");return}
  try{const r=new SR();recognition=r;r.lang="en-IN";r.continuous=false;r.interimResults=false;
   r.onstart=()=>{listening=true;setState("listening")};
   r.onresult=e=>{const spoken=e.results?.[0]?.[0]?.transcript?.trim();if(spoken)handleSpeech(spoken)};
   r.onerror=e=>{listening=false;if(!callActive)return;setState("ready","माइक समस्या: "+e.error+" — अनुमति और internet जाँचें।");if(e.error!=="not-allowed"&&e.error!=="service-not-allowed"){restartTimer=setTimeout(()=>{restartTimer=null;startListening()},900)}};
   r.onend=()=>{listening=false;if(recognition===r)recognition=null;if(callActive&&!processing&&!speaking&&!restartTimer){restartTimer=setTimeout(()=>{restartTimer=null;startListening()},500)}};
   r.start();
  }catch(e){listening=false;setState("ready","माइक चालू नहीं हुआ। Chrome में Microphone permission Allow करें।")}
 }
 async function startCall(){if(callActive)return;
  callActive=true;el("guruStart").disabled=true;el("guruStop").disabled=false;setState("thinking","कॉल शुरू हो रही है…");
  if("speechSynthesis" in window){try{window.speechSynthesis.cancel()}catch(err){}}
  const greeting="Namaste! I am your Spoken Guru. How are you today?";
  bubble("Guru",greeting);
  try{await speak(greeting)}catch(err){}
  if(callActive){
   if(!SR){setState("ready","आपका browser voice सुनने को support नहीं करता। Android Chrome में खोलें और Microphone permission Allow करें।");el("guruStart").disabled=false;el("guruStop").disabled=true;callActive=false;return}
   restartTimer=setTimeout(()=>{restartTimer=null;startListening()},350);
  }
 }
 function endCall(){callActive=false;stopMic();processing=false;speaking=false;if("speechSynthesis"in window)speechSynthesis.cancel();el("guruStart").disabled=false;el("guruStart").textContent="📞 Start Call (बात शुरू करें)";el("guruStop").disabled=true;setState("ready","कॉल समाप्त हो गई।")}
 el("guruStart").addEventListener("click",startCall);el("guruStop").addEventListener("click",endCall);
 el("guruMode")?.addEventListener("change",()=>{const labels={zero:"Zero Level",routine:"Daily Routine",interview:"Job Interview",roleplay:"Real-Life Roleplay",free:"Free Talk"};el("guruHint").textContent=labels[el("guruMode").value]+" mode चुना गया। बातचीत में सामान्य सवाल पूछें।"});
 el("guruAccent")?.addEventListener("change",()=>{el("guruHint").textContent="Voice recognition हमेशा en-IN में रहेगा। Voice output के लिए browser उपलब्ध English voice चुनेगा।"});
 setState("ready");
})();