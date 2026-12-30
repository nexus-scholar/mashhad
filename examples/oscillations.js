(() => {
'use strict';
const $ = id => document.getElementById(id);
const en = new URLSearchParams(location.search).get('lang') === 'en';
const tr = (ar, english) => en ? english : ar;
if(!en) document.getElementById('language').href=location.pathname+'?lang=en';
if(en){
 document.documentElement.lang='en';document.documentElement.dir='ltr';
 document.title='Oscillations Lab | Mashhad';
 document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset.en);
 $('language').textContent='العربية';$('language').lang='ar';$('language').href=location.pathname;$('gallery').href='../?lang=en#examples';
 $('stage').setAttribute('aria-label','Oscillations lab');
 $('apparatus').setAttribute('aria-label','Mass, spring and damper on a horizontal track');
 $('graph').setAttribute('aria-label','Displacement over time');
}
const defaults={m:1,k:9,z:.25};
let {m,k,z}=defaults, time=0, player, guided=false, completeInteraction=null;
const A=.2,D=12;
const fmt=(v,n=2)=>Math.abs(v)<.5*10**(-n)?(0).toFixed(n):v.toFixed(n);
function model(t, mass=m, stiffness=k, ratio=z){
 const w=Math.sqrt(stiffness/mass),g=w*ratio;
 if(Math.abs(ratio-1)<1e-9){const e=Math.exp(-w*t);return {x:A*e*(1+w*t),v:-A*w*w*t*e};}
 if(ratio<1){const d=w*Math.sqrt(1-ratio*ratio),e=Math.exp(-g*t);return {x:A*e*(Math.cos(d*t)+g/d*Math.sin(d*t)),v:-A*e*w*w/d*Math.sin(d*t)};}
 const d=w*Math.sqrt(ratio*ratio-1),r1=-g+d,r2=-g-d,e1=Math.exp(r1*t),e2=Math.exp(r2*t);
 return {x:A*(-r2*e1+r1*e2)/(r1-r2),v:A*r1*r2*(e2-e1)/(r1-r2)};
}
function energy(t){const {x,v}=model(t);const initial=.5*k*A*A, elastic=.5*k*x*x, kinetic=.5*m*v*v;return {initial,elastic,kinetic,lost:Math.max(0,initial-elastic-kinetic)};}
let coord=null;
function drawGraph(){
 const svg=$('graph'),w=Math.max(240,Math.round(svg.clientWidth)),h=Math.max(160,Math.round(svg.clientHeight)),p={l:36,r:16,t:15,b:27},X=t=>p.l+t/D*(w-p.l-p.r),Y=x=>p.t+(.24-x)/.48*(h-p.t-p.b);
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 let grid='';
 for(let t=0;t<=D;t+=2){grid+='<path d="M'+X(t)+' '+p.t+'V'+(h-p.b)+'" stroke="#38546a"/><text x="'+X(t)+'" y="'+(h-8)+'" fill="#b5cbd7" text-anchor="middle">'+t+'</text>';}
 for(const x of [-.2,-.1,0,.1,.2]){grid+='<path d="M'+p.l+' '+Y(x)+'H'+(w-p.r)+'" stroke="'+(x===0?'#7893a5':'#38546a')+'"/><text x="'+(p.l-6)+'" y="'+(Y(x)+4)+'" text-anchor="end" fill="#b5cbd7">'+(x===0?'0':x.toFixed(1))+'</text>';}
 const curve=ratio=>Array.from({length:481},(_,i)=>{const t=D*i/480;return (i?'L':'M')+X(t).toFixed(2)+' '+Y(model(t,m,k,ratio).x).toFixed(2);}).join('');
 svg.innerHTML='<title>'+tr('الموضع بدلالة الزمن','Displacement over time')+'</title>'+grid+'<text x="'+p.l+'" y="10" fill="#c4dce5">x (m)</text><text x="'+(w-3)+'" y="10" text-anchor="end" fill="#c4dce5">t (s)</text><path d="'+curve(0)+'" fill="none" stroke="#8ba9be" stroke-width="1.5" stroke-dasharray="5 5"/><path d="'+curve(z)+'" fill="none" stroke="#68deca" stroke-width="2.6" stroke-linecap="round"/><line id="timeLine" y1="'+p.t+'" y2="'+(h-p.b)+'" stroke="#f3b858" stroke-dasharray="3 3"/><circle id="timeDot" r="5" fill="#f3b858" stroke="#142c41" stroke-width="1.5"/>';
 coord={X,Y};draw(time);
}
function draw(t){
 time=t;const {x,v}=model(t),px=270+420*x,end=px-39,first=63,last=end-9,span=last-first;
 $('mass').setAttribute('transform','translate('+px+',0)');
 let d='M58 83H'+first;for(let i=1;i<=20;i++)d+='L'+(first+span*i/21)+' '+(i%2?71:95);d+='L'+last+' 83H'+end;
 $('spring').setAttribute('d',d);$('damper').setAttribute('d','M112 115H'+end+' M135 106V124');
 $('position-indicator').setAttribute('cx',px);$('position-text').textContent='x = '+fmt(x,3)+' m';
 if(coord){const cx=coord.X(t),cy=coord.Y(x);$('timeLine').setAttribute('x1',cx);$('timeLine').setAttribute('x2',cx);$('timeDot').setAttribute('cx',cx);$('timeDot').setAttribute('cy',cy);}
 const e=energy(t);for(const name of ['elastic','kinetic','lost']){$(name+'Bar').style.width=Math.max(0,100*e[name]/e.initial)+'%';$(name).textContent=fmt(e[name],3)+' J';}
 $('total').textContent='Eₘ = '+fmt(e.elastic+e.kinetic,3)+' J   ·   v = '+fmt(v,3)+' m/s';
 $('energybar').setAttribute('aria-label',tr('كامنة '+fmt(e.elastic,3)+' جول، حركية '+fmt(e.kinetic,3)+' جول، مبددة '+fmt(e.lost,3)+' جول','Elastic '+fmt(e.elastic,3)+' J, kinetic '+fmt(e.kinetic,3)+' J, dissipated '+fmt(e.lost,3)+' J'));
}
function readout(){
 $('massRange').value=m;$('springRange').value=k;$('dampingRange').value=z;
 $('massValue').value=fmt(m,1)+' kg';$('springValue').value=fmt(k,0)+' N/m';$('dampingValue').value=fmt(z);
 $('period').value=fmt(2*Math.PI*Math.sqrt(m/k))+' s';$('coefficient').value=fmt(2*z*Math.sqrt(k*m))+' N·s/m';
 $('regime').textContent=z===0?tr('حرّ غير مخمّد','Undamped'):z<1?tr('شبه دوري','Underdamped'):z===1?tr('تخميد حرج','Critical damping'):tr('لا دوري','Overdamped');
 for(const b of document.querySelectorAll('[data-z]'))b.setAttribute('aria-pressed',String(Number(b.dataset.z)===z));
 drawGraph();
 if(completeInteraction&&z===1)completeInteraction();
}
function reset(){({m,k,z}=defaults);time=0;readout();}
for(const [id,key] of [['massRange','m'],['springRange','k'],['dampingRange','z']]){
 $(id).addEventListener('input',()=>{const value=Number($(id).value);if(key==='m')m=value;else if(key==='k')k=value;else z=value;readout();});
}
document.querySelectorAll('[data-z]').forEach(b=>b.addEventListener('click',()=>{z=Number(b.dataset.z);readout();}));
const labels=en?{}:{play:'تشغيل',pause:'إيقاف مؤقت',reset:'إعادة التجربة',fullscreen:'ملء الشاشة',exitFullscreen:'خروج من ملء الشاشة',seek:'الزمن',motion:'الحركة',controls:'أدوات التشغيل',motionAuto:'تلقائي',motionSmooth:'سلسة',motionReduced:'مخفّضة',continue:'متابعة',submit:'تحقّق',retry:'حاول مجدداً',reveal:'إظهار الإجابة',checkpointOf:'محطة {current} / {total}',options:'خيارات الإجابة',answer:'الإجابة: {answer}',revealed:'تم إظهار الإجابة',task:'أنجز المهمة في المشهد',optional:'اختياري',correct:'إجابة صحيحة',incorrect:'حاول مرة أخرى'};
function mount(useGuided){
 if(player)player.destroy();guided=useGuided;completeInteraction=null;
 $('free').setAttribute('aria-pressed',String(!guided));$('guided').setAttribute('aria-pressed',String(guided));reset();
 const scene={duration:D,draw,reset,resize:drawGraph,beginInteraction(_checkpoint,done){completeInteraction=done;if(z===1)done();return()=>{completeInteraction=null;};}};
 const checkpoints=[
 {at:1.5,kind:'response',prompt:tr('قارن حالات التخميد. أي عبارة صحيحة عن الطاقة الميكانيكية الكلية؟','Compare damping regimes. Which statement about total mechanical energy is correct?'),options:[tr('تزداد مع التخميد','It increases with damping'),tr('تتناقص مع التخميد وتبقى ثابتة بدونه','It decreases with damping and stays constant without damping'),tr('تبقى ثابتة في كل الحالات','It stays constant in every regime')],expectedIndex:1,explain:tr('يبدّد التخميد الطاقة الميكانيكية؛ أما النظام المثالي دون تخميد فيحفظها.','Damping dissipates mechanical energy; an ideal undamped system conserves it.')},
 {at:4,kind:'interaction',prompt:tr('اختر التخميد الحرج (ζ = 1) ولاحظ الفرق مع المنحنى المتقطع.','Select critical damping (ζ = 1) and compare it with the dashed curve.')},
 {at:8,kind:'pause',prompt:tr('هل التخميد الأكبر يعني دائماً عودة أسرع إلى التوازن؟ جرّب تخميداً قوياً بعد انتهاء التجربة.','Does more damping always mean a faster return toward equilibrium? Try strong damping after the experiment.')}
 ];
 player=Mashhad.mount($('stage'),scene,{mode:'animation',labels,...(guided?{guided:{pacing:'selfPaced',checkpoints}}:{})});window.oscillatorPlayer=player;
}
$('free').onclick=()=>mount(false);$('guided').onclick=()=>mount(true);
const presets=document.querySelector('.presets'), energyPanel=document.querySelector('.energy'), narrow=matchMedia('(max-width:780px)');
function arrangePresets(){(narrow.matches?$('phoneReadouts'):$('presetsHome')).append(presets);(narrow.matches?$('phoneReadouts'):$('energyHome')).append(energyPanel);}
narrow.addEventListener('change',arrangePresets);arrangePresets();
new ResizeObserver(()=>drawGraph()).observe($('graph'));
mount(false);
// Independent limiting cases and initial conditions, for all three regimes.
for(const ratio of [0,.25,1,1.5,2]){
 const initial=model(0,1,9,ratio);
 if(Math.abs(initial.x-A)>1e-12||Math.abs(initial.v)>1e-12)throw Error('Incorrect initial conditions');
 const w=3,expected=ratio===0?A*Math.cos(w):ratio===1?A*Math.exp(-w)*(1+w):null;
 if(expected!==null&&Math.abs(model(1,1,9,ratio).x-expected)>1e-12)throw Error('Incorrect limiting solution');
}
})();