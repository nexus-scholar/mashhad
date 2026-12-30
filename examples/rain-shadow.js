(() => {
'use strict';
const {$,en,tr,labels}=Lab;if(en)document.title='Rain shadow | Mashhad';
const container=$('terrainScene');
let time=0,wind=1,view=0,active=false,complete=null,renderer=null,rotation=0,reducedMotion=false;
try { if(window.createRainShadowRenderer)renderer=window.createRainShadowRenderer(container); }catch(e){ /* clear fallback */ }
container.dataset.renderer=renderer?'webgl':'fallback';
$('terrainFallback').hidden=Boolean(renderer);
$('rendererLabel').textContent=renderer?'Three.js · 3D':tr('مقطع توضيحي · 2D','Illustrative section · 2D');
function draw(t,state){
 if(state)reducedMotion=Boolean(state.reducedMotion);time=t;const wetWest=wind===1,phase=t<3?0:t<6?1:2;
 $('stageTitle').textContent=phase===0?tr('الهواء الرطب يصعد','Moist air rises'):phase===1?tr('التكاثف وهطول الأمطار','Condensation and rain'):tr('هواء أكثر جفافًا خلف الجبل','Drier air behind the mountain');
 $('stageBadge').textContent=renderer?'3D · WebGL':'2D';
 $('windEast').setAttribute('aria-pressed',String(wetWest));$('windWest').setAttribute('aria-pressed',String(!wetWest));
 $('westReadout').dataset.wet=String(wetWest);$('eastReadout').dataset.wet=String(!wetWest);
 $('westStatus').textContent=wetWest?tr('مواجه للرياح · أكثر رطوبة','Windward · wetter'):tr('معاكس للرياح · أجفّ','Leeward · drier');
 $('eastStatus').textContent=wetWest?tr('معاكس للرياح · أجفّ','Leeward · drier'):tr('مواجه للرياح · أكثر رطوبة','Windward · wetter');
 $('viewOblique').setAttribute('aria-pressed',String(view===0));$('viewSide').setAttribute('aria-pressed',String(view===1));
 $('viewRotate').disabled=!renderer;$('viewOblique').disabled=!renderer;$('viewSide').disabled=!renderer;
 if(renderer)renderer.draw(reducedMotion?[1,4,8][phase]:t,wind,view,rotation);
 else{$('wetSlope').setAttribute('transform',wetWest?'':'translate(640 0) scale(-1 1)');$('fallbackAir').setAttribute('transform',wetWest?'':'translate(640 0) scale(-1 1)');}
}
function setWind(w){wind=w;draw(time);$('geoStatus').textContent=wind===1?tr('الهواء الرطب يأتي من الغرب.','Moist air arrives from the west.'):tr('انعكس الاتجاه؛ الآن يصبح السفح الشرقي هو المواجه للرياح.','Wind reversed: the eastern slope is now windward.');if(active&&wind===-1)complete?.();}
$('windEast').onclick=()=>setWind(1);$('windWest').onclick=()=>setWind(-1);
$('viewOblique').onclick=()=>{view=0;rotation=0;draw(time);};$('viewSide').onclick=()=>{view=1;rotation=0;draw(time);};$('viewRotate').onclick=()=>{view=0;rotation=(rotation+Math.PI/4)%(Math.PI*2);draw(time);};
const checkpoints=[
 {at:2,kind:'response',prompt:tr('إذا جاء الهواء الرطب من الغرب، فأي سفح يُتوقّع أن يكون أكثر رطوبة؟','If moist air arrives from the west, which slope is expected to be wetter?'),options:[tr('الغربي','West'),tr('الشرقي','East')],expectedIndex:0,explain:tr('يصعد الهواء على السفح المواجه للرياح، وقد يبرد حتى يتكاثف.','Air rises on the windward slope and may cool to saturation.')},
 {at:5,kind:'interaction',prompt:tr('اعكس اتجاه الرياح ليأتي الهواء الرطب من الشرق، وقارن الجانبين.','Reverse the wind so moist air comes from the east. Compare the two slopes.')},
 {at:8,kind:'response',prompt:tr('ما الذي غيّر موقع الظل المطري في نموذجنا؟','What moved the rain shadow in this model?'),options:[tr('زاوية الكاميرا','Camera angle'),tr('اتجاه الرياح الرطبة','Direction of moist wind')],expectedIndex:1,explain:tr('التضاريس ثابتة؛ يتبادل السفحان الدور عندما ينعكس الهواء الرطب.','The terrain stays fixed; the slopes swap roles when the moist wind reverses.')}
];
const scene={duration:10,draw,reset(){wind=1;time=0;view=0;rotation=0;active=false;complete=null;$('geoStatus').textContent='';draw(0);},beginInteraction(cp,done){active=true;complete=done;draw(time);if(wind===-1)done();return()=>{active=false;complete=null;};}};
const player=Mashhad.mount($('stage'),scene,{mode:'animation',labels,guided:{pacing:'selfPaced',checkpoints}});
const destroy=player.destroy.bind(player);
function release(e){if(e?.persisted)return;player.destroy();}
player.destroy=()=>{window.removeEventListener('pagehide',release);renderer?.dispose();destroy();};
window.addEventListener('pagehide',release);window.rainPlayer=player;
})();
