(() => {
  'use strict';

  const cases = window.EGOWEAVE_QA_CASES;
  const assetPrefix = window.EGOWEAVE_ASSET_PREFIX || '';
  const byId = id => document.getElementById(id);
  const tabs = Array.from(document.querySelectorAll('[data-qa-family]'));
  const example = byId('qa-example');
  const video = byId('qa-video');
  const play = byId('qa-play');
  const replay = byId('qa-replay');
  const seek = byId('qa-seek');
  const seekTrack = byId('qa-seek-track');
  const clock = byId('qa-clock');
  const fullscreen = byId('qa-fullscreen');
  const bufferClips = video.hasAttribute('data-buffer-clips') && /^https?:$/.test(location.protocol);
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
  let clipRequest;
  let clipObjectUrl;
  let loadingClip = false;
  let loadFailed = false;

  function mediaUrl(path) {
    return path.startsWith('https://') ? path : assetPrefix + path;
  }

  function timecode(seconds) {
    const tenths = Math.round(Math.max(0, seconds) * 10);
    return `${Math.floor(tenths / 600)}:${((tenths % 600) / 10).toFixed(1).padStart(4, '0')}`;
  }

  function syncTimeline(position = video.currentTime) {
    const duration = Number.isFinite(video.duration) ? video.duration : sample.duration;
    const elapsed = Math.min(position, duration);
    seek.max = String(duration);
    seek.value = String(elapsed);
    seek.disabled = video.readyState === 0 || Boolean(video.error);
    seek.setAttribute('aria-valuetext', `${timecode(elapsed)} of ${timecode(duration)}`);
    clock.textContent = `${timecode(elapsed)} / ${timecode(duration)}`;
    seekTrack.style.setProperty('--played', `${100 * elapsed / duration}%`);
    seekTrack.style.setProperty('--question-position', `${100 * sample.query / duration}%`);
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
    syncTimeline();
    play.disabled = loadingClip || loadFailed || Boolean(video.error);
    replay.disabled = loadingClip;
    play.textContent = !video.paused ? 'Pause' : video.ended ? 'Play again' : reached ? 'Continue video' : 'Play video';
    if (loadingClip) {
      status.textContent = 'Loading the video for playback and seeking…';
    } else if (loadFailed || video.error) {
      status.textContent = 'Video could not load. Restart to try again.';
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
    if (reached || video.seeking || time + 0.001 < sample.query) return;
    reached = true;
    video.pause();
    // Keep the paused frame on a normal crossing. Only rewind seeks or large overshoots.
    if (video.currentTime - sample.query > 0.08) video.currentTime = sample.query;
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

  async function loadClip(src) {
    clipRequest?.abort();
    loadFailed = false;
    if (!bufferClips) {
      video.src = src;
      video.load();
      return;
    }

    loadingClip = true;
    video.removeAttribute('src');
    video.load();
    if (clipObjectUrl) URL.revokeObjectURL(clipObjectUrl);
    clipObjectUrl = undefined;

    const request = new AbortController();
    clipRequest = request;
    try {
      // A complete local blob makes the clip seekable even when hosting omits byte ranges.
      const response = await fetch(src, { signal: request.signal });
      if (!response.ok) throw new Error(`Video request returned ${response.status}`);
      const blob = await response.blob();
      if (clipRequest !== request) return;
      clipObjectUrl = URL.createObjectURL(blob);
      video.src = clipObjectUrl;
      video.load();
    } catch (error) {
      if (clipRequest === request && error.name !== 'AbortError') loadFailed = true;
    } finally {
      if (clipRequest === request) {
        clipRequest = undefined;
        loadingClip = false;
        updateControls();
      }
    }
  }

  function showCase(id) {
    clipRun++;
    video.pause();
    sample = cases.find(item => item.id === Number(id));
    byId('qa-case-type').textContent = `${sample.type} · ${sample.activity}`;
    byId('qa-query').textContent = `Question at ${sample.query.toFixed(2)} s`;
    byId('qa-question').textContent = sample.question;
    video.setAttribute('aria-label', `${video.dataset.label || 'First-person video'}: ${sample.activity}`);
    if (sample.poster) video.poster = mediaUrl(sample.poster);
    else video.removeAttribute('poster');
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
    loadClip(mediaUrl(sample.video));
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
    example.replaceChildren(...familyCases.map(item => new Option(`${item.type} · ${item.activity} · ${item.duration.toFixed(1)} s`, item.id)));
    showCase(example.value);
  }

  async function playVideo() {
    const run = clipRun;
    try {
      await video.play();
    } catch (error) {
      if (run === clipRun && error.name !== 'AbortError') {
        status.textContent = 'Playback could not start. Restart to try again.';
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
  function restartVideo() {
    if (video.error || loadFailed) {
      showCase(example.value);
      return;
    } else {
      video.pause();
      video.currentTime = 0;
      resetQuestion();
      updateControls();
    }
    playVideo();
  }

  function togglePlayback() {
    if (!video.paused) video.pause();
    else if (video.ended) restartVideo();
    else playVideo();
  }

  play.addEventListener('click', togglePlayback);
  video.addEventListener('click', togglePlayback);
  replay.addEventListener('click', restartVideo);
  seek.addEventListener('input', () => {
    const requested = Number(seek.value);
    video.currentTime = reached ? requested : Math.min(requested, sample.query);
    syncTimeline();
  });
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await byId('qa-player').requestFullscreen();
    } catch {
      status.textContent = 'Fullscreen is unavailable in this viewer.';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
  });
  video.addEventListener('play', () => { updateControls(); watchFrame(); });
  video.addEventListener('pause', () => {
    if (video.paused) stopWatchingFrames();
    updateControls();
  });
  function syncPosition() {
    stopAtQuestion(video.currentTime);
    syncTimeline();
  }

  video.addEventListener('loadedmetadata', updateControls);
  video.addEventListener('timeupdate', syncPosition);
  video.addEventListener('seeked', syncPosition);
  video.addEventListener('ended', updateControls);
  video.addEventListener('error', updateControls);
  showFamily(tabs[0]);
})();
