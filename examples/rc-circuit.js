(() => {
'use strict';
const {$,en,tr,labels,fmt}=Lab;
if(en){document.title='RC Circuit Lab | Mashhad';$('circuit').setAttribute('aria-label','Ideal capacitor charging and discharging circuit');$('rcGraph').setAttribute('aria-label','Capacitor voltage over time');}
const D=16,S=8,E=6,defaults={r:20,c:100};
let {r,c}=defaults,time=0,player,guided=false,completeInteraction=null,coord=null;
const tau=(R=r,C=c)=>R*C/1000;
function model(t,R=r,C=c){
 const T=tau(R,C),charged=E*(1-Math.exp(-S/T)),charge=t<S;
 const u=charge?E*(1-Math.exp(-t/T)):charged*Math.exp(-(t-S)/T);
 const i=(charge?E-u:-u)/R; // mA with kΩ
 return {u,i,q:C*u,w:.5*C*u*u,charge,T}; // µC and µJ
}
function renderGraph(){
 const svg=$('rcGraph'),w=Math.max(210,Math.round(svg.clientWidth)),h=Math.max(160,Math.round(svg.clientHeight)),L=28,R=12,B=25,T=15,X=t=>L+t/D*(w-L-R),Y=u=>T+(E-u)/E*(h-T-B);
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 let grid='';
 for(const u of [0,2,4,6])grid+='<path d="M'+L+' '+Y(u)+'H'+(w-R)+'" stroke="#dce6e4"/><text x="'+(L-5)+'" y="'+(Y(u)+4)+'" fill="#4e6570" text-anchor="end">'+u+'</text>';
 for(const t of [0,4,8,12,16])grid+='<path d="M'+X(t)+' '+T+'V'+(h-B)+'" stroke="#dce6e4"/><text x="'+X(t)+'" y="'+(h-7)+'" fill="#4e6570" text-anchor="middle">'+t+'</text>';
 const curve=Array.from({length:321},(_,i)=>{const t=D*i/320;return(i?'L':'M')+X(t).toFixed(2)+' '+Y(model(t).u).toFixed(2);}).join('');
 svg.innerHTML='<title>'+tr('توتر المكثفة بدلالة الزمن','Capacitor voltage over time')+'</title>'+grid+'<path d="M'+X(S)+' '+T+'V'+(h-B)+'" stroke="#a96e23" stroke-width="2" stroke-dasharray="5 5"/><text x="'+L+'" y="11" fill="#4e6570">uC (V)</text><text x="'+(w-3)+'" y="11" text-anchor="end" fill="#4e6570">t (s)</text><path d="'+curve+'" fill="none" stroke="#0e766d" stroke-width="3" stroke-linecap="round"/><line id="rcMarker" y1="'+T+'" y2="'+(h-B)+'" stroke="#bc872f" stroke-dasharray="3 3"/><circle id="rcPoint" r="5" fill="#d49a3d" stroke="white" stroke-width="1.5"/>';
 coord={X,Y};draw(time);
}
function draw(t,settings={}){
 time=t;const v=model(t),fraction=v.u/E,amp=Math.min(1,Math.abs(v.i)/(E/r));
 $('switchBlade').setAttribute('d',v.charge?'M228 95L190 95':'M228 95L190 55');
 $('activePath').setAttribute('d',v.charge?'M90 95H183L228 95H496V144M496 184V254H90V186M90 160V95':'M189 55L228 95H496V144M496 184V254H148V55H189');
 $('currentArrow').setAttribute('d',v.charge?'M360 95H417':'M417 95H360');$('currentArrow').setAttribute('opacity',.25+.75*amp);
 $('capFill').setAttribute('opacity',.1+.9*fraction);$('charges').setAttribute('opacity',fraction);
 const x=t=>v.charge?350+t*105:455-t*105;
 $('pulses').innerHTML=Array.from({length:5},(_,i)=>{const p=settings.reducedMotion?i/5:((i/5+v.T*(v.charge?1-Math.exp(-t/v.T):(model(S).u/E)*(1-Math.exp(-(t-S)/v.T)))*.7)%1);return '<circle cx="'+x(p)+'" cy="95" r="3" opacity="'+(.15+.85*amp)+'"/>';}).join('');
 $('phase').textContent=v.charge?tr('الشحن','Charging'):tr('التفريغ','Discharging');
 $('voltageLabel').textContent='uC = '+fmt(v.u)+' V';$('voltage').value=fmt(v.u)+' V';$('current').value=(v.i>0?'+':'')+fmt(v.i,3)+' mA';$('charge').value=fmt(v.q,0)+' µC';$('energy').textContent=fmt(v.w/1000,3)+' mJ';$('circuitNote').textContent='t = '+fmt(t)+' s';
 $('phaseNote').textContent=v.charge?tr('التيار في الاتجاه الموجب، وتزداد الشحنة.','Current is positive; stored charge increases.'):tr('التيار في الاتجاه المعاكس، وتتناقص الشحنة.','Current reverses; stored charge decreases.');
 if(coord){$('rcMarker').setAttribute('x1',coord.X(t));$('rcMarker').setAttribute('x2',coord.X(t));$('rcPoint').setAttribute('cx',coord.X(t));$('rcPoint').setAttribute('cy',coord.Y(v.u));}
}
function readout(){
 $('resistance').value=r;$('capacitance').value=c;$('rOut').value=r+' kΩ';$('cOut').value=c+' µF';$('tau').textContent=fmt(tau())+' s';$('resistorLabel').textContent='R = '+r+' kΩ';renderGraph();
 if(completeInteraction&&Math.abs(tau()-3)<1e-10)completeInteraction();
}
function reset(){({r,c}=defaults);time=0;readout();}
$('resistance').oninput=()=>{r=Number($('resistance').value);readout();};
$('capacitance').oninput=()=>{c=Number($('capacitance').value);readout();};
const checkpoints=[
 {at:1,kind:'response',prompt:tr('إذا بدأت المكثفة غير مشحونة، فما نسبة توترها إلى توتر المنبع عند t = τ؟','If the capacitor starts uncharged, what fraction of source voltage does it reach at t = τ?'),options:[tr('نحو 37٪','About 37%'),tr('نحو 63٪','About 63%'),tr('100٪','100%')],expectedIndex:1,explain:tr('1 − e⁻¹ ≈ 0.632.','1 − e⁻¹ ≈ 0.632.')},
 {at:6,kind:'interaction',prompt:tr('اضبط R و C حتى يصبح الثابت الزمني τ = 3 s. عند الزمن الحالي يمر ثابتان زمنيان.','Set R and C so the time constant is τ = 3 s. At this instant two time constants have elapsed.')},
 {at:8,kind:'response',prompt:tr('عند تبديل القاطعة، ما الكمية التي تبقى مستمرة في هذا النموذج المثالي؟','At the switching instant, which quantity stays continuous in this ideal model?'),options:[tr('توتر المكثفة','Capacitor voltage'),tr('اتجاه التيار','Current direction'),tr('توتر المنبع المتصل بالمكثفة','Source voltage connected to the capacitor')],expectedIndex:0,explain:tr('لا تتغير شحنة المكثفة لحظيًا مع تيار محدود؛ لكن يتبدّل اتجاه التيار.','Capacitor charge cannot change instantaneously with finite current; current reverses.')},
 {at:14,kind:'pause',prompt:tr('جرّب زيادة المقاومة ومقارنة التوتر عند الزمن نفسه.','Try increasing resistance and comparing voltage at the same instant.')}
];
function mount(useGuided){
 if(player)player.destroy();guided=useGuided;completeInteraction=null;
 $('free').setAttribute('aria-pressed',String(!guided));$('guided').setAttribute('aria-pressed',String(guided));reset();
 const scene={duration:D,draw,reset,resize:renderGraph,beginInteraction(_checkpoint,done){completeInteraction=done;if(Math.abs(tau()-3)<1e-10)done();return()=>{completeInteraction=null;};}};
 player=Mashhad.mount($('stage'),scene,{mode:'animation',labels,...(guided?{guided:{pacing:'selfPaced',checkpoints}}:{})});
 window.rcPlayer=player;
}
$('free').onclick=()=>mount(false);$('guided').onclick=()=>mount(true);
new ResizeObserver(()=>renderGraph()).observe($('rcGraph'));mount(false);
})();
