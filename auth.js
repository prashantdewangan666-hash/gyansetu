import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const db = createClient(
  "https://wxbwqjvhosjjdigyhmxa.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4YndxanZob3NqamRpZ3lobXhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1MzAzNjksImV4cCI6MjExMjEwNjM2OX0.tJVJEukyqS44jPU5x-MiHVDQFPhPvXNEGCKYsyj5Dtw"
);
const $ = (id) => document.getElementById(id);
const authSection=$("auth-section"), authForms=$("auth-forms"), signedInView=$("signed-in-view");
const emailForm=$("email-form"), phoneForm=$("phone-form"), emailTab=$("email-tab"), phoneTab=$("phone-tab"), messageBox=$("auth-message");
let mode="login", pendingPhone="";
function message(t,type=""){messageBox.textContent=t;messageBox.className="auth-message"+(type?" "+type:"");}
function friendlyError(e){
 const t=e?.message||"कुछ गड़बड़ हुई। कृपया फिर कोशिश करें।";
 if(/invalid login credentials/i.test(t))return "ईमेल या पासवर्ड सही नहीं है।";
 if(/user already registered/i.test(t))return "इस ईमेल से अकाउंट पहले से बना है। Login करें।";
 if(/password should be at least/i.test(t))return "पासवर्ड कम से कम 8 अक्षरों का रखें।";
 if(/phone provider|sms provider|phone.*disabled|unsupported phone/i.test(t))return "मोबाइल OTP अभी Supabase में चालू नहीं है। Admin को Phone Auth और SMS Provider सेट करना होगा।";
 return t;
}
function showSignedIn(user){
 authForms.classList.add("hidden");signedInView.classList.remove("hidden");
 try{if(user.user_metadata?.full_name)localStorage.setItem("gyansetu-student-name",user.user_metadata.full_name);}catch(e){}
 $("user-name").textContent=user.user_metadata?.full_name||user.user_metadata?.name||"GYANSETU विद्यार्थी";
 $("user-email").textContent=user.email||user.phone||"आपका अकाउंट सक्रिय है";$("open-auth").textContent="My Account";
}
function showAuthForms(){signedInView.classList.add("hidden");authForms.classList.remove("hidden");$("open-auth").textContent="Login / Signup";}
function showPanel(){authSection.classList.add("open");authSection.setAttribute("aria-hidden","false");}
function hidePanel(){authSection.classList.remove("open");authSection.setAttribute("aria-hidden","true");}
$("auth-close").addEventListener("click",hidePanel);
authSection.addEventListener("click",e=>{if(e.target===authSection)hidePanel();});
window.openGyansetuAuth=showPanel; // Open only when the student requests Login / Signup.
function setEmailMode(next){
 mode=next;$("email-submit").textContent=mode==="signup"?"अकाउंट बनाएँ":"Login करें";
 $("toggle-auth-mode").textContent=mode==="signup"?"पहले से अकाउंट है? Login करें":"नया अकाउंट बनाएँ";
 $("display-name").required=mode==="signup";$("password").autocomplete=mode==="signup"?"new-password":"current-password";$("password").minLength=mode==="signup"?8:6;$("password").placeholder=mode==="signup"?"कम से कम 8 अक्षर":"अपना पासवर्ड लिखें";
 message(mode==="signup"?"नाम, ईमेल और कम से कम 8 अक्षरों का पासवर्ड भरें।":"अपने ईमेल और पासवर्ड से Login करें।");
}
function switchMethod(method){
 const isEmail=method==="email";emailForm.classList.toggle("hidden",!isEmail);phoneForm.classList.toggle("hidden",isEmail);
 emailTab.classList.toggle("active",isEmail);phoneTab.classList.toggle("active",!isEmail);
 message(isEmail?"ईमेल से Login या Signup करें।":"देश कोड सहित मोबाइल नंबर डालें, जैसे +919876543210।");
}
$("open-auth").addEventListener("click",showPanel);
emailTab.addEventListener("click",()=>switchMethod("email"));phoneTab.addEventListener("click",()=>switchMethod("phone"));
$("toggle-auth-mode").addEventListener("click",()=>setEmailMode(mode==="login"?"signup":"login"));
emailForm.addEventListener("submit",async e=>{
 e.preventDefault();const email=$("email").value.trim(),password=$("password").value,name=$("display-name").value.trim();
 $("email-submit").disabled=true;message("कृपया प्रतीक्षा करें...");
 try{
  if(mode==="signup"){
   if(!name)throw new Error("कृपया अपना पूरा नाम लिखें।");
   if(password.length<8)throw new Error("पासवर्ड कम से कम 8 अक्षरों का रखें।");
   const {data,error}=await db.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:"https://prashantdewangan666-hash.github.io/gyansetu/"}});
   if(error)throw error;
   message(data?.session?"अकाउंट बन गया और Login सफल रहा।":"अकाउंट बनाने का अनुरोध सफल रहा। Inbox में आया पुष्टि लिंक खोलें; फिर Login करें।","success");
  }else{const {error}=await db.auth.signInWithPassword({email,password});if(error)throw error;message("Login सफल रहा।","success");}
 }catch(err){message(friendlyError(err),"error");}finally{$("email-submit").disabled=false;}
});
$("send-otp").addEventListener("click",async e=>{
 e.preventDefault();const phone=$("phone-number").value.trim();
 if(!/^\+[1-9]\d{7,14}$/.test(phone)){message("मोबाइल नंबर country code के साथ लिखें, जैसे +919876543210।","error");return;}
 $("send-otp").disabled=true;
 try{
  const {error}=await db.auth.signInWithOtp({phone,options:{shouldCreateUser:true}});if(error)throw error;
  pendingPhone=phone;$("otp-area").classList.remove("hidden");message("OTP भेजने का अनुरोध सफल रहा। SMS में आया OTP दर्ज करें।","success");
 }catch(err){message(friendlyError(err),"error");}finally{$("send-otp").disabled=false;}
});
$("verify-otp").addEventListener("click",async()=>{
 const token=$("otp-code").value.trim();if(!pendingPhone||!/^\d{6}$/.test(token)){message("पहले OTP मँगाएँ और 6 अंकों का OTP दर्ज करें।","error");return;}
 $("verify-otp").disabled=true;
 try{const {error}=await db.auth.verifyOtp({phone:pendingPhone,token,type:"sms"});if(error)throw error;message("मोबाइल नंबर verify हो गया। Login सफल!","success");}
 catch(err){message(friendlyError(err),"error");}finally{$("verify-otp").disabled=false;}
});
$("logout-button").addEventListener("click",async()=>{
 const {error}=await db.auth.signOut();if(error){message(friendlyError(error),"error");return;}
 showAuthForms();showPanel();message("आप Logout हो गए हैं।","success");
});
db.auth.onAuthStateChange((_event,session)=>{if(session?.user)showSignedIn(session.user);else showAuthForms();});
const {data:{session}}=await db.auth.getSession();if(session?.user)showSignedIn(session.user);else showAuthForms();
