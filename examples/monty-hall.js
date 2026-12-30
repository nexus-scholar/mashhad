(() => {
'use strict';
const {$,en,tr,labels,fmt}=Lab;
if(en)document.title='Monty Hall Lab | Mashhad';
const D=9,SEED=206713,buttons=[...document.querySelectorAll('[data-door]')];
let player,time=0,prize,selected=null,revealed=null,choice=null,finalDoor=null,interaction=null,done=null,round=0,gameSeed=SEED,batchSeed=SEED,total=0,stayWins=0,switchWins=0;
function rng(seed){
 let s=seed>>>0;
 return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296;};
}
let gameRandom=rng(gameSeed),batchRandom=rng(batchSeed);
const doorLabel=n=>tr('الباب '+(n+1),'Door '+(n+1));
function sample(random){return Math.floor(random()*3);}
function host(pick,car,random){
 const eligible=[0,1,2].filter(i=>i!==pick&&i!==car);
 return eligible[Math.floor(random()*eligible.length)];
}
function alternate(pick,open){return [0,1,2].find(i=>i!==pick&&i!==open);}
const shut='<rect x="19" y="7" width="82" height="143" rx="5" fill="#10283a" stroke="#8ba8b8" stroke-width="3"/><rect x="27" y="15" width="66" height="127" rx="3" fill="#39617a" stroke="#b1c8d4" stroke-width="2"/><rect x="35" y="24" width="50" height="47" rx="4" fill="#2f526c" stroke="#6b8fa5"/><rect x="35" y="83" width="50" height="50" rx="4" fill="#2f526c" stroke="#6b8fa5"/><circle cx="82" cy="77" r="4.5" fill="#f5bf68"/>';
const frame='<rect x="19" y="7" width="82" height="143" rx="5" fill="#10283a" stroke="#71e1cb" stroke-width="3"/><path d="M19 10L5 23V136L19 149" fill="#31586d" stroke="#71e1cb" stroke-width="2"/><path d="M29 137H93" stroke="#42677a" stroke-width="2"/>';
const goat='<g transform="translate(2 14)"><path d="M35 90Q28 66 43 51Q50 45 58 53L73 62Q86 63 90 74L84 83L75 81L74 107H65L63 90H50L49 107H40L39 90Z" fill="#e5e5cf" stroke="#a7b6a7" stroke-width="2" stroke-linejoin="round"/><path d="M41 55L29 40L32 61M52 52L52 38L62 54" fill="#d9b675" stroke="#dac59b" stroke-width="3" stroke-linejoin="round"/><circle cx="63" cy="63" r="2.7" fill="#172e40"/><path d="M79 80L76 92L72 83" fill="#d9c6ad"/></g>';
const car='<g transform="translate(0 21)"><path d="M29 88L34 76L46 66H75L86 77L96 83V99H26V91Z" fill="#eab253" stroke="#fff1ac" stroke-width="2" stroke-linejoin="round"/><path d="M42 77L49 70H72L79 77Z" fill="#245169" stroke="#e8d5a7"/><circle cx="40" cy="100" r="8" fill="#142a39" stroke="#dce9e9" stroke-width="2"/><circle cx="82" cy="100" r="8" fill="#142a39" stroke="#dce9e9" stroke-width="2"/><path d="M90 86H96" stroke="#fff4d1" stroke-width="4"/></g>';
function renderDoor(btn,i,open,active){
 const chosen=i===selected, final=i===finalDoor;
 btn.dataset.open=String(open);btn.setAttribute('aria-pressed',String(active?chosen:final||chosen&&finalDoor===null));btn.disabled=!active;
 const svg=btn.querySelector('svg');
 const art=open?frame+(i===prize?car:goat):shut;
 if(svg.dataset.art!==art){svg.innerHTML=art;svg.dataset.art=art;}
 const role=open?(i===prize?tr('سيارة','Car'):tr('ماعز','Goat'))+(final?tr(' · اختيارك',' · Your choice'):''):final?tr('الاختيار النهائي','Final choice'):chosen?tr('اختيارك الأول','First choice'):tr('مغلق','Closed');
 btn.querySelector('.role').textContent=role;btn.setAttribute('aria-label',doorLabel(i)+' — '+role);
}
function setText(el,text){if(el.textContent!==text)el.textContent=text;}
function draw(t){
 time=t;
 const isReveal=t>=2&&selected!==null&&revealed!==null,hasChoice=t>=4&&isReveal&&choice!==null,outcome=t>=6&&hasChoice;
 const active=interaction==='choose'&&selected===null,decisionActive=interaction==='decide'&&choice===null&&isReveal;
 const stage=t<2?1:t<4?2:t<6?3:4;
 setText($('stageBadge'),tr('المرحلة '+stage+' من 4','STEP '+stage+' / 4'));
 setText($('stageTitle'),t<2?tr('اختر بابًا','Choose a door'):t<4?tr('المقدّم يكشف ماعزًا','The host reveals a goat'):t<6?tr('هل تغيّر اختيارك؟','Would you switch?'):tr('النتيجة','The outcome'));
 for(let i=0;i<3;i++)renderDoor(buttons[i],i,outcome||isReveal&&i===revealed,active);
 $('choices').hidden=!(t>=4&&t<6&&isReveal);
 $('stay').disabled=!decisionActive;$('change').disabled=!decisionActive;$('stay').setAttribute('aria-pressed',String(choice==='stay'));$('change').setAttribute('aria-pressed',String(choice==='switch'));
 setText($('hostNote'),outcome?tr('كان موقع الجائزة خلف '+doorLabel(prize)+'.','The prize was behind '+doorLabel(prize)+'.'):t<1?tr('اضغط تشغيل لبدء الجولة.','Press Play to start the round.'):t<2?selected===null?tr('اختر أحد الأبواب الثلاثة.','Pick one of the three doors.'):tr('اخترت '+doorLabel(selected)+'؛ سيكشف المقدّم أحد البابين الآخرين.','You chose '+doorLabel(selected)+'. The host will open one of the other doors.'):isReveal?tr('فتح المقدّم '+doorLabel(revealed)+'، وترك بابًا آخر مغلقًا.','The host opened '+doorLabel(revealed)+' and left the other door closed.'):tr('عُد إلى الخطوة الأولى لاختيار باب.','Return to the first step to choose a door.'));
 setText($('decision'),outcome?finalDoor===prize?tr('فزت بالسيارة!','You won the car!'):tr('لم تفز هذه المرّة.','No car this time.'):hasChoice?tr('اختيارك النهائي: '+doorLabel(finalDoor),'Your final choice: '+doorLabel(finalDoor)):'');
 $('startRound').hidden=t>0;$('nextRound').hidden=!outcome;
}
function reset(){time=0;selected=null;revealed=null;choice=null;finalDoor=null;interaction=null;done=null;draw(0);}
function choose(i){
 if(interaction!=='choose'||selected!==null)return;
 selected=i;revealed=host(i,prize,gameRandom);draw(time);done?.();
}
function decide(strategy){
 if(interaction!=='decide'||choice!==null||revealed===null)return;
 choice=strategy;finalDoor=strategy==='stay'?selected:alternate(selected,revealed);draw(time);done?.();
}
buttons.forEach((btn,i)=>btn.onclick=()=>choose(i));$('stay').onclick=()=>decide('stay');$('change').onclick=()=>decide('switch');
function newRound(){
 round+=1;prize=sample(gameRandom);player.reset();
}
const checkpoints=[
 {at:1,kind:'interaction',prompt:tr('اختر بابًا قبل أن يفتح المقدّم أي باب.','Choose a door before the host opens anything.')},
 {at:4,kind:'interaction',prompt:tr('بقي بابان مغلقان. قرّر: التمسّك أم التغيير؟','Two doors remain closed. Decide: stay or switch?')},
 {at:7,kind:'response',prompt:tr('وفق قاعدة المقدّم، ما احتمال الفوز إذا غيّرنا اختيارنا دائمًا؟','Under the host rule, what is the probability of winning if we always switch?'),options:['1/3','1/2','2/3'],expectedIndex:2,explain:tr('التغيير يفوز عندما يكون الاختيار الأول خاطئًا؛ وهذا يحدث في حالتين من ثلاث.','Switching wins when the initial choice was wrong, which happens in two of three equally likely cases.')},
 {at:8.5,kind:'pause',prompt:tr('جولة واحدة لا تكفي. جرّب 1000 جولة وقارن معدلَي الفوز.','One round is not enough. Try 1,000 rounds and compare the win rates.')}
];
prize=sample(gameRandom);
const scene={duration:D,draw,reset,beginInteraction(checkpoint,complete){
 const kind=checkpoint.at===1?'choose':'decide';interaction=kind;done=complete;draw(time);
 if((kind==='choose'&&selected!==null)||(kind==='decide'&&choice!==null))complete();
 return()=>{if(interaction===kind){interaction=null;done=null;draw(time);}};
}};
player=Mashhad.mount($('stage'),scene,{mode:'animation',labels,guided:{pacing:'selfPaced',checkpoints}});window.montyPlayer=player;$('nextRound').onclick=newRound;$('startRound').onclick=()=>player.play();
function updateBatch(){
 $('stayRate').value=total?fmt(100*stayWins/total,1)+'%':'—';$('switchRate').value=total?fmt(100*switchWins/total,1)+'%':'—';
 $('stayBar').style.width=(total?100*stayWins/total:0)+'%';$('switchBar').style.width=(total?100*switchWins/total:0)+'%';
 $('batchStatus').textContent=total?tr('الجولات: '+total+' · فوز التمسّك: '+stayWins+' · فوز التغيير: '+switchWins,total+' paired rounds · Stay '+stayWins+' · Switch '+switchWins):tr('ابدأ التجربة لرؤية توزيع النتائج.','Run the experiment to compare results.');
 $('seedNote').textContent='Seed '+SEED+' · n = '+total; $('batchStatus').dataset.total=total;$('batchStatus').dataset.stay=stayWins;$('batchStatus').dataset.switch=switchWins;
}
function runBatch(n){
 for(let j=0;j<n;j++){
 const car=sample(batchRandom),pick=sample(batchRandom),open=host(pick,car,batchRandom),other=alternate(pick,open);
 if(open===car||open===pick||other===undefined)throw Error('Host rule violated');
 stayWins+=Number(car===pick);switchWins+=Number(car===other);
 }
 total+=n;updateBatch();
}
$('run100').onclick=()=>runBatch(100);$('run1000').onclick=()=>runBatch(1000);$('resetBatch').onclick=()=>{batchRandom=rng(SEED);total=0;stayWins=0;switchWins=0;updateBatch();};updateBatch();
})();
