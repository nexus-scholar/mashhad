(() => {
'use strict';
const {$,en,tr,labels}=Lab;if(en)document.title='Two tenses, one story | Mashhad';
let time=0,slot=0,forms=['',''],active=false,complete=null,lastSentence=null;
const sentences=[
 {before:'Lina ',after:' un roman quand la lumière ',last:'.',opts:['lisait','a lu'],correct:0,clue:tr('اختر الزمن الذي يصف النشاط المستمر في الخلفية.','Choose the form for what was in progress in the background.'),why:tr('صحيح! القراءة مستمرة عندما يقع الحدث الآخر.','Correct. The reading is already under way when the other event occurs.')},
 {opts:["s'éteignait","s'est éteinte"],correct:1,clue:tr('اختر الزمن الذي يقدّم الحدث المكتمل في تلك اللحظة.','Choose the form for the completed event at that moment.'),why:tr('صحيح! انطفاء الضوء يغيّر مسار القصة.','Correct. The lights going out advances the story.')}
];
function sentence(){const next=forms.join('|');if(next===lastSentence)return;lastSentence=next;let el=$('sentence');el.replaceChildren();let a=document.createTextNode(sentences[0].before),b=document.createTextNode(sentences[0].after),c=document.createTextNode(sentences[0].last);function span(v){let x=document.createElement('span');x.className=v?'filled':'slot';x.textContent=v||'_______';return x;}el.append(a,span(forms[0]),b,span(forms[1]),c);}
function choices(){const el=$('verbOptions');el.replaceChildren();if(!active)return;sentences[slot].opts.forEach((opt,i)=>{const btn=document.createElement('button');btn.textContent=opt;btn.type='button';btn.dataset.choice=String(i);btn.setAttribute('aria-pressed',String(forms[slot]===opt));btn.onclick=()=>{
  if(i!==sentences[slot].correct){$('grammarFeedback').textContent=tr('راجع سياق المشهد: هل تصف الخلفية أم الحدث الذي وقع؟','Look at the scene: are you describing the background or reporting the event?');$('grammarFeedback').className='status-line warning';return;}
  forms[slot]=opt;$('grammarFeedback').textContent=sentences[slot].why;$('grammarFeedback').className='status-line success';sentence();choices();complete?.();
};el.append(btn);});}
function draw(t){time=t;const event=t>=4.5;$('stageTitle').textContent=event?tr('ثم انطفأ الضوء','Then the lights went out'):tr('كان كلّ شيء هادئًا','Everything was quiet');$('stageBadge').textContent=event?'ÉVÉNEMENT':'ARRIÈRE-PLAN';$('storyArt').dataset.phase=event?'event':'background';$('dim').setAttribute('opacity',event?'.50':'0');$('lightGlow').setAttribute('opacity',event?'0':'1');$('eventSpark').style.opacity=event&&t<5.6?'1':'0';$('storyCursor').style.left=(8+Math.min(t/9,1)*84)+'%';$('storyPrompt').textContent=active?sentences[slot].clue:tr('شغّل المشهد وراقب ما يتغيّر في القصة.','Play the scene and observe what changes in the story.');sentence();}
const checkpoints=[
 {at:2,kind:'interaction',prompt:tr('أكمل أول جزء من الجملة بوصف الخلفية.','Complete the first part of the sentence with the background action.')},
 {at:5,kind:'interaction',prompt:tr('أكمل الجزء الثاني لتروي الحدث المكتمل.','Complete the second part to report the completed event.')},
 {at:8,kind:'response',prompt:tr('في سياق هذه القصة الجديدة، أي تركيب يصف الخلفية ثم الحدث المكتمل؟','In this new story, which sentence describes the background followed by a completed event?'),options:["Nous regardions le ciel quand un oiseau est passé.","Nous avons regardé le ciel quand un oiseau passait."],expectedIndex:0,explain:tr('في هذا السياق، المراقبة هي الخلفية الجارية، ومرور الطائر هو الحدث المكتمل. الجملة الأخرى قد تناسب سياقًا مختلفًا.','In this context, watching is the ongoing background and the bird passing is the completed event. The other sentence could suit a different context.') }
];
const scene={duration:9,draw,reset(){forms=['',''];active=false;slot=0;complete=null;$('grammarFeedback').textContent='';choices();draw(0);},beginInteraction(cp,done){slot=cp.at===2?0:1;active=true;complete=done;$('grammarFeedback').textContent='';choices();draw(time);if(forms[slot])done();return()=>{active=false;complete=null;choices();draw(time);};}};
window.frenchPlayer=Mashhad.mount($('stage'),scene,{mode:'animation',labels,guided:{pacing:'selfPaced',checkpoints}});
})();
