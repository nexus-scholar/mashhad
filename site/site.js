const $ = selector => document.querySelector(selector);
const english = new URLSearchParams(location.search).get('lang') === 'en';
const text = (ar, en) => english ? en : ar;
if (english) {
  $('#taylor').href = 'taylor-lab-en/';
  $('#oscillations').href = 'oscillations/?lang=en';
  $('#rc-circuit').href = 'rc-circuit/?lang=en';
  $('#monty-hall').href = 'monty-hall/?lang=en';
  for (const id of ['history-1962','french-story','rain-shadow']) $('#'+id).href = id+'/?lang=en';
  $('#portfolio').href = 'https://mouadh.info/';
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  document.title = 'Mashhad — Interactive scenes for the web';
  document.querySelectorAll('[data-en]').forEach(el => el.textContent = el.dataset.en);
  $('#language').lang = 'ar';
  $('#language span').textContent = 'العربية';
  $('#language').href = location.pathname;
  $('.guide').href = 'https://github.com/nexus-scholar/mashhad/blob/main/docs/first-scene.md';
}
$('#language').addEventListener('click', event => {
  event.currentTarget.hash = location.hash;
});

// Seeded stars keep the composition identical on both language versions.
let seed = 73;
function random() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
}
for (let i = 0; i < 90; i++) {
  const star = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  star.setAttribute('cx', random() * 640);
  star.setAttribute('cy', 52 + random() * 360);
  star.setAttribute('r', .5 + random() * 1.35);
  $('#stars').append(star);
}

const slider = $('input');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !motion.matches;
let time = 0;
let frame;
let previous;
function draw() {
  const angle = 2.2 - time * Math.PI / 6000;
  const x = 280 * Math.cos(angle);
  const y = 99 * Math.sin(angle);
  $('#sat').setAttribute('transform', `translate(${x} ${y}) rotate(${22 + 17 * Math.sin(angle)}) scale(${.56 + .4 * Math.sin(angle) ** 2})`);
  slider.value = time / 10;
  const stamp = '0:' + String(Math.floor(time / 1000)).padStart(2, '0');
  $('output').textContent = stamp + ' / 0:12';
  slider.setAttribute('aria-valuetext', stamp);
}
function tick(now) {
  if (previous !== undefined) time = (time + now - previous) % 12000;
  previous = now;
  draw();
  frame = requestAnimationFrame(tick);
}
function setPlayback(active) {
  playing = active;
  cancelAnimationFrame(frame);
  previous = undefined;
  $('#playback use').setAttribute('href', active ? '#pause' : '#play');
  $('#playback').ariaLabel = active ? text('إيقاف مؤقت', 'Pause') : text('تشغيل', 'Play');
  if (active) frame = requestAnimationFrame(tick);
}
slider.ariaLabel = text('موضع التشغيل', 'Playback position');
slider.oninput = () => {
  setPlayback(false);
  time = slider.valueAsNumber * 10;
  draw();
};
$('#playback').onclick = () => setPlayback(!playing);
$('#reset').ariaLabel = text('العودة إلى البداية', 'Restart');
$('#reset').onclick = () => {
  time = 0;
  draw();
};
motion.onchange = () => { if (motion.matches) setPlayback(false); };
document.addEventListener('visibilitychange', () => previous = undefined);
const expand = $('#expand');
if (!document.fullscreenEnabled) expand.remove();
expand.onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('#player').requestFullscreen();
function fullscreenLabel() {
  expand.ariaLabel = document.fullscreenElement ? text('الخروج من وضع ملء الشاشة', 'Exit fullscreen') : text('ملء الشاشة', 'Fullscreen');
}
document.onfullscreenchange = fullscreenLabel;
fullscreenLabel();
draw();
setPlayback(playing);

$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('code').textContent);
    $('#status').textContent = text('نُسخت الأوامر', 'Commands copied');
  } catch {
    window.getSelection().selectAllChildren($('code'));
    $('#status').textContent = text('انسخ النص المحدّد يدويًا', 'Copy the selected text manually');
  }
};
