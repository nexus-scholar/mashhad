// Optional classic script for interactive scenes. No clock or global shortcuts.
function stepSequence({stages, next, back, progress, status, render, resetInputs, finish, keyboardRoot}) {
  if (!Array.isArray(stages) || !stages.length ||
      stages.some(group => !Array.isArray(group) || !group.length))
    throw new TypeError('Expected nonempty stages of views');
  const events = new AbortController();
  let stage = 0, step = 0;
  function draw() {
    const group = stages[stage];
    const last = step === group.length - 1;
    const result = render(group[step], {
      stage: stage + 1, step, last, end: last && stage === stages.length - 1
    });
    progress.textContent = `${stage + 1} / ${stages.length}`;
    next.textContent = result.action;
    next.disabled = result.blocked === true;
    back.disabled = !stage && !step;
    if (status) status.textContent = result.announcement;
  }
  function reset() {
    stage = step = 0;
    resetInputs?.();
    draw();
    if (!next.disabled) next.focus();
  }
  next.addEventListener('click', () => {
    if (step + 1 < stages[stage].length) step++;
    else if (stage + 1 < stages.length) { stage++; step = 0; }
    else return finish ? finish() : reset();
    draw();
  }, {signal: events.signal});
  back.addEventListener('click', () => {
    if (step) step--;
    else if (stage) step = stages[--stage].length - 1;
    draw();
    if (back.disabled && !next.disabled) next.focus();
  }, {signal: events.signal});
  if (keyboardRoot) {
    const doc = keyboardRoot.ownerDocument;
    const forward = ['ArrowRight','ArrowDown','PageDown'];
    const reverse = ['ArrowLeft','ArrowUp','PageUp'];
    keyboardRoot.addEventListener('click', event => {
      if (doc.activeElement === doc.body && !event.defaultPrevented && !next.disabled)
        next.focus({preventScroll:true});
    }, {signal: events.signal});
    keyboardRoot.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey ||
          event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (target !== next && target !== back && target !== keyboardRoot &&
          (target.isContentEditable || target.closest('input,select,textarea,button,a,[role],[tabindex]'))) return;
      const button = forward.includes(event.key) ? next : reverse.includes(event.key) ? back : null;
      if (!button) return;
      event.preventDefault();
      if (!event.repeat && !button.disabled) button.click();
    }, {signal: events.signal});
  }
  reset();
  return {reset, refresh: draw, restartStage() { step = 0; draw(); },
    destroy() { events.abort(); }};
}
