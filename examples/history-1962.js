(() => {
'use strict';
const {$,en,tr,labels}=Lab;if(en)document.title='Algeria 1962 | Mashhad';
const events=[
 ['19 MAR','مارس 19','تصريحات إيفيان','Évian declarations','إطار سياسي وقانوني','Political and legal framework','توثّق مجموعة معاهدات الأمم المتحدة الترتيبات والبيانات الناتجة عن محادثات إيفيان.','The UN Treaty Series records the arrangements and declarations from the Évian talks.'],
 ['1 JUL','جويلية 1','استفتاء تقرير المصير','Self-determination vote','دليل على التصويت','Evidence of the vote','أُجري الاستفتاء لتقرير مصير الجزائر في الأول من جويلية.','Algeria held its self-determination referendum on 1 July.'],
 ['3 JUL','جويلية 3','إعلان النتائج والاعتراف','Results and recognition','تبادل رسائل رسمي','Official exchange of letters','أُعلنت النتائج رسميًّا، ودخل تبادل رسائل الاعتراف ونقل سلطات السيادة حيز التنفيذ.','The results were announced, and the exchange of letters concerning recognition and transfer of sovereignty took effect.'],
 ['5 JUL','جويلية 5','عيد الاستقلال','Independence Day','ذاكرة وطنية','National commemoration','أُقرّ يوم الخامس من جويلية تاريخًا لاسترجاع السيادة الوطنية؛ وهو اليوم الذي تحتفل فيه الجزائر بعيد الاستقلال.','5 July was proclaimed the date of the restoration of national sovereignty and is celebrated as Independence Day.'],
 ['8 OCT','أكتوبر 8','عضوية الأمم المتحدة','United Nations membership','قرار الجمعية العامة','General Assembly resolution','قبول الجزائر عضوًا في الأمم المتحدة في 8 أكتوبر، بقرار الجمعية العامة رقم 1754.','The General Assembly admitted Algeria to UN membership on 8 October (Resolution 1754).']
];
const starts=[0,2,4,6,8],order=[3,1,2];
let player,time=0,sequence=[],active=false,complete,shownSequence='';
const strip=$('historyStrip'), board=$('board'), cardEls=[];
events.forEach((e,i)=>{
 const node=document.createElement('div');node.className='history-mark';node.innerHTML='<span class="date"></span><i></i><span></span>';
 node.children[0].textContent=tr(e[1],e[0]);node.children[2].textContent=['I','II','III','IV','V'][i];node.title=tr(e[2],e[3]);strip.append(node);
});
order.forEach(i=>{
 const e=events[i],btn=document.createElement('button');btn.className='evidence-card';btn.dataset.event=String(i);
 const marker=document.createElement('span');marker.className='number';
 const copy=document.createElement('span'),title=document.createElement('strong'),date=document.createElement('span');date.className='date';
 title.textContent=tr(e[2],e[3]);date.textContent=tr(e[1],e[0]);copy.append(title,date);btn.append(marker,copy);
 btn.onclick=()=>{if(!active||sequence.includes(i))return;
  if(i!==sequence.length+1){$('historyFeedback').textContent=tr('راجع تواريخ الأدلة وحاول مجددًا.','Check the evidence dates and try again.');$('historyFeedback').className='status-line warning';return;}
  sequence.push(i);$('historyFeedback').textContent=sequence.length===3?tr('صحيح! لكل تاريخ معنى مختلف.','Correct! Each date establishes a different event.'):tr('صحيح. ما الحدث التالي؟','Correct. What follows?');$('historyFeedback').className='status-line success';draw(time);if(sequence.length===3)complete?.();
 };$('evidenceCards').append(btn);cardEls.push(btn);
});
function draw(t){time=t;const i=t<2?0:t<4?1:t<6?2:t<8?3:4,e=events[i];
 $('stageTitle').textContent=tr('خط زمني · 1962','Chronology · 1962');$('stageBadge').textContent=tr(e[1],e[0]);$('docType').textContent=tr(e[4],e[5]);$('milestone').textContent=tr(e[2],e[3]);$('summary').textContent=tr(e[6],e[7]);Array.from(strip.children).forEach((x,j)=>x.dataset.active=String(j===i));
 board.hidden=!active&&sequence.length!==3;
 for(const btn of cardEls){const pos=sequence.indexOf(Number(btn.dataset.event));btn.dataset.used=String(pos>=0);btn.disabled=!active||pos>=0;btn.firstChild.textContent=pos>=0?String(pos+1):'•';}
 if(shownSequence!==sequence.join(',')){shownSequence=sequence.join(',');$('sequence').replaceChildren(...sequence.map((x,j)=>{let span=document.createElement('span');span.className='sequence-chip';span.textContent=(j+1)+' · '+tr(events[x][1],events[x][0]);return span;}));}
}
const checkpoints=[
 {at:2,kind:'interaction',prompt:tr('اقرأ البطاقات ثم رتّب أحداث جويلية الثلاثة.','Read the evidence cards and put the three July events in order.')},
 {at:6,kind:'response',prompt:tr('أي محطة ترتبط بتبادل الرسائل الرسميّ والاعتراف؟','Which milestone is established by the official exchange of letters?'),options:[tr('1 جويلية','1 July'),tr('3 جويلية','3 July'),tr('5 جويلية','5 July')],expectedIndex:1,explain:tr('أُجري الاستفتاء في الأول، وأُعلنت النتائج وتبادل الرسائل في الثالث، ويُحتفل بالاستقلال في الخامس.','The vote was on the first, the results and exchange of letters on the third, and Independence Day is celebrated on the fifth.')},
 {at:9,kind:'pause',prompt:tr('تأمّل الفرق بين الاستقلال وعضوية الأمم المتحدة.','Reflect on the distinction between independence and UN membership.')}
];
const scene={duration:10,draw,reset(){sequence=[];active=false;complete=null;$('historyFeedback').textContent='';draw(0);},beginInteraction(_,done){active=true;complete=done;draw(time);if(sequence.length===3)done();return()=>{active=false;complete=null;draw(time);};}};
player=Mashhad.mount($('stage'),scene,{mode:'animation',labels,guided:{pacing:'selfPaced',checkpoints}});window.historyPlayer=player;
})();
