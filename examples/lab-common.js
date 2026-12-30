/* Shared language and native player labels for authored labs. */
window.Lab = (() => {
 const $ = id=>document.getElementById(id);
 const en=new URLSearchParams(location.search).get('lang')==='en';
 const tr = (ar,english)=>en?english:ar;
 if(en){
 document.documentElement.lang='en';document.documentElement.dir='ltr';
 document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset.en);
 $('language').textContent='العربية';$('language').lang='ar';$('language').href=location.pathname;
 $('gallery').href='../?lang=en#examples';
 }else $('language').href=location.pathname+'?lang=en';
 const labels=en?{}:{play:'تشغيل',pause:'إيقاف مؤقت',reset:'إعادة التجربة',fullscreen:'ملء الشاشة',exitFullscreen:'خروج من ملء الشاشة',seek:'الزمن',motion:'الحركة',controls:'أدوات التشغيل',motionAuto:'تلقائية',motionSmooth:'سلسة',motionReduced:'مخفّضة',continue:'متابعة',submit:'إجابة',retry:'حاول مجددًا',reveal:'إظهار الإجابة',checkpointOf:'مرحلة {current} من {total}',options:'خيارات الإجابة',answer:'الإجابة: {answer}',revealed:'تم إظهار الإجابة',task:'أكمل المهمة في المشهد',optional:'اختياري',correct:'إجابة صحيحة',incorrect:'حاول مرة أخرى'};
 const fmt=(n,d=2)=>(Math.abs(n)<.5*10**(-d)?0:n).toFixed(d);
 return {$,en,tr,labels,fmt};
})();
