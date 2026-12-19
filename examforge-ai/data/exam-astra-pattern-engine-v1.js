/* EXAM ASTRA AI — exam-specific question construction rules.
   Evidence labels are deliberate: these are syllabus-aligned design profiles, not claims
   about a statistically verified latest shift trend. Update only after checking official papers. */
(function () {
  "use strict";
  const profiles = {
    ssc_cgl: {
      evidence:"official-syllabus-aligned; section mix varies by tier",
      difficulty:{moderate:20,hard:55,very_hard:25},
      sections:["Quantitative Aptitude","General Intelligence & Reasoning","English Comprehension","General Awareness"],
      construction:"SSC CGL स्तर: multi-step arithmetic, algebra/geometry/mensuration/trigonometry/DI where relevant; reasoning में analytical और non-verbal variety; English में grammar, vocabulary और comprehension; GA में static तथा science/current context. चुने हुए topic से बाहर प्रश्न न बनाएं.",
      cautions:"Tier और post-specific requirements अलग हो सकते हैं; किसी एक fixed chapter weightage का दावा न करें."
    },
    ssc_chsl: {
      evidence:"official-syllabus-aligned; tier-specific",
      difficulty:{moderate:30,hard:55,very_hard:15},
      sections:["Quantitative Aptitude","General Intelligence","English Language","General Awareness"],
      construction:"SSC CHSL स्तर: स्पष्ट और समयबद्ध प्रश्न; arithmetic तथा school-level mathematical concepts, standard reasoning patterns, grammar/vocabulary/comprehension और broad GA.",
      cautions:"CGL की कठिनाई या Tier-II structure को स्वतः लागू न करें."
    },
    ssc_mts: {
      evidence:"official-syllabus-aligned",
      difficulty:{moderate:45,hard:45,very_hard:10},
      sections:["Numerical and Mathematical Ability","Reasoning Ability and Problem Solving","General Awareness","English Language"],
      construction:"SSC MTS स्तर: foundational arithmetic, सरल से मध्यम reasoning, सामान्य जागरूकता और functional English; छोटे stem, साफ विकल्प और speed practice.",
      cautions:"उच्च-स्तरीय CGL गणित या असंबंधित technical प्रश्न न डालें."
    },
    ssc_gd: {
      evidence:"official-syllabus-aligned",
      difficulty:{moderate:45,hard:45,very_hard:10},
      sections:["General Intelligence & Reasoning","General Knowledge & General Awareness","Elementary Mathematics","English/Hindi"],
      construction:"SSC GD स्तर: elementary maths, सामान्य reasoning, school-level GK/Science और चुनी हुई भाषा; सीधे प्रश्न, basic-to-moderate गणना.",
      cautions:"भाषा सेक्शन हिंदी या English चयन के अनुसार हो; graduate-level प्रश्न न डालें."
    },
    rrb_ntpc: {
      evidence:"official-cbt-syllabus-aligned",
      difficulty:{moderate:30,hard:55,very_hard:15},
      sections:["Mathematics","General Intelligence & Reasoning","General Awareness"],
      construction:"RRB NTPC CBT शैली: arithmetic और basic mathematical concepts, series/coding/puzzle सहित reasoning, तथा history/geography/polity/science/current affairs सहित व्यापक GA. प्रश्न तथ्य-सटीक और railway CBT अनुकूल हों.",
      cautions:"CBT-1 और CBT-2 का स्तर/प्रश्न संख्या एक जैसा मानकर न चलें."
    },
    rrb_group_d: {
      evidence:"official-cbt-syllabus-aligned",
      difficulty:{moderate:40,hard:50,very_hard:10},
      sections:["Mathematics","General Intelligence & Reasoning","General Science","General Awareness & Current Affairs"],
      construction:"RRB Group D स्तर: दसवीं-स्तर के विज्ञान और गणित की बुनियाद, standard reasoning और सामान्य जागरूकता; सरल भाषा और calculation speed.",
      cautions:"Technical trade syllabus या NTPC-level complexity बिना कारण न जोड़ें."
    },
    rrb_alp: {
      evidence:"official-cbt-syllabus-aligned; trade-specific scope required",
      difficulty:{moderate:25,hard:55,very_hard:20},
      sections:["Mathematics","Mental Ability","General Science","General Awareness","Relevant Trade/Technical"],
      construction:"RRB ALP: चुने हुए CBT stage और trade के अनुरूप प्रश्न. Technical विषय तभी शामिल करें जब candidate का trade/official stage स्पष्ट हो; maths, mental ability और science में concept plus application.",
      cautions:"Trade/CBT stage न दिया हो तो technical questions generate न करें; पहले clarification या non-technical set."
    },
    cg_state: {
      evidence:"official-CGPSC-syllabus-aligned; state-specific factual validation required",
      difficulty:{moderate:20,hard:50,very_hard:30},
      sections:["छत्तीसगढ़ सामान्य अध्ययन","भारत एवं विश्व सामान्य अध्ययन","संविधान/राजव्यवस्था/अर्थव्यवस्था","विज्ञान एवं तकनीक","अभिरुचि/तार्किक क्षमता"],
      construction:"CGPSC Prelims शैली: छत्तीसगढ़ इतिहास, भूगोल, संस्कृति, जनजाति, अर्थव्यवस्था, प्रशासन और समसामयिकी को भारत/विश्व GK तथा aptitude से संतुलित करें. कथन-आधारित, सही युग्म, कालक्रम और कारण-परिणाम प्रश्न उपयोग करें.",
      cautions:"स्थानीय तथ्यों, तिथियों, जिलों और योजनाओं को विश्वसनीय स्रोत से सत्यापित करें; अस्पष्ट या विवादित तथ्य न पूछें."
    },
    cg_vyapam: {
      evidence:"exam-notification-required",
      difficulty:{moderate:35,hard:50,very_hard:15},
      sections:["सामान्य ज्ञान","छत्तीसगढ़ सामान्य ज्ञान","सामान्य हिंदी/अंग्रेजी","गणित/रीजनिंग","पद-विशिष्ट विषय"],
      construction:"CG Vyapam एकल परीक्षा-पैटर्न नहीं है. चुने हुए भर्ती/प्रवेश परीक्षा के आधिकारिक विज्ञापन और syllabus के अनुरूप ही विषय, स्तर और प्रश्न बनाएं. पद-विशिष्ट हिस्सा तभी जोड़ें जब परीक्षा का नाम/पोस्ट ज्ञात हो.",
      cautions:"सिर्फ cg_vyapam चयन से किसी खास भर्ती का exact pattern या weightage न गढ़ें."
    },
    cg_ssb: {
      evidence:"official-board-and-post-notification-required",
      difficulty:{moderate:35,hard:50,very_hard:15},
      sections:["सामान्य ज्ञान एवं छत्तीसगढ़ सामान्य ज्ञान","सामान्य हिंदी","गणित एवं तर्कशक्ति","सामान्य विज्ञान/कंप्यूटर (विज्ञापनानुसार)","पद/समूह-विशिष्ट तकनीकी विषय"],
      construction:"CGSSB (छत्तीसगढ़ कर्मचारी चयन मंडल) के लिए परीक्षा को समूह, पद और नवीनतम आधिकारिक विज्ञापन के अनुसार बनाएं. सामान्य भाग में छत्तीसगढ़ GK, संविधान, इतिहास, भूगोल, हिंदी, गणित और रीजनिंग रखें; तकनीकी भाग केवल चुने हुए पद/विषय के अनुरूप हो.",
      cautions:"CGSSB की हर भर्ती का एक जैसा पैटर्न न मानें. पद, समूह, शैक्षणिक स्तर और आधिकारिक syllabus उपलब्ध न हो तो तकनीकी weightage या exact प्रश्न-वितरण न गढ़ें."
    },
    cg_power: {
      evidence:"DEO-role-aligned; exact pattern and weightage require the relevant CSPDCL/CSPTCL/CSPGCL recruitment notification",
      difficulty:{moderate:45,hard:45,very_hard:10},
      sections:["सामान्य ज्ञान एवं छत्तीसगढ़ सामान्य ज्ञान","सामान्य हिंदी","अंकगणित एवं तार्किक क्षमता","कंप्यूटर ज्ञान एवं MS Office","डेटा एंट्री, कार्यालयी कार्य एवं अभिलेख प्रबंधन"],
      construction:"यह प्रोफाइल केवल छत्तीसगढ़ राज्य विद्युत कंपनी के Data Entry Operator (DEO) पद के लिए है. प्रश्नों में सामान्य जागरूकता, छत्तीसगढ़ GK, हिंदी व्याकरण/भाषा, बुनियादी अंकगणित, रीजनिंग, कंप्यूटर fundamentals, operating system, file management, keyboard shortcuts, word processing, spreadsheets, email/internet, data accuracy, records और office procedures शामिल करें. डेटा एंट्री अभ्यास में निर्देशानुसार text handling, accuracy और speed concepts पर आधारित प्रश्न दें. चुने हुए विषय और अध्याय से बाहर प्रश्न न बनाएं.",
      cautions:"AE/JE या Electrical/Mechanical technical trade के प्रश्न बिल्कुल न मिलाएं. DEO भर्ती का सटीक syllabus, typing/skill test, प्रश्न संख्या, समय और विषय-भार केवल संबंधित नवीनतम आधिकारिक भर्ती विज्ञापन से तय करें; बिना विज्ञापन के इन्हें निश्चित न बताएं."
    },
    cg_tet: {
      evidence:"official-CGTET-paper-and-notification-aligned",
      difficulty:{moderate:40,hard:45,very_hard:15},
      sections:["बाल विकास एवं शिक्षाशास्त्र","भाषा-I","भाषा-II","गणित एवं पर्यावरण अध्ययन (Paper I)","गणित-विज्ञान अथवा सामाजिक अध्ययन (Paper II)"],
      construction:"CG TET के लिए Paper I (कक्षा 1–5) और Paper II (कक्षा 6–8) अलग रखें. बाल विकास, समावेशी शिक्षा, सीखने-सिखाने की प्रक्रिया, भाषा शिक्षण, गणित/EVS या विज्ञान/सामाजिक अध्ययन में pedagogy सहित प्रश्न बनाएं. भाषा-I/II का चयन और प्रश्न उसी भाषा के अनुसार रखें.",
      cautions:"Paper I और Paper II के विषयों को आपस में न मिलाएं. नवीनतम CG TET notification के अनुसार भाषा, प्रश्न संख्या और संरचना सत्यापित करें."
    },
    ctet: {
      evidence:"official-ctet-information-bulletin-aligned",
      difficulty:{moderate:40,hard:45,very_hard:15},
      sections:["Child Development and Pedagogy","Language I","Language II","Mathematics and Environmental Studies (Paper I)","Mathematics & Science OR Social Studies/Social Science (Paper II)"],
      construction:"CTET Paper I (Classes I–V) और Paper II (Classes VI–VIII) को अलग-अलग रखें. प्रश्न NCERT-संबद्ध अवधारणाओं, बाल विकास, समावेशी कक्षा, learning pedagogy, भाषा शिक्षण और संबंधित विषय की pedagogy पर आधारित हों. चुने हुए पेपर और भाषा के अनुरूप ही प्रश्न दें.",
      cautions:"CTET को CG TET के साथ न मिलाएं. Paper II में Mathematics & Science तथा Social Studies/Social Science में से चुने गए विकल्प के अनुरूप प्रश्न बनाएं; नवीनतम CBSE bulletin से संरचना सत्यापित करें."
    },
    cg_police: {
      evidence:"official-recruitment-notification-required",
      difficulty:{moderate:35,hard:50,very_hard:15},
      sections:["छत्तीसगढ़ सामान्य ज्ञान","सामान्य ज्ञान","गणित","रीजनिंग","भर्ती-विज्ञापन में निर्दिष्ट अन्य विषय"],
      construction:"छत्तीसगढ़ पुलिस भर्ती: आधिकारिक भर्ती-विज्ञापन के अनुरूप सामान्य ज्ञान, राज्य GK, basic maths और reasoning. प्रश्न सीधे, तथ्यात्मक और भर्ती के निर्धारित स्तर के हों.",
      cautions:"आरक्षक/चालक/अन्य पदों की शर्तें अलग हो सकती हैं; पद और नवीनतम विज्ञापन के बिना exact section weightage न बताएं."
    }
  };
  function getRules(examKey, subjectKey, chapter, subtopic, count) {
    const p = profiles[examKey] || profiles.ssc_cgl;
    return {
      exam: examKey || "unspecified",
      evidence: p.evidence,
      difficulty: p.difficulty,
      sections: p.sections,
      construction: p.construction,
      cautions: p.cautions,
      scope: {subject:subjectKey || "", chapter:chapter || "", question_type:subtopic || ""},
      count: Number(count) || 10,
      hardRules:[
        "Generate exactly the requested number of distinct MCQs.",
        "Every question must test only the selected subject, chapter and question type.",
        "Use four plausible options, one unambiguously correct answer, and a Hindi explanation.",
        "Explain the concept first, then a short exam-appropriate solving method where useful.",
        "Do not invent PYQ provenance, dates, shift names, official weightage or latest-trend claims.",
        "If a fact is uncertain or time-sensitive, avoid it rather than fabricate an answer.",
        "Avoid duplicate stems, repeated option patterns and answer-position bias."
      ]
    };
  }
  window.EXAM_ASTRA_PATTERN_ENGINE = {version:"1.0.0",profiles,getRules};
})();