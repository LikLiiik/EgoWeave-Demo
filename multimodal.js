(() => {
  'use strict';
  const demos = window.EGOWEAVE_DEMOS;
  const asset = path => (window.EGOWEAVE_ASSET_PREFIX || '') + path;
  const byId = id => document.getElementById(id);
  const video = byId('hero-video');
  const canvas = byId('gaze-overlay');
  const context = canvas.getContext('2d');
  const screen = byId('multiscreen');
  const seek = byId('demo-seek');
  const play = byId('demo-play');
  const status = byId('demo-status');
  const hasPresentedFrameTime = 'requestVideoFrameCallback' in video;
  let demo = demos[0], deployment = false, activeFrameTime = 0;
  const time = value => {
    const whole = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
  };
  const poster = (sample, role = 'thumb') => asset(`assets/multimodal/${sample.id}-${role}.jpg`);
  function paint(mediaTime = activeFrameTime) {
    context.clearRect(0, 0, 864, 576);
    if (deployment || !demo) return;
    // The displayed stream is 12 FPS; use its actual presented frame time.
    const frame = Math.floor((mediaTime + 0.00001) * 30);
    const index = Math.floor((frame + 1) / 3);
    const point = demo.gaze[index];
    if (!point) {
      context.fillStyle = '#07111bdd'; context.fillRect(588, 536, 264, 28);
      context.fillStyle = '#d4e4f5'; context.font = '13px system-ui';
      context.fillText('Gaze unavailable at this frame', 598, 555);
      return;
    }
    const x = 576 + point[0] * 288, y = 288 + point[1] * 288;
    const halo = context.createRadialGradient(x, y, 0, x, y, 20);
    halo.addColorStop(0, '#5affd960'); halo.addColorStop(1, '#5affd900');
    context.fillStyle = halo; context.fillRect(x-20, y-20, 40, 40);
    context.strokeStyle = '#66ffe0'; context.lineWidth = 2;
    context.beginPath(); context.arc(x,y,8,0,Math.PI*2); context.stroke();
    context.fillStyle = '#ffffff'; context.beginPath(); context.arc(x,y,2,0,Math.PI*2); context.fill();
  }
  function update() {
    const duration = Number.isFinite(video.duration) ? video.duration : demo.displayDuration;
    seek.max = String(duration);
    seek.value = String(video.currentTime || 0);
    seek.setAttribute('aria-valuetext', `${time(video.currentTime)} of ${time(duration)}`);
    byId('demo-time').textContent = `${time(video.currentTime)} / ${time(duration)}`;
    play.textContent = video.paused ? 'Play' : 'Pause';
    play.setAttribute('aria-label', video.paused ? 'Play synchronized views' : 'Pause synchronized views');
    const index = demo.events.findLastIndex(e => e[0] <= video.currentTime);
    byId('hero-caption').textContent = index >= 0 ? demo.events[index][1].replace(/\.{2,}$/, '.') :
      (demo.events.length ? 'Play to follow the activity from its beginning.' : demo.title + ' — synchronized multiview and multimodal observations.');
  }
  function updateStatus() {
    if (video.error) {
      status.textContent = 'Video could not load. Select the activity to retry.';
      return;
    }
    if (video.ended) {
      status.textContent = 'Full take completed. Replay or choose another activity.';
      return;
    }
    let state = 'Ready';
    if (video.seeking) state = 'Seeking';
    else if (!video.paused) state = video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA ? 'Buffering' : 'Playing';
    else if (video.currentTime > 0) state = 'Paused';
    const view = deployment ? 'Ego RGB only' : 'Six synchronized views';
    status.textContent = `${state} · ${view}.`;
  }
  function select(id) {
    video.pause();
    demo = demos.find(d => d.id === id);
    activeFrameTime = 0;
    byId('demo-name').textContent = `${demo.label} · ${demo.title}`;
    byId('demo-take').textContent = `${demo.take} · ${demo.duration.toFixed(1)} s · Full take`;
    byId('hero-caption-label').textContent = demo.events.length ? 'Reference action' : 'Activity';
    byId('exo-one-label').textContent = `Exo RGB · ${demo.exoCameras[0]}`;
    byId('exo-two-label').textContent = `Exo RGB · ${demo.exoCameras[1]}`;
    video.poster = poster(demo, 'mosaic');
    video.src = asset(demo.video);
    video.load();
    video.playbackRate = Number(byId('demo-speed').value);
    document.querySelectorAll('.demo-case').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.demo === id)));
    document.querySelectorAll('[data-train-image]').forEach(img => img.src = poster(demo, img.dataset.trainImage));
    update(); updateStatus(); paint();
  }
  byId('demo-cases').innerHTML = demos.map(d => `<button class="demo-case" data-demo="${d.id}" aria-pressed="false"><img src="${poster(d)}" alt="${d.title}" loading="eager"><span class="case-title">${d.label}<small>${time(d.duration)}</small></span><span class="case-subtitle">${d.title}</span></button>`).join('');
  document.querySelectorAll('.demo-case').forEach(b => b.addEventListener('click', () => select(b.dataset.demo)));
  play.addEventListener('click', async () => {
    if (!video.paused) return video.pause();
    try {
      if (video.ended) video.currentTime = 0;
      await video.play();
    } catch (error) {
      if (error.name !== 'AbortError' && !video.error) {
        status.textContent = 'Playback could not start. Press Play to try again.';
      }
    }
  });
  byId('demo-restart').addEventListener('click', () => { video.currentTime = 0; });
  seek.step = 'any';
  seek.addEventListener('input', () => { video.currentTime = Number(seek.value); });
  byId('demo-speed').addEventListener('change', e => { video.playbackRate = Number(e.target.value); });
  byId('demo-fullscreen').addEventListener('click', async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await byId('multi-player').requestFullscreen(); }
    catch { status.textContent = 'Fullscreen is unavailable in this viewer.'; }
  });
  document.querySelectorAll('[data-demo-mode]').forEach(button => button.addEventListener('click', () => {
    deployment = button.dataset.demoMode === 'deployment';
    screen.classList.toggle('deployment', deployment);
    document.querySelectorAll('[data-demo-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    updateStatus();
    paint();
  }));
  video.addEventListener('timeupdate', update);
  for (const event of ['loadedmetadata', 'play', 'pause', 'seeking', 'seeked', 'ended']) {
    video.addEventListener(event, () => { update(); updateStatus(); });
  }
  for (const event of ['waiting', 'playing', 'error']) {
    video.addEventListener(event, updateStatus);
  }
  if (hasPresentedFrameTime) {
    const frame = (_, metadata) => { activeFrameTime = metadata.mediaTime; paint(); video.requestVideoFrameCallback(frame); };
    video.requestVideoFrameCallback(frame);
  } else {
    const frame = () => {
      activeFrameTime = Math.floor(video.currentTime * demo.display.fps) / demo.display.fps;
      paint();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  select(demo.id);
})();
