(() => {
  'use strict';

  const video = document.getElementById('narration-video');
  const timeline = document.getElementById('events');
  const empty = document.getElementById('narration-empty');
  const selector = document.getElementById('narration-cases');
  const prefix = window.EGOWEAVE_ASSET_PREFIX || '';
  const takes = Array.from(selector.querySelectorAll('[data-narration-demo]'), button =>
    window.EGOWEAVE_DEMOS.find(demo => demo.id === button.dataset.narrationDemo));
  let take;
  let entries;
  let active = -1;

  function timestamp(seconds) {
    const tenths = Math.floor(seconds * 10);
    const minutes = Math.floor(tenths / 600);
    const remainder = ((tenths % 600) / 10).toFixed(1).padStart(4, '0');
    return `${minutes}:${remainder}`;
  }

  function createEntry([seconds, description]) {
    const label = document.createElement('time');
    label.dateTime = `PT${seconds}S`;
    label.textContent = timestamp(seconds);

    const entry = document.createElement('li');
    entry.hidden = true;
    entry.append(label, ' ', description.replace(/\.{2,}$/, '.'));
    return entry;
  }

  function selectTake(id) {
    video.pause();
    take = takes.find(demo => demo.id === id);
    active = -1;
    entries = take.events.map(createEntry);
    timeline.replaceChildren(...entries);
    timeline.scrollTop = 0;
    empty.hidden = false;
    document.getElementById('narration-title').textContent = take.title;
    const finalAnnotation = timestamp(take.events.at(-1)[0]);
    document.getElementById('narration-meta').textContent = `Full take · Ego RGB · ${take.events.length} reference actions through ${finalAnnotation}`;
    video.setAttribute('aria-label', `Full first-person video: ${take.title}`);
    video.poster = `${prefix}assets/multimodal/${take.id}-ego.jpg`;
    video.src = `${prefix}assets/multimodal/${take.id}-ego.mp4`;
    video.load();
    selector.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.narrationDemo === id));
    });
  }

  function syncNarration() {
    const next = take.events.findLastIndex(([seconds]) => seconds <= video.currentTime);
    if (active === next) return;

    entries[active]?.classList.remove('current');
    entries[active]?.removeAttribute('aria-current');
    const firstChanged = Math.min(active, next) + 1;
    const lastChanged = Math.max(active, next);
    for (let index = firstChanged; index <= lastChanged; index++) {
      entries[index].hidden = index > next;
    }
    active = next;
    empty.hidden = active >= 0;

    const current = entries[active];
    if (current) {
      current.classList.add('current');
      current.setAttribute('aria-current', 'true');
      timeline.scrollTop = current.offsetTop + current.offsetHeight - timeline.clientHeight;
    }
  }

  selector.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      if (take.id !== button.dataset.narrationDemo) selectTake(button.dataset.narrationDemo);
    });
  });
  video.addEventListener('timeupdate', syncNarration);
  video.addEventListener('seeked', syncNarration);
  selectTake(takes[0].id);
})();
