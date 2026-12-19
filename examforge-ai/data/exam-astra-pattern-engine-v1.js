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