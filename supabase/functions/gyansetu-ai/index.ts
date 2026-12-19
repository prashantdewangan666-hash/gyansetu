import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "केवल POST अनुरोध स्वीकार है।" }, 405);

  try {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "AI Assistant इस्तेमाल करने के लिए पहले Student Login करें।" }, 401);

    const keys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
    const publishableKey = keys.default || Deno.env.get("SUPABASE_ANON_KEY");
    if (!publishableKey) return json({ error: "Supabase publishable key उपलब्ध नहीं है।" }, 500);

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, publishableKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) {
      return json({ error: "आपका लॉगिन सत्र समाप्त हो गया है। दोबारा लॉगिन करें।" }, 401);
    }


    const body = await req.json();

    if (body.action === "delete_practice_test") {
      const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", authData.user.id).single();
      if (profileError || profile?.role !== "admin") return json({ error: "टेस्ट हटाने के लिए Admin अनुमति जरूरी है।" }, 403);
      const ids = Array.isArray(body.question_ids) ? [...new Set(body.question_ids.map((v: any) => String(v)))] : [];
      if (!ids.length || ids.length > 50 || ids.some((id: string) => !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))) return json({ error: "टेस्ट के प्रश्नों की सूची सही नहीं है।" }, 400);
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      if (!serviceKey) return json({ error: "डेटाबेस सेवा कॉन्फ़िगर नहीं है।" }, 503);
      const adminDb = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: rows, error: rowsError } = await adminDb.from("questions").select("id,subject_id,created_at,question_type").in("id", ids);
      if (rowsError) return json({ error: "टेस्ट की जाँच नहीं हो सकी: " + rowsError.message }, 500);
      if (!rows || rows.length !== ids.length || rows.some((q: any) => q.question_type === "Real PYQ")) return json({ error: "टेस्ट में बदलाव हुआ है या इसमें वास्तविक PYQ शामिल हैं। हटाना रद्द किया गया।" }, 409);
      const subjectId = rows[0].subject_id;
      const batchTime = new Date(rows[0].created_at).getTime();
      if (rows.some((q: any) => q.subject_id !== subjectId || new Date(q.created_at).getTime() !== batchTime)) return json({ error: "अलग-अलग टेस्ट के प्रश्न एक साथ नहीं हटाए जा सकते।" }, 400);
      const { error: deleteError } = await adminDb.from("questions").delete().in("id", ids).eq("subject_id", subjectId);
      if (deleteError) return json({ error: "टेस्ट हटाया नहीं जा सका: " + deleteError.message }, 500);
      return json({ success: true, deleted: ids.length });
    }

    if (body.action === "publish_practice_questions") {
      const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", authData.user.id).single();
      if (profileError || profile?.role !== "admin") return json({ error: "Practice Zone में प्रश्न प्रकाशित करने के लिए Admin अनुमति जरूरी है।" }, 403);
      const subjectNames: Record<string, string> = {
        maths: "Mathematics", reasoning: "Reasoning", history: "History", geography: "Geography",
        polity: "Polity", economy: "Economy", "static-gk": "Static GK", cggk: "Chhattisgarh GK",
        "general-science": "General Science", hindi: "Hindi", english: "English",
        computer: "कंप्यूटर ज्ञान", "current-affairs": "Current Affairs",
      };
      const subjectKey = String(body.subject_key || "");
      const subjectName = subjectNames[subjectKey];
      const chapterTitle = String(body.chapter_title || "").trim().slice(0, 180);
      const questions = Array.isArray(body.questions) ? body.questions : [];
      if (!subjectName || chapterTitle.length < 2) return json({ error: "विषय और अध्याय की जानकारी सही नहीं है।" }, 400);
      if (!questions.length || questions.length > 100) return json({ error: "अपलोड के लिए 1 से 100 प्रश्न होने चाहिए।" }, 400);
      const valid = questions.every((q: any) =>
        typeof q.question === "string" && q.question.trim().length >= 8 &&
        Array.isArray(q.options) && q.options.length === 4 &&
        q.options.every((v: any) => typeof v === "string" && v.trim()) &&
        Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3
      );
      if (!valid) return json({ error: "कुछ प्रश्नों का प्रारूप सही नहीं है। टेस्ट दोबारा बनाएँ।" }, 400);
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      if (!serviceKey) return json({ error: "डेटाबेस पब्लिशिंग सेवा कॉन्फ़िगर नहीं है। Admin से Supabase Secret जाँच करवाएँ।" }, 503);
      const adminDb = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: subject, error: subjectError } = await adminDb.from("subjects").select("id").eq("name", subjectName).maybeSingle();
      if (subjectError || !subject) return json({ error: "डेटाबेस में विषय नहीं मिला: " + subjectName }, 404);
      let { data: chapter, error: chapterError } = await adminDb.from("chapters").select("id").eq("subject_id", subject.id).eq("title", chapterTitle).maybeSingle();
      if (chapterError) return json({ error: "अध्याय जाँच नहीं हो सकी: " + chapterError.message }, 500);
      if (!chapter) {
        const { data: createdChapter, error: createChapterError } = await adminDb.from("chapters")
          .insert({ subject_id: subject.id, title: chapterTitle, chapter_order: 999, is_published: true })
          .select("id").single();
        if (createChapterError || !createdChapter) return json({ error: "अध्याय सेव नहीं हुआ: " + (createChapterError?.message || "अज्ञात त्रुटि") }, 500);
        chapter = createdChapter;
      }
      const { data: oldRows, error: oldError } = await adminDb.from("questions").select("question_text").eq("subject_id", subject.id).eq("chapter_id", chapter.id);
      if (oldError) return json({ error: "पुराने प्रश्न जाँच नहीं हो सके: " + oldError.message }, 500);
      const normalize = (v: string) => v.toLocaleLowerCase("hi").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
      const oldSet = new Set((oldRows || []).map((q: any) => normalize(q.question_text || "")));
      const rows = questions.filter((q: any) => !oldSet.has(normalize(q.question))).map((q: any) => ({
        subject_id: subject.id, chapter_id: chapter.id, question_text: q.question.trim(),
        option_a: q.options[0].trim(), option_b: q.options[1].trim(), option_c: q.options[2].trim(), option_d: q.options[3].trim(),
        correct_answer: "ABCD"[q.answer], explanation: String(q.explanation || "").trim(),
        question_type: "Practice", difficulty: q.difficulty === "moderate" ? "Moderate" : q.difficulty === "very_hard" ? "Very Hard" : "Hard", is_published: true,
      }));
      if (!rows.length) return json({ success: true, inserted: 0, skipped: questions.length, subject: subjectName, chapter: chapterTitle, message: "ये सभी प्रश्न पहले से इस अध्याय में मौजूद हैं।" });
      const { error: insertError } = await adminDb.from("questions").insert(rows);
      if (insertError) return json({ error: "प्रश्न डेटाबेस में सेव नहीं हुए: " + insertError.message }, 500);
      return json({ success: true, inserted: rows.length, skipped: questions.length - rows.length, subject: subjectName, chapter: chapterTitle });
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return json({ error: "AI सेवा सक्रिय करने के लिए Admin को Supabase Secrets में GEMINI_API_KEY जोड़ना होगा।" }, 503);
    }

    if (body.action === "generate_image") {
      const imagePrompt = String(body.prompt || "").trim().slice(0, 1200);
      if (imagePrompt.length < 5) return json({ error: "चित्र का विषय थोड़ा विस्तार से लिखें।" }, 400);
      try {
        const imageResponse = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({ model: "gemini-3.1-flash-image", input: "Create a clear, educational, student-friendly illustration for GYANSETU. Topic: " + imagePrompt + ". Use accurate visual details, clean composition and avoid tiny text." }),
          signal: AbortSignal.timeout(60000),
        });
        const imageRaw = await imageResponse.text();
        let imageResult: any = {};
        try { imageResult = imageRaw ? JSON.parse(imageRaw) : {}; } catch { imageResult = {}; }
        if (!imageResponse.ok) {
          console.error("Gemini image generation error", imageResponse.status, imageResult);
          return json({ error: "चित्र नहीं बन पाया। Gemini image service ने अनुरोध स्वीकार नहीं किया; थोड़ी देर बाद फिर कोशिश करें।" }, 502);
        }
        const imagePart = (imageResult?.steps || []).flatMap((s: any) => s.content || []).find((p: any) => p.type === "image" && p.data);
        if (!imagePart) return json({ error: "AI से चित्र प्राप्त नहीं हुआ। दूसरा विवरण देकर कोशिश करें।" }, 502);
        return json({ image: imagePart.data, mime_type: imagePart.mime_type || "image/png", caption: imagePrompt });
      } catch (imageError) {
        console.error("Gemini image generation failed", imageError);
        return json({ error: "चित्र बनाने में समय लग गया या सेवा उपलब्ध नहीं है। फिर कोशिश करें।" }, 502);
      }
    }

    let generateTest = false;
    let needsLiveSearch = false;
    let prompt = "";
    if (body.action === "generate_test") {
      if (body.admin === true) {
        const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", authData.user.id).single();
        if (profileError || profile?.role !== "admin") return json({ error: "AI टेस्ट जनरेट करने के लिए Admin अनुमति जरूरी है।" }, 403);
      }
      const topic = String(body.topic || "").trim().slice(0, 180);
      const count = Number(body.count);
      if (topic.length < 2) return json({ error: "टेस्ट का विषय या अध्याय लिखें।" }, 400);
      if (!Number.isInteger(count) || count < 1 || count > 100) return json({ error: "प्रश्नों की संख्या 1 से 100 के बीच रखें।" }, 400);
      generateTest = true;
      const examType = String(body.exam_type || "cg_state");
      const examLabels: Record<string, string> = {
        cg_state: "छत्तीसगढ़ राज्य स्तरीय भर्ती परीक्षाएँ",
        cgpsc: "CGPSC",
        cg_vyapam: "छत्तीसगढ़ व्यापम",
        cg_police: "छत्तीसगढ़ पुलिस भर्ती",
        ssc: "SSC CGL / CHSL / MTS",
        railway: "RRB NTPC / Group D",
        banking: "Banking परीक्षाएँ",
      };
      if (!examLabels[examType]) return json({ error: "परीक्षा का चयन सही नहीं है।" }, 400);
      const examName = examLabels[examType];
      const stateExam = ["cg_state", "cgpsc", "cg_vyapam", "cg_police"].includes(examType);
      const statementCount = Math.round(count * (stateExam ? 0.8 : 0.4));
      const shortCount = count - statementCount;
      const moderateCount = Math.round(count * 0.3);
      const hardCount = Math.round(count * 0.4);
      const veryHardCount = count - moderateCount - hardCount;
      const formatRule = stateExam
        ? statementCount + " कथन-आधारित और " + shortCount + " वन-लाइनर"
        : statementCount + " कथन/विश्लेषण-आधारित और " + shortCount + " परीक्षा-शैली के सामान्य प्रश्न";
      const typeRule = stateExam
        ? "statement_based या one_liner"
        : "statement_based या exam_style";
      prompt = "आप GYANSETU के वरिष्ठ प्रतियोगी परीक्षा प्रश्न-निर्माता और तथ्य-जाँचकर्ता हैं। चुनी गई परीक्षा: " + examName + "। विषय/अध्याय: " + topic + "। ठीक " + count + " हिंदी MCQ बनाइए। प्रश्नों का प्रकार-वितरण बिल्कुल यह हो: " + formatRule + " (कुल " + count + " प्रश्न)। कठिनाई-वितरण बिल्कुल यह हो: " + moderateCount + " मध्यम (moderate), " + hardCount + " कठिन (hard), " + veryHardCount + " अति-कठिन (very_hard)। प्रत्येक प्रश्न में question_type और difficulty फ़ील्ड अनिवार्य हैं। question_type के मान परीक्षा के अनुसार " + typeRule + " होंगे; difficulty के मान moderate, hard, very_hard होंगे। " +
        (stateExam
          ? "छत्तीसगढ़ परीक्षा नियम: 80% प्रश्न कथन-आधारित हों—दो/तीन/चार कथन, सही/गलत कथन, कितने कथन सही, Assertion-Reason, कथन-निष्कर्ष, सुमेलित कीजिए या बहु-कथन विश्लेषण। शेष 20% छोटे वन-लाइनर तथ्य/सीधे कॉन्सेप्ट प्रश्न हों।"
          : "SSC/Railway/Banking नियम: 40% प्रश्न कथन/विश्लेषण-आधारित रखें और 60% चुनी गई परीक्षा के सामान्य वास्तविक स्वरूप के प्रश्न रखें—गणित में बहु-चरणीय गणना व ट्रिकी प्रश्न, रीजनिंग में पैटर्न/लॉजिक/पजल, GK/GS में तथ्य व कॉन्सेप्ट आधारित MCQ। कथन-आधारित प्रश्नों को धीरे-धीरे बढ़ाएँ, पर परीक्षा की मूल शैली न बिगाड़ें।") +
        " सभी विषयों में प्रश्न का प्रकार विषयानुकूल हो। गणित और रीजनिंग में कथन-आधारित का अर्थ शर्तों, परिस्थिति, डेटा या बहु-चरणीय तर्क वाला प्रश्न हो सकता है; जबरदस्ती इतिहास-जैसे कथन न जोड़ें। प्रश्न परीक्षा के स्तर और पूछने की शैली जैसे हों, लेकिन किसी वास्तविक PYQ की हूबहू नकल न करें और AI Practice प्रश्नों को वास्तविक PYQ न बताएं। नवीनतम आधिकारिक परीक्षा-पैटर्न/सिलेबस के बारे में अप्रमाणित दावे न करें; अस्पष्ट या बदलते तथ्यों से बचें। केवल स्थापित और उच्च-विश्वास वाले तथ्य पूछें; कोई तथ्य, वर्ष, परीक्षा, शिफ्ट, स्रोत या PYQ उत्पत्ति न गढ़ें। हर प्रश्न अर्थ, तथ्य और तर्क में अलग हो; शब्द बदलकर वही प्रश्न दोहराना मना है। अध्याय के अलग-अलग उप-विषय कवर करें। चार विकल्प अलग, विश्वसनीय और केवल एक सही उत्तर वाले हों। हर प्रश्न की व्याख्या में सही उत्तर का तर्क और जहाँ उपयोगी हो गलत विकल्पों की गलती स्पष्ट करें। अति-कठिन का अर्थ गहराई वाला और बहु-चरणीय हो, अस्पष्ट या छलपूर्ण नहीं। विश्वसनीय प्रश्न कम बनें तो संख्या पूरी करने के लिए प्रश्न न गढ़ें। उत्तर केवल JSON array में दें, Markdown या अतिरिक्त पाठ नहीं। हर JSON object में ये fields हों: question (string), options (चार strings), answer (0 से 3 का integer), explanation (string), question_type (string), difficulty (string)। answer 0-based integer हो। question_type और difficulty के मान ऊपर दिए गए विकल्पों में से ही हों।";
    } else {
      const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
      if (!messages.length) return json({ error: "कृपया अपना सवाल लिखें।" }, 400);
      const transcript = messages
        .map((m: any, i: number) => (m.role === "assistant" ? "Assistant: " : "Student: ") + String(m.content || "").slice(0, i === messages.length - 1 ? 30000 : 2500))
        .join("\n\n");
      const latestQuery = messages.map((m: any) => String(m.content || "")).join(" ");
      needsLiveSearch = /latest|today|current affairs|breaking news|news|आज|अभी|वर्तमान|ताजा|नवीनतम|इस समय|अभी कौन|वर्तमान में कौन|वैकेंसी|भर्ती|vacancy|recruitment|notification|अधिसूचना|result|परिणाम|admit card|answer key|cut.?off|last date|अंतिम तिथि|आवेदन तिथि|कब तक|official website|आधिकारिक वेबसाइट|official notification|सरकारी योजना|government scheme|नया नियम|नियम में बदलाव|हालिया|recent|price today|आज का भाव|ताजा अपडेट|अपडेट क्या|किसने जीता|score today|live score|schedule today/i.test(latestQuery);
      prompt = "You are GYANSETU AI GURU, a capable general-purpose AI assistant AND an expert personal teacher for Indian students. You can help across school and college subjects, mathematics, science, technology, computers, history, geography, civics, economics, language learning, writing, reasoning, general knowledge, everyday how-to questions, and competitive exams including SSC, Railway, Banking, CGPSC, CG Vyapam and Chhattisgarh exams. Do not refuse or redirect a normal question merely because it is outside competitive-exam preparation. First understand the actual question and answer it directly. Match the language requested by the student; otherwise reply in clear, natural Hindi. For simple questions, be concise and precise. For lessons, teach from beginner to advanced with definition, background, what/why/how/uses, stepwise explanation, relatable examples, key facts or formulas, common mistakes, memory aids, summary, and practice questions when useful. For calculations, show the steps and verify the result. For code or technical help, give practical steps and safe examples. For writing requests, produce a complete usable draft. For visual learning, use a helpful Mermaid flowchart only when it clarifies the topic; otherwise use a labelled text diagram or table. Use Markdown headings, bullets, tables, bold terms and LaTeX where appropriate. Be honest about uncertainty: never invent facts, sources, quotations, statistics, laws, dates, prices, vacancies, or PYQ origins. Distinguish established facts from estimates and opinions. For changing or time-sensitive facts, use the available Google Search tool when the question asks for latest/current/today information, news, current office holders, recent policy or rule changes, active vacancies, results, schedules, prices, official links, or other facts likely to have changed. Prefer official sources for government/exam notices and clearly state the date/context of information. If live search is unavailable or sources conflict, say so rather than pretending verification. Never label AI-created practice questions as genuine PYQs. Correct misconceptions politely, respect privacy, and ask only one essential clarifying question when needed. Conversation:\n" + transcript;
    }

    let previousQuestionSet = new Set<string>();
    if (generateTest) {
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      if (!serviceKey) return json({ error: "डुप्लिकेट रोकने की स्थायी सेवा कॉन्फ़िगर नहीं है। Admin से Supabase Secret जाँच करवाएँ।" }, 503);
      const historyDb = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const { data: historyRows, error: historyError } = await historyDb
        .from("ai_generated_question_history")
        .select("normalized_question,question_text")
        .order("created_at", { ascending: false })
        .limit(10000);
      if (historyError) return json({ error: "पुराने AI प्रश्नों का रिकॉर्ड नहीं पढ़ा जा सका: " + historyError.message }, 503);
      previousQuestionSet = new Set((historyRows || []).map((row: any) => String(row.normalized_question || "")));
      const previousTexts = (historyRows || []).map((row: any) => String(row.question_text || "")).filter(Boolean);
      if (previousTexts.length) {
        prompt += "\\n\\nइन पुराने AI टेस्ट प्रश्नों को किसी भी विषय/अध्याय में दोबारा न बनाएं। अर्थ, तथ्य या भाषा बदलकर भी वही सवाल न पूछें। पुराने प्रश्नों की सूची (केवल duplicate रोकने के लिए):\\n" + previousTexts.slice(0, 1800).map((q: string, i: number) => (i + 1) + ". " + q).join("\\n");
      }
    }

    let result: any = null;
    let completed = false;
    let lastRetryableStatus = 503;

    // Start with the model that recently succeeded; fall back to the other supported models if Google reports temporary overload.
    const models = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash"];
    for (const model of models) {
      for (let attempt = 0; attempt < 2; attempt++) {
        let response: Response;
        try {
          response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
            body: JSON.stringify({ model, input: prompt, ...(needsLiveSearch ? { tools: [{ type: "google_search" }] } : {}) }),
            signal: AbortSignal.timeout(25000),
          });
        } catch (fetchError) {
          console.error("Gemini network error", model, fetchError);
          lastRetryableStatus = 502;
          if (attempt === 0) {
            await sleep(500);
            continue;
          }
          break;
        }

        const raw = await response.text();
        try {
          result = raw ? JSON.parse(raw) : {};
        } catch {
          result = { error: { message: raw.slice(0, 500) } };
        }

        if (response.ok) {
          completed = true;
          console.log("Gemini response received from", model);
          break;
        }

        console.error("Gemini API error", model, response.status, result);
        const retryable = [429, 500, 502, 503, 504].includes(response.status);
        if (!retryable) {
          return json({ error: "AI सेवा से जवाब नहीं मिला। कृपया थोड़ी देर बाद फिर कोशिश करें।" }, 502);
        }
        lastRetryableStatus = response.status;
        if (attempt === 0) {
          const retryAfter = Number(response.headers.get("retry-after") || 0);
          await sleep(retryAfter > 0 ? Math.min(retryAfter * 1000, 2000) : 600);
        }
      }
      if (completed) break;
    }

    if (!completed) {
      console.error("All Gemini models temporarily unavailable", lastRetryableStatus);
      return json({
        error: "Google के AI सर्वर अभी व्यस्त हैं। GYANSETU ने तीनों मॉडल आज़माए, लेकिन जवाब नहीं मिला। कृपया थोड़ी देर बाद फिर कोशिश करें।",
      }, 503);
    }

    const answer = (result?.steps || [])
      .filter((s: any) => s.type === "model_output")
      .flatMap((s: any) => s.content || [])
      .filter((p: any) => p.type === "text")
      .map((p: any) => p.text)
      .join("\n")
      .trim();

    if (generateTest) {
      const clean = answer.replace(/^`{3}(?:json)?\s*/i, "").replace(/\s*`{3}$/i, "").trim();
      const start = clean.indexOf("[");
      const end = clean.lastIndexOf("]");
      if (start < 0 || end < start) return json({ error: "AI ने सही JSON नहीं भेजा। दोबारा Generate करें।" }, 502);
      try {
        const questions = JSON.parse(clean.slice(start, end + 1));
        if (!Array.isArray(questions) || questions.length < 1 || questions.length > 50 ||
          !questions.every((q: any) => typeof q.question === "string" && q.question.trim().length >= 12 && Array.isArray(q.options) && q.options.length === 4 && q.options.every((o: any) => typeof o === "string" && o.trim().length > 0) && new Set(q.options.map((o: string) => o.trim().toLocaleLowerCase("hi"))).size === 4 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3 && typeof q.explanation === "string" && q.explanation.trim().length >= 8 && ["statement_based", "one_liner", "exam_style"].includes(q.question_type) && ["moderate", "hard", "very_hard"].includes(q.difficulty))) throw new Error("invalid schema");
        const normalizeQuestion = (value: string) => value.toLocaleLowerCase("hi").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
        const normalizedQuestions = questions.map((q: any) => normalizeQuestion(q.question));
        const examType = String(body.exam_type || "cg_state");
        const stateExam = ["cg_state", "cgpsc", "cg_vyapam", "cg_police"].includes(examType);
        const expectedStatement = Math.round(questions.length * (stateExam ? 0.8 : 0.4));
        const expectedShort = questions.length - expectedStatement;
        const expectedDifficulty = {
          moderate: Math.round(questions.length * 0.3),
          hard: Math.round(questions.length * 0.4),
          very_hard: questions.length - Math.round(questions.length * 0.3) - Math.round(questions.length * 0.4),
        };
        const actualStatement = questions.filter((q: any) => q.question_type === "statement_based").length;
        const actualShort = questions.filter((q: any) => q.question_type === (stateExam ? "one_liner" : "exam_style")).length;
        const actualDifficulty = {
          moderate: questions.filter((q: any) => q.difficulty === "moderate").length,
          hard: questions.filter((q: any) => q.difficulty === "hard").length,
          very_hard: questions.filter((q: any) => q.difficulty === "very_hard").length,
        };
        if (actualStatement !== expectedStatement || actualShort !== expectedShort ||
            actualDifficulty.moderate !== expectedDifficulty.moderate ||
            actualDifficulty.hard !== expectedDifficulty.hard ||
            actualDifficulty.very_hard !== expectedDifficulty.very_hard) {
          return json({ error: "AI ने तय प्रश्न-प्रकार या कठिनाई अनुपात का पालन नहीं किया। कोई प्रश्न सेव नहीं हुआ; फिर से Generate करें।" }, 502);
        }
        const uniqueQuestions = new Set(normalizedQuestions);
        if (uniqueQuestions.size !== questions.length) return json({ error: "AI ने एक ही टेस्ट में दोहराए हुए प्रश्न भेजे हैं। फिर से Generate करें।" }, 502);
        if (normalizedQuestions.some((q: string) => previousQuestionSet.has(q))) {
          return json({ error: "AI ने पहले के टेस्ट का प्रश्न दोहराया है। कोई प्रश्न सेव नहीं हुआ; कृपया फिर से Generate करें।" }, 409);
        }
        const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const historyDb = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
        const historyRowsToSave = questions.map((q: any, i: number) => ({
          normalized_question: normalizedQuestions[i],
          question_text: q.question.trim(),
          subject_topic: String(body.topic || "").trim().slice(0, 180),
        }));
        const { data: savedRows, error: saveError } = await historyDb
          .from("ai_generated_question_history")
          .upsert(historyRowsToSave, { onConflict: "normalized_question", ignoreDuplicates: true })
          .select("normalized_question");
        if (saveError) return json({ error: "नए प्रश्नों का डुप्लिकेट-रिकॉर्ड सेव नहीं हो पाया: " + saveError.message }, 503);
        if ((savedRows || []).length !== questions.length) return json({ error: "इसी समय किसी अन्य टेस्ट में इनमें से प्रश्न बन चुके हैं। दोबारा Generate करें।" }, 409);
        return json({ questions });
      } catch {
        return json({ error: "AI का JSON प्रारूप सही नहीं है। फिर से Generate करें।" }, 502);
      }
    }
    const citations = (result?.steps || []).flatMap((s: any) => (s.content || []).flatMap((p: any) => (p.annotations || []).filter((a: any) => a.type === "url_citation").map((a: any) => ({ title: a.title || a.url || "स्रोत", url: a.url || a.uri }))))
      .filter((c: any, i: number, all: any[]) => c.url && all.findIndex((x: any) => x.url === c.url) === i).slice(0, 8);
    const citedAnswer = citations.length ? answer + "\n\n### स्रोत और आगे पढ़ें\n" + citations.map((c: any) => "- [" + String(c.title).replace(/[\\[\\]]/g, "") + "](" + c.url + ")").join("\n") : answer;
    return answer
      ? json({ answer: citedAnswer, web_verified: needsLiveSearch, citations })
      : json({ error: "AI ने खाली जवाब भेजा। कृपया फिर से पूछें।" }, 502);
  } catch (error) {
    console.error("gyansetu-ai error", error);
    return json({ error: "अभी जवाब तैयार नहीं हो पाया। थोड़ी देर बाद फिर कोशिश करें।" }, 500);
  }
});