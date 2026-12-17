(() => {
  'use strict';

  const cases = window.EGOWEAVE_QA_CASES;
  const assetPrefix = window.EGOWEAVE_ASSET_PREFIX || '';
  const byId = id => document.getElementById(id);
  const tabs = Array.from(document.querySelectorAll('[data-qa-family]'));
  const example = byId('qa-example');
  const video = byId('qa-video');
  const resume = byId('qa-resume');
  const replay = byId('qa-replay');
  const choices = byId('qa-options');
  const check = byId('qa-check');
  const feedback = byId('qa-feedback');
  const models = byId('qa-models');
  const panel = byId('qa-answer-panel');
  const waiting = byId('qa-waiting');
  const status = byId('qa-status');
  let sample;
  let reached = false;
  let answer = null;
  let checked = false;
  let frameRequest;
  let clipRun = 0;

  function mediaUrl(path) {
    return path.startsWith('https://') ? path : assetPrefix + path;
  }

  function updateAnswers() {
    for (const [index, button] of Array.from(choices.children).entries()) {
      button.setAttribute('aria-pressed', String(index === answer));
      button.classList.toggle('selected', !checked && index === answer);
      button.classList.toggle('correct', checked && index === sample.answer);
      button.classList.toggle('wrong', checked && index === answer && answer !== sample.answer);
      button.disabled = checked;
    }
    check.disabled = answer === null;
    check.textContent = checked ? 'Try again' : 'Check answer';
    feedback.hidden = !checked;
    if (checked) {
      const result = answer === sample.answer ? 'Correct.' : `You chose ${'ABCD'[answer]}.`;
      feedback.textContent = `${result} Reference answer ${'ABCD'[sample.answer]}. ${sample.options[sample.answer]}`;
    } else {
      feedback.textContent = '';
    }
    if (models) {
      models.hidden = !checked || !sample.predictions;
      if (models.hidden) models.open = false;
    }
  }

  function updateControls() {
    resume.hidden = !reached || !video.paused || video.ended || Boolean(video.error);
    if (video.error) {
      status.textContent = 'Video could not load. Choose another example or replay to try again.';
    } else if (video.ended) {
      status.textContent = 'Video complete. Replay to return to the question point.';
    } else if (!video.paused) {
      status.textContent = reached ? 'Playing past the question point.' : 'Playing toward the question point.';
    } else if (reached) {
      status.textContent = 'Paused. You can answer or continue watching.';
    } else {
      status.textContent = `The video pauses at ${sample.query.toFixed(2)} s.`;
    }
  }

  function stopWatchingFrames() {
    if (frameRequest !== undefined) video.cancelVideoFrameCallback(frameRequest);
    frameRequest = undefined;
  }

  function stopAtQuestion(time) {
    if (reached || video.seeking || time < sample.query) return;
    reached = true;
    video.pause();
    if (video.currentTime !== sample.query) video.currentTime = sample.query;
    stopWatchingFrames();
    waiting.hidden = true;
    panel.hidden = false;
    updateControls();
  }

  function watchFrame() {
    if (!('requestVideoFrameCallback' in video) || reached || video.paused || frameRequest !== undefined) return;
    frameRequest = video.requestVideoFrameCallback((_, frame) => {
      frameRequest = undefined;
      stopAtQuestion(frame.mediaTime);
      watchFrame();
    });
  }

  function resetQuestion() {
    stopWatchingFrames();
    reached = false;
    answer = null;
    checked = false;
    panel.hidden = true;
    waiting.hidden = false;
    updateAnswers();
  }

  function showCase(id) {
    clipRun++;
    video.pause();
    sample = cases.find(item => item.id === Number(id));
    byId('qa-case-type').textContent = `${sample.type} · ${sample.activity}`;
    byId('qa-query').textContent = `Question at ${sample.query.toFixed(2)} s`;
    byId('qa-question').textContent = sample.question;
    video.setAttribute('aria-label', `Illustrative video: ${sample.activity}`);
    if (sample.poster) video.poster = mediaUrl(sample.poster);
    else video.removeAttribute('poster');
    video.src = mediaUrl(sample.video);
    video.load();

    choices.replaceChildren(...sample.options.map((option, index) => {
      const button = document.createElement('button');
      const letter = document.createElement('strong');
      button.type = 'button';
      button.className = 'option';
      letter.textContent = 'ABCD'[index];
      button.append(letter, option);
      button.addEventListener('click', () => { answer = index; updateAnswers(); });
      return button;
    }));
    if (models) {
      const cards = Object.entries(sample.predictions || {}).map(([name, index]) => {
        const card = document.createElement('div');
        const letter = document.createElement('b');
        card.className = `pred ${index === sample.answer ? 'good' : 'bad'}`;
        letter.textContent = 'ABCD'[index];
        card.append(name, letter, sample.options[index]);
        return card;
      });
      byId('qa-predictions').replaceChildren(...cards);
    }
    resetQuestion();
    updateControls();
  }

  function showFamily(tab) {
    tabs.forEach(button => {
      const current = button === tab;
      button.classList.toggle('active', current);
      button.setAttribute('aria-selected', String(current));
      button.tabIndex = current ? 0 : -1;
    });
    byId('qa-panel').setAttribute('aria-labelledby', tab.id);
    const familyCases = cases.filter(item => item.family === tab.dataset.qaFamily);
    example.replaceChildren(...familyCases.map(item => new Option(`${item.type} · ${item.activity}`, item.id)));
    showCase(example.value);
  }

  async function playVideo() {
    const run = clipRun;
    try {
      await video.play();
    } catch (error) {
      if (run === clipRun && error.name !== 'AbortError') {
        status.textContent = 'Playback could not start. Try the video’s play control.';
      }
    }
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => showFamily(tab));
    tab.addEventListener('keydown', event => {
      const next = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      showFamily(tabs[next]);
      tabs[next].focus();
    });
  }
  example.addEventListener('change', () => showCase(example.value));
  check.addEventListener('click', () => {
    if (checked) answer = null;
    checked = !checked;
    updateAnswers();
    if (!checked) choices.firstElementChild.focus();
  });
  resume.addEventListener('click', playVideo);
  replay.addEventListener('click', () => {
    showCase(example.value);
    playVideo();
  });
  video.addEventListener('play', () => { updateControls(); watchFrame(); });
  video.addEventListener('pause', () => {
    if (video.paused) stopWatchingFrames();
    updateControls();
  });
  video.addEventListener('timeupdate', () => stopAtQuestion(video.currentTime));
  video.addEventListener('seeked', () => stopAtQuestion(video.currentTime));
  video.addEventListener('ended', updateControls);
  video.addEventListener('error', updateControls);
  showFamily(tabs[0]);
})();
