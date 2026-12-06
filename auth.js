import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, setPersistence, browserLocalPersistence, onAuthStateChanged,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  updateProfile, signOut, RecaptchaVerifier, signInWithPhoneNumber
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const $ = (id) => document.getElementById(id);

const authSection = $("auth-section");
const authForms = $("auth-forms");
const signedInView = $("signed-in-view");
const emailForm = $("email-form");
const phoneForm = $("phone-form");
const emailTab = $("email-tab");
const phoneTab = $("phone-tab");
const messageBox = $("auth-message");

let mode = "login";
let confirmationResult = null;
let recaptchaVerifier = null;

await setPersistence(auth, browserLocalPersistence);

function message(text, type = "") {
  messageBox.textContent = text;
  messageBox.className = "auth-message" + (type ? " " + type : "");
}
function friendlyError(error) {
  const messages = {
    "auth/invalid-email": "ईमेल पता सही नहीं है।",
    "auth/invalid-credential": "ईमेल या पासवर्ड गलत है।",
    "auth/email-already-in-use": "इस ईमेल से अकाउंट पहले से बना है।",
    "auth/weak-password": "पासवर्ड कम से कम 6 अक्षरों का रखें।",
    "auth/too-many-requests": "कई बार कोशिश हुई है। थोड़ी देर बाद फिर प्रयास करें।",
    "auth/invalid-phone-number": "मोबाइल नंबर country code सहित लिखें, जैसे +919876543210।",
    "auth/invalid-verification-code": "OTP सही नहीं है। दोबारा जाँचें।",
    "auth/code-expired": "OTP की समय-सीमा समाप्त हो गई है। नया OTP मँगाएँ।",
    "auth/operation-not-allowed": "Firebase Console में यह Login तरीका enable करें।",
    "auth/unauthorized-domain": "इस वेबसाइट का domain Firebase Console में Authorized Domains में जोड़ें।"
  };
  return messages[error.code] || error.message || "कुछ गड़बड़ हुई। कृपया फिर कोशिश करें।";
}
function showSignedIn(user) {
  authForms.classList.add("hidden");
  signedInView.classList.remove("hidden");
  $("user-name").textContent = user.displayName || "GYANSETU विद्यार्थी";
  $("user-email").textContent = user.email || user.phoneNumber || "आपका अकाउंट सक्रिय है";
  $("open-auth").textContent = "My Account";
}
function showAuthForms() {
  signedInView.classList.add("hidden");
  authForms.classList.remove("hidden");
  $("open-auth").textContent = "Login / Signup";
}
function showPanel() {
  authSection.classList.remove("hidden");
  authSection.scrollIntoView({ behavior: "smooth", block: "start" });
}
function setEmailMode(nextMode) {
  mode = nextMode;
  $("email-submit").textContent = mode === "signup" ? "अकाउंट बनाएँ" : "Login करें";
  $("toggle-auth-mode").textContent = mode === "signup" ? "पहले से अकाउंट है? Login करें" : "नया अकाउंट बनाएँ";
  $("display-name").required = mode === "signup";
  message(mode === "signup" ? "नाम, ईमेल और कम से कम 6 अक्षरों का पासवर्ड भरें।" : "अपने ईमेल और पासवर्ड से Login करें।");
}
function switchMethod(method) {
  const isEmail = method === "email";
  emailForm.classList.toggle("hidden", !isEmail);
  phoneForm.classList.toggle("hidden", isEmail);
  emailTab.classList.toggle("active", isEmail);
  phoneTab.classList.toggle("active", !isEmail);
  message(isEmail ? "ईमेल से Login या Signup करें।" : "देश कोड सहित मोबाइल नंबर डालें।");
  if (!isEmail) setupRecaptcha();
}
function setupRecaptcha() {
  if (recaptchaVerifier) return;
  recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
    size: "normal",
    callback: () => message("Verification पूरी हुई। अब OTP भेज सकते हैं।", "success"),
    "expired-callback": () => message("reCAPTCHA expire हो गया। दोबारा verify करें।", "error")
  });
  recaptchaVerifier.render().catch((error) => message(friendlyError(error), "error"));
}

$("open-auth").addEventListener("click", showPanel);
emailTab.addEventListener("click", () => switchMethod("email"));
phoneTab.addEventListener("click", () => switchMethod("phone"));
$("toggle-auth-mode").addEventListener("click", () => setEmailMode(mode === "login" ? "signup" : "login"));

emailForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = $("email").value.trim();
  const password = $("password").value;
  const name = $("display-name").value.trim();
  $("email-submit").disabled = true;
  try {
    if (mode === "signup") {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      if (name) await updateProfile(credential.user, { displayName: name });
      message("अकाउंट बन गया। आपका स्वागत है!", "success");
    } else {
      await signInWithEmailAndPassword(auth, email, password);
      message("Login सफल रहा।", "success");
    }
  } catch (error) {
    message(friendlyError(error), "error");
  } finally {
    $("email-submit").disabled = false;
  }
});

$("send-otp").addEventListener("click", async (event) => {
  event.preventDefault();
  const phone = $("phone-number").value.trim();
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
    message("मोबाइल नंबर country code के साथ लिखें, जैसे +919876543210।", "error");
    return;
  }
  $("send-otp").disabled = true;
  try {
    setupRecaptcha();
    confirmationResult = await signInWithPhoneNumber(auth, phone, recaptchaVerifier);
    $("otp-area").classList.remove("hidden");
    message("OTP भेज दिया गया है। SMS में आया 6 अंकों का OTP दर्ज करें।", "success");
  } catch (error) {
    message(friendlyError(error), "error");
    if (recaptchaVerifier) {
      recaptchaVerifier.clear();
      recaptchaVerifier = null;
      setupRecaptcha();
    }
  } finally {
    $("send-otp").disabled = false;
  }
});

$("verify-otp").addEventListener("click", async () => {
  const code = $("otp-code").value.trim();
  if (!/^\d{6}$/.test(code) || !confirmationResult) {
    message("पहले OTP मँगाएँ और 6 अंकों का code दर्ज करें।", "error");
    return;
  }
  $("verify-otp").disabled = true;
  try {
    await confirmationResult.confirm(code);
    message("मोबाइल नंबर verify हो गया। Login सफल!", "success");
  } catch (error) {
    message(friendlyError(error), "error");
  } finally {
    $("verify-otp").disabled = false;
  }
});

$("logout-button").addEventListener("click", async () => {
  try {
    await signOut(auth);
    showAuthForms();
    showPanel();
    message("आप Logout हो गए हैं।", "success");
  } catch (error) {
    message(friendlyError(error), "error");
  }
});

onAuthStateChanged(auth, (user) => {
  if (user) showSignedIn(user);
  else showAuthForms();
});

// For future protected API calls:
// const idToken = await auth.currentUser.getIdToken();
// Send it to a trusted backend as Authorization: Bearer <idToken>.
// Never print tokens to the page or store them manually in localStorage.
