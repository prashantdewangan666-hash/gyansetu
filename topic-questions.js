/* GYANSETU topic-wise question generator. Produces deterministic, topic-scoped practice sets. */
(function(){
"use strict";
const norm=s=>String(s||"").toLocaleLowerCase("hi").replace(/[\s।:—–-]+/g,"");
const make=(q,o,a,e)=>({q,o,a,e});
function math(topic){
 const t=norm(topic),out=[];
 const isPercent=/प्रतिशत/.test(t),isProfit=/लाभ|हानि|छूट|बट्टा/.test(t),isAverage=/औसत/.test(t),isInterest=/ब्याज/.test(t),isRatio=/अनुपात|समानुपात|मिश्रण|साझेदारी/.test(t),isSpeed=/चाल|दूरी|रेलगाड़ी|नाव/.test(t),isWork=/कार्य|टंकी|मजदूरी/.test(t);
 for(let i=1;i<=50;i++){
  let a=11+i*3,b=5+(i%9),q,ans,unit="";
  if(isPercent){let p=[5,10,12,15,20,25,30,40,50][i%9],n=(10+i)*20;ans=n*p/100;q=n+" का "+p+"% कितना है?";}
  else if(isProfit){let cp=100+i*20,p=[5,10,12,15,20,25][i%6];ans=Math.round(cp*(100+p)/100);q="किसी वस्तु का क्रय मूल्य ₹"+cp+" है। "+p+"% लाभ पर विक्रय मूल्य कितना होगा?";unit="₹";}
  else if(isAverage){let n=3+(i%5),base=10+i;ans=base+Math.floor((i%7)/2);q=n+" संख्याओं का औसत "+(base+Math.floor((i%7)/2))+" है। उनका कुल योग कितना होगा?";ans=n*(base+Math.floor((i%7)/2));}
  else if(isInterest){let principal=500+i*50,rate=[4,5,6,8,10][i%5],years=1+(i%4);ans=Math.round(principal*rate*years/100);q="₹"+principal+" पर "+rate+"% वार्षिक दर से "+years+" वर्ष का साधारण ब्याज कितना होगा?";}
  else if(isRatio){let x=2+(i%7),y=3+(i%5),sum=(x+y)*(4+i);ans=x*(4+i);q=x+":"+y+" के अनुपात में कुल "+((x+y)*(4+i))+" बाँटने पर पहला भाग कितना होगा?";}
  else if(isSpeed){let speed=20+i*2,time=1+(i%5);ans=speed*time;q="एक वाहन "+speed+" किमी/घंटा की चाल से "+time+" घंटे चलता है। दूरी कितनी होगी?";unit=" किमी";}
  else if(isWork){let days=2+(i%8),workers=2+(i%5);ans=days*workers;q=workers+" व्यक्ति किसी काम को "+days+" दिनों में करते हैं। कुल व्यक्ति-दिन कितने होंगे?";}
  else {let x=12+i*4,y=3+(i%8);ans=x+y;q=x+" + "+y+" का मान क्या है?";}
  const opts=[ans+1,ans-1,ans,ans+2].map(String);const correct=2;
  out.push(make(q,opts,correct,(isPercent?"प्रतिशत = संख्या × दर ÷ 100।":isProfit?"लाभ पर विक्रय मूल्य = क्रय मूल्य × (100 + लाभ%) ÷ 100।":isAverage?"औसत = कुल योग ÷ संख्याओं की संख्या।":isInterest?"साधारण ब्याज = मूलधन × दर × समय ÷ 100।":isRatio?"अनुपात के कुल भागों से एक भाग निकालकर आवश्यक भाग से गुणा करें।":isSpeed?"दूरी = चाल × समय।":isWork?"कुल व्यक्ति-दिन = व्यक्तियों की संख्या × दिन।":"दिए गए गणितीय मानों को जोड़ें।")+" सही उत्तर: "+ans+unit));
 }
 return out;
}
function reasoning(topic){
 const t=norm(topic),out=[];
 for(let i=1;i<=50;i++){
  let q,ans,exp;
  if(/कोडिंग|डिकोडिंग/.test(t)){let word=["CAT","DOG","SUN","PEN","BOOK"][i%5],shift=1+i%3,code=word.split("").map(c=>String.fromCharCode(65+(c.charCodeAt(0)-65+shift)%26)).join("");q="यदि प्रत्येक अक्षर को वर्णमाला में "+shift+" स्थान आगे लिखें, तो "+word+" का कोड क्या होगा?";ans=code;exp="प्रत्येक अक्षर को "+shift+" स्थान आगे बढ़ाया गया है।";}
  else if(/दिशा/.test(t)){let n=10+i*2;q="एक व्यक्ति "+n+" मीटर उत्तर जाता है, फिर "+(n/2)+" मीटर दक्षिण। प्रारंभिक बिंदु से वह कहाँ है?";ans=(n/2)+" मीटर उत्तर";exp="उत्तर और दक्षिण की दूरी घटाएँ: "+n+" − "+(n/2)+" = "+(n/2)+" मीटर उत्तर।";}
  else if(/रक्त संबंध/.test(t)){q="रीना, मोहन की बहन है। मोहन, सीमा का पुत्र है। रीना का सीमा से क्या संबंध है?";ans="पुत्री";exp="मोहन सीमा का पुत्र है और रीना उसकी बहन है, इसलिए रीना सीमा की पुत्री है।";}
  else if(/वर्गीकरण|असंगत/.test(t)){q="निम्न में से अलग चुनें: "+["त्रिभुज, वर्ग, पंचभुज, घन"][0];ans="घन";exp="घन त्रि-आयामी ठोस आकृति है; अन्य समतलीय आकृतियाँ हैं।";}
  else {let start=2+i,step=2+(i%7),seq=[start,start+step,start+2*step,start+3*step];q="श्रृंखला में अगली संख्या ज्ञात करें: "+seq.join(", ")+", ?";ans=String(start+4*step);exp="प्रत्येक पद में "+step+" जोड़ा गया है।";}
  const wrong1=String(Number(ans)+1),wrong2=String(Number(ans)+2),wrong3=String(Number(ans)-1);
  const opts=typeof ans==="string"&&isNaN(Number(ans))?[ans,ans+"X",ans+"Y",ans+"Z"]:[wrong1,wrong2,ans,wrong3];
  out.push(make(q,opts,2,exp+" सही उत्तर: "+ans));
 }
 return out;
}
window.GYANSETU_TOPIC_QUESTIONS={
 generate(subject,topic){const s=norm(subject);if(/गणित|math/.test(s))return math(topic);if(/रीज़निंग|reasoning/.test(s))return reasoning(topic);return [];},
 version:"1.0.0"
};
})();