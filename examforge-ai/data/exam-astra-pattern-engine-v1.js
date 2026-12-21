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
  const subjectConstruction = {
    maths: {
      cg:"छत्तीसगढ़ भर्ती के चुने हुए पद/परीक्षा के स्तर के अनुसार अंकगणित, संख्या-पद्धति, प्रतिशत, अनुपात, औसत, लाभ-हानि, ब्याज, समय-कार्य, चाल-दूरी, क्षेत्रमिति, बीजगणित और DI में से केवल अधिसूचना-संगत विषय लें. CGPSC aptitude और सामान्य भर्ती गणित को एक स्तर न मानें.",
      ssc:"SSC के चुने हुए CGL/CHSL/MTS/GD और Tier के अनुरूप arithmetic, algebra, geometry, mensuration, trigonometry, statistics/DI का स्तर रखें. CGL के उन्नत प्रश्न MTS/GD में न डालें."
    },
    reasoning: {
      cg:"चयनित CG परीक्षा के अनुरूप analogy, classification, series, coding, direction, blood relation, ranking, syllogism, statement, arrangement और analytical ability; केवल पाठ्यक्रम-संगत प्रकार.",
      ssc:"SSC के चुने हुए exam/tier के अनुरूप verbal और non-verbal reasoning, analogy, series, coding, classification, Venn, paper folding, embedded figures, syllogism और critical thinking."
    },
    english: {
      cg:"केवल उस CG भर्ती के syllabus के अनुसार grammar, vocabulary, comprehension, sentence correction, usage और functional English; यदि परीक्षा में English नहीं है तो अनावश्यक English section न जोड़ें.",
      ssc:"SSC शैली के error spotting, fill blanks, synonyms-antonyms, spelling, idioms, one-word substitution, voice, narration, sentence improvement/order, cloze और comprehension; exam-specific level रखें."
    },
    hindi: {
      cg:"CG भर्ती के अनुरूप व्याकरण, शब्द-ज्ञान, वाक्य-शुद्धि, संधि-समास, उपसर्ग-प्रत्यय, मुहावरे-लोकोक्तियाँ, बोध और जहाँ लागू हो छत्तीसगढ़ी भाषा/साहित्य; notification से बाहर साहित्यिक गहराई न जोड़ें.",
      ssc:"SSC में हिंदी तभी रखें जब चुने हुए exam/language option में लागू हो; GD जैसे विकल्पों में निर्धारित हिंदी स्तर रखें. CG-विशिष्ट साहित्य या स्थानीय तथ्य न मिलाएं."
    },
    computer: {
      cg:"पद-विशिष्ट कंप्यूटर स्तर: DEO में computer fundamentals, OS, file management, keyboard shortcuts, Word, Excel, email, internet, data accuracy और office procedures; अन्य CG पदों में केवल विज्ञापन-संगत कंप्यूटर ज्ञान.",
      ssc:"SSC में कंप्यूटर ज्ञान केवल उस परीक्षा/tier/post में जहाँ निर्धारित हो; CHSL/CGL के लागू computer module और qualifying nature को ध्यान में रखें. बिना आवश्यकता कंप्यूटर को सभी SSC परीक्षाओं का समान अनिवार्य section न बनाएं."
    },
    science: {
      cg:"CG परीक्षा के स्तर के अनुसार Physics, Chemistry, Biology और दैनिक जीवन/पर्यावरण के तथ्यात्मक प्रश्न; CGPSC और 10वीं-स्तर की भर्ती में कठिनाई अलग रखें.",
      ssc:"SSC CGL/CHSL/MTS/GD के निर्धारित General Awareness स्तर पर सामान्य विज्ञान; MTS/GD में बुनियादी school-level, CGL/CHSL में संबंधित syllabus के अनुरूप."
    },
    gk: {
      cg:"भारत सामान्य अध्ययन और छत्तीसगढ़ सामान्य ज्ञान को परीक्षा के syllabus के अनुसार अलग-अलग रखें; CG इतिहास, भूगोल, जनजाति, संस्कृति, अर्थव्यवस्था, प्रशासन, योजनाएँ और राज्य करेंट अफेयर्स का उपयुक्त अनुपात केवल आधिकारिक syllabus से तय करें.",
      ssc:"भारत एवं पड़ोसी देशों का इतिहास, संस्कृति, भूगोल, अर्थव्यवस्था, polity, सामान्य विज्ञान, वैज्ञानिक अनुसंधान और current affairs; छत्तीसगढ़-विशिष्ट प्रश्न तभी जब प्रश्न का विषय/स्रोत स्वाभाविक रूप से माँगे, अलग CG section न थोपें."
    }
  };
  const formatStrategy = {
    cg_state: {
      statement:"CGPSC Prelims के लिए कथन 1/2/3, सही/गलत कथन, कूट (केवल सही संयोजन), सही युग्म, कालक्रम, कारण-परिणाम और अवधारणा-आधारित प्रश्नों को पर्याप्त प्राथमिकता दें. सीधे तथ्यात्मक प्रश्न भी रखें; किसी भी एक format को हर विषय पर जबरन न थोपें.",
      mix:{statement_based:33,direct_or_concept:33,matching_sequence_or_application:34},
      subjectNotes:"पूरे CGPSC टेस्ट में कुल प्रश्नों का 50% कथन-आधारित/कूट-आधारित और 50% गैर-कथन आधारित रखें. CG GK तथा छत्तीसगढ़ इतिहास, भूगोल, जनजाति, लोककला-संस्कृति, अर्थव्यवस्था, प्रशासन, योजनाएँ और राज्य करेंट अफेयर्स में कथन 1/2/3, J-K-L-M कूट, सही युग्म, मिलान और कालक्रम शामिल करें. भारत सामान्य अध्ययन के इतिहास, भूगोल, polity, economy, science और environment में भी यही 50:50 अनुपात विषयानुसार रखें. गणित और aptitude में statement-style तभी रखें जब विषय के अनुकूल हो; बाकी में गणना, DI, तर्क और puzzle रखें."
    },
    cg_recruitment: {
      statement:"CG भर्ती/व्यापम/CGSSB के लिए संबंधित 2025-26 भर्ती के उपलब्ध वास्तविक पेपर और अधिसूचना से format चुनें. जहाँ पेपर में कथन-आधारित या J-K-L-M कूट प्रश्न दिखें, उसी विषय में ऐसे प्रश्न शामिल करें; वन-लाइनर, सीधे MCQ और application प्रश्न पूरी तरह बंद न करें.",
      mix:{statement_based:33,direct_or_concept:33,matching_sequence_or_application:34},
      subjectNotes:"हर CG भर्ती/CGSSB/व्यापम/DEO/Police/TET टेस्ट में कुल प्रश्नों का 50% कथन-आधारित/कूट-आधारित और 50% गैर-कथन आधारित रखें, बशर्ते चुने हुए पद के syllabus में संबंधित विषय शामिल हो. CG GK तथा भारत सामान्य अध्ययन के इतिहास, भूगोल, polity, economy, science, environment, छत्तीसगढ़ इतिहास, भूगोल, जनजाति, संस्कृति, प्रशासन और योजनाओं में कथन 1/2/3, J-K-L-M कूट, सही युग्म, मिलान और कालक्रम शामिल करें. गणित में गणना, reasoning में series/arrangement/coding/puzzle, भाषा में grammar usage, कंप्यूटर में application और concept रखें. DEO/Police/TET जैसे पदों का अलग syllabus और subject scope सुरक्षित रखें."
    },
    ssc: {
      statement:"SSC 2025-26 के चुने हुए exam और tier की प्रश्न-शैली का पालन करें. कुल टेस्ट में लगभग 33% कथन-आधारित प्रश्न केवल Statement 1/2/3 वाले प्रारूप में रखें; J-K-L-M coded-combination format न दें. शेष लगभग 33% सीधे/कॉन्सेप्ट MCQ और 34% matching, sequence, application, calculation या comprehension आधारित प्रश्न रखें. गणित, रीजनिंग, English और GA में चुने हुए SSC पेपर के स्वाभाविक प्रारूप को प्राथमिकता दें.",
      mix:{statement_based_three_statements:33,direct_or_concept:33,matching_sequence_or_application:34},
      subjectNotes:"CGL, CHSL, MTS, GD के स्तर और लागू sections अलग रखें. SSC में Statement 1/2/3 का अर्थ स्पष्ट कथनों की सत्यता/सही संयोजन जाँचना है; J-K-L-M कूट न बनाएं. Tier-II modules, sectional timing और negative marking केवल संबंधित नवीनतम official notice से लें."
    },
    railway: {
      statement:"Railway NTPC/Group D/ALP में कुल टेस्ट के लगभग 33% प्रश्न Statement 1/2/3 आधारित रखें; J-K-L-M coded-combination format न दें. लगभग 33% सीधे/कॉन्सेप्ट MCQ और 34% matching, sequence, application, calculation या comprehension आधारित प्रश्न रखें. CBT stage और पद/ट्रेड के syllabus के अनुसार प्रश्न चुनें.",
      mix:{statement_based_three_statements:33,direct_or_concept:33,matching_sequence_or_application:34},
      subjectNotes:"Railway में कथन आधारित प्रश्न केवल स्पष्ट Statement 1/2/3 format में हों; J-K-L-M कूट नहीं. गणित में calculation, reasoning में series/coding/puzzle, GA/Science में factual और concept questions, तथा matching/sequence/application को विषयानुसार रखें. NTPC, Group D और ALP के स्तर अलग रखें."
    },
  };

  // Full-paper blueprints. Notification-specific recruitments remain marked dynamic.
  const paperPatterns = {
    ssc_gd:{stage:"CBT",papers:[{name:"Computer Based Examination",questions:80,marks:160,minutes:60,negative:0.5,sections:[["General Intelligence & Reasoning",20],["General Knowledge & General Awareness",20],["Elementary Mathematics",20],["English/Hindi",20]]}]},
    ssc_cgl:{stage:"Tier-I",papers:[{name:"Tier-I",questions:100,marks:200,minutes:60,negative:0.5,sections:[["General Intelligence & Reasoning",25],["General Awareness",25],["Quantitative Aptitude",25],["English Comprehension",25]]},{name:"Tier-II Paper-I",questions:130,marks:390,minutes:135,negative:null,sections:[["Mathematical Abilities",30],["Reasoning & General Intelligence",30],["English Language & Comprehension",45],["General Awareness",25]]}]},
    ssc_chsl:{stage:"Tier-I",papers:[{name:"Tier-I",questions:100,marks:200,minutes:60,negative:0.5,sections:[["English Language",25],["General Intelligence",25],["Quantitative Aptitude",25],["General Awareness",25]]}]},
    ssc_mts:{stage:"Session-I + Session-II",papers:[{name:"Session-I",questions:40,marks:120,minutes:45,negative:0,sections:[["Numerical and Mathematical Ability",20],["Reasoning Ability and Problem Solving",20]]},{name:"Session-II",questions:50,marks:150,minutes:45,negative:1,sections:[["General Awareness",25],["English Language and Comprehension",25]]}]},
    rrb_ntpc:{stage:"CBT-1",papers:[{name:"CBT-1",questions:100,marks:100,minutes:90,negative:1/3,sections:[["General Awareness",40],["Mathematics",30],["General Intelligence & Reasoning",30]]},{name:"CBT-2",questions:120,marks:120,minutes:90,negative:1/3,sections:[["General Awareness",50],["Mathematics",35],["General Intelligence & Reasoning",35]]}]},
    rrb_group_d:{stage:"CBT",papers:[{name:"CBT",questions:100,marks:100,minutes:90,negative:1/3,sections:[["General Science",25],["Mathematics",25],["General Intelligence & Reasoning",30],["General Awareness & Current Affairs",20]]}]},
    rrb_alp:{stage:"CBT-1",papers:[{name:"CBT-1",questions:75,marks:75,minutes:60,negative:1/3,sections:[["Mathematics",20],["Mental Ability",25],["General Science",20],["General Awareness",10]]},{name:"CBT-2 Part-A",questions:100,marks:100,minutes:90,negative:1/3,sections:[["Mathematics",25],["General Intelligence & Reasoning",25],["Basic Science & Engineering",40],["General Awareness",10]]}]},
    cg_state:{stage:"Prelims",papers:[{name:"Prelims Paper-I General Studies",questions:100,marks:200,minutes:120,negative:2/3,sections:[["India General Studies",50],["Chhattisgarh General Knowledge",50]]},{name:"Prelims Paper-II Aptitude (Qualifying)",questions:100,marks:200,minutes:120,negative:2/3,sections:[["Reasoning, Aptitude, Numeracy, Hindi & Chhattisgarhi",100]]}]},
    cg_tet:{stage:"Paper-I / Paper-II",papers:[{name:"Paper-I (Classes I-V)",questions:150,marks:150,minutes:150,negative:0,sections:[["Child Development & Pedagogy",30],["Language-I",30],["Language-II",30],["Mathematics",30],["Environmental Studies",30]]},{name:"Paper-II (Classes VI-VIII)",questions:150,marks:150,minutes:150,negative:0,sections:[["Child Development & Pedagogy",30],["Language-I",30],["Language-II",30],["Mathematics & Science OR Social Studies",60]]}]},
    ctet:{stage:"Paper-I / Paper-II",papers:[{name:"Paper-I (Classes I-V)",questions:150,marks:150,minutes:150,negative:0,sections:[["Child Development & Pedagogy",30],["Language-I",30],["Language-II",30],["Mathematics",30],["Environmental Studies",30]]},{name:"Paper-II (Classes VI-VIII)",questions:150,marks:150,minutes:150,negative:0,sections:[["Child Development & Pedagogy",30],["Language-I",30],["Language-II",30],["Mathematics & Science OR Social Studies",60]]}]}
  };
  function getPaperPattern(examKey, paperIndex) {
    const p = paperPatterns[examKey];
    if (!p) return {available:false,stage:"Notification-specific",message:"इस परीक्षा का पेपर पैटर्न पद/भर्ती की नवीनतम अधिसूचना के अनुसार तय होगा; कोई काल्पनिक फुल मार्क्स लागू नहीं होंगे."};
    const index = Number.isInteger(Number(paperIndex)) ? Number(paperIndex) : 0;
    const paper = p.papers[Math.min(Math.max(index,0),p.papers.length-1)];
    return {available:true,stage:p.stage,paper,allPapers:p.papers};
  }
  function getFormatStrategy(examKey) {
    if (examKey === "cg_state") return formatStrategy.cg_state;
    if (["cg_vyapam","cg_ssb","cg_power","cg_tet","cg_police"].includes(examKey)) return formatStrategy.cg_recruitment;
    if (String(examKey || "").startsWith("ssc_")) return formatStrategy.ssc;
    if (["rrb_ntpc","rrb_group_d","rrb_alp"].includes(examKey)) return formatStrategy.railway;
    return null;
  }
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
      subject_construction: (() => {
        const key = String(subjectKey || "").toLowerCase();
        const bucket = /math|गणित|quant/.test(key) ? "maths"
          : /reason|रीजन|तर्क/.test(key) ? "reasoning"
          : /english|अंग्रेजी/.test(key) ? "english"
          : /hindi|हिंदी|हिन्दी/.test(key) ? "hindi"
          : /computer|कंप्यूटर/.test(key) ? "computer"
          : /science|विज्ञान|physics|chemistry|biology/.test(key) ? "science"
          : /gk|general|सामान्य|cg|छत्तीसगढ़/.test(key) ? "gk" : "";
        const region = String(examKey || "").startsWith("ssc_") ? "ssc" : (String(examKey || "").startsWith("cg_") ? "cg" : "");
        return bucket && region ? (subjectConstruction[bucket]?.[region] || "") : "";
      })(),
      exam_isolation: String(examKey || "").startsWith("ssc_")
        ? "STRICT SSC ISOLATION: follow only the selected SSC exam and tier syllabus, question style, difficulty and section rules. Never import CG exam pattern, CG-specific GK weighting, CG recruitment subjects or state-book assumptions."
        : String(examKey || "").startsWith("cg_")
          ? "STRICT CHHATTISGARH EXAM ISOLATION: follow only the selected CG exam/post and its latest notification. Tailor every included subject—maths, reasoning, Hindi, English, computer, science, India GK and CG GK—to that exam. Never copy SSC section mix, difficulty or question templates by default. Do not assume every CG exam has every subject."
          : "STRICT SELECTED-EXAM ISOLATION: follow only the selected exam's official syllabus, stage, post and language options. Do not import SSC or Chhattisgarh-specific patterns unless they belong to the selected exam.",
      question_format_strategy: getFormatStrategy(examKey),
      count: Number(count) || 10,
      hardRules:[
        "Generate exactly the requested number of distinct MCQs.",
        "Every question must test only the selected subject, chapter and question type.",
        "Use four plausible options, one unambiguously correct answer, and a Hindi explanation.",
        "Explain the concept first, then a short exam-appropriate solving method where useful.",
        "Do not invent PYQ provenance, dates, shift names, official weightage or latest-trend claims.",
        "If a fact is uncertain or time-sensitive, avoid it rather than fabricate an answer.",
        "Avoid duplicate stems, repeated option patterns and answer-position bias.",
        "For CG exams, use an approximately one-third/one-third/one-third test-level mix: 33% statement-based, 33% direct or concept MCQs, and 34% matching, sequence, application or skill questions. Keep J-K-L-M coded combinations only in suitable CG exam formats. For SSC and Railway, statement-based questions must use Statement 1/2/3 style only; do not generate J-K-L-M coded combinations.",
        "Apply question_format_strategy when present; use its format mix as an adaptive design guide, not a claim of exact official weightage.",
        "For statement/code questions, define each statement clearly and ensure the keyed combination matches the truth values; do not create ambiguous J/K/L/M codes.",
        "Use coded statement formats only when appropriate to the selected exam, subject and observed paper style; never force them into every question.",
        "Use current 2025-26 paper patterns only when supported by actual accessible papers or reliable analysis; label unverified trend assumptions as practice design, not confirmed frequency."
      ]
    };
  }
  window.EXAM_ASTRA_PATTERN_ENGINE = {version:"1.1.0",profiles,getRules,paperPatterns,getPaperPattern};
})();