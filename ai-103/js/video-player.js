// Build the native embed only after a play or chapter selection.
// The iframe can play independently if the optional YouTube API script is blocked.
window.AI103_VIDEO = (() => {
  let api, current;
  function playerAPI() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (!api) {
      api = new Promise(resolve => {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.referrerPolicy = 'strict-origin-when-cross-origin';
        const previous = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          resolve(window.YT);
          previous?.();
        };
        script.onerror = () => { api = null; resolve(null); script.remove(); };
        document.head.append(script);
      });
    }
    return api;
  }
  function snapshot(session) {
    if (!session?.playing || session.ended) return;
    const position = Math.floor(session.player?.getCurrentTime?.());
    if (Number.isFinite(position) && position >= 0) session.remember(position);
  }
  function close() {
    const session = current;
    if (!session) return;
    current = null;
    clearInterval(session.tick);
    snapshot(session);
    session.player?.destroy?.();
    session.frame.remove();
  }
  function start({host, video, offset, status, remember, complete}) {
    if (!/^[\w-]{11}$/.test(video.id)) return;
    if (!/^https?:$/.test(location.protocol)) {
      status('local');
      return;
    }
    if (navigator.onLine === false) {
      status('offline');
      return;
    }
    // Reuse the current connection and buffered media when jumping to a chapter.
    if (current?.ready && current.id === video.id && current.frame.parentNode === host) {
      try {
        current.player.seekTo(offset,true);
        current.player.playVideo();
        current.frame.focus({preventScroll:true});
        return;
      } catch { /* Recreate the native player if the API is no longer available. */ }
    }
    close();
    const url = new URL('https://www.youtube-nocookie.com/embed/' + video.id);
    url.search = new URLSearchParams({
      autoplay:'1', playsinline:'1', rel:'0', enablejsapi:'1',
      origin:location.origin, start:String(Math.max(0,Math.floor(offset)||0))
    });
    const frame = document.createElement('iframe');
    frame.src = url.href;
    frame.title = video.title + ' · ' + video.channel;
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const session = current = {id:video.id,frame,remember};
    const active = () => session === current && frame.isConnected;
    frame.onerror = () => { if (active()) status('unavailable'); };
    host.replaceChildren(frame);
    frame.focus({preventScroll:true});
    playerAPI().then(YT => {
      if (!active() || !YT?.Player) return;
      // Attach to the existing player so the original user gesture can start it.
      session.player = new YT.Player(frame, { events: {
        onReady() { if (active()) session.ready = true; },
        onStateChange(event) {
          if (!active()) return;
          clearInterval(session.tick);
          if (event.data === 0) {
            session.ended = true;
            session.playing = false;
            complete();
          } else if (event.data === 1) {
            session.ended = false;
            session.playing = true;
            status('');
            session.tick = setInterval(() => snapshot(session), 10000);
          } else if (event.data === 2) {
            snapshot(session);
            session.playing = false;
          }
        },
        onAutoplayBlocked(){ if (active()) status('manual'); },
        onError(event) {
          if (!active()) return;
          clearInterval(session.tick);
          session.playing = false;
          session.ready = false;
          status(event.data === 153 ? 'referrer' : 'unavailable');
        }
      }});
    }).catch(() => { /* Native playback and manual tracking remain available. */ });
  }
  window.addEventListener('pagehide', () => snapshot(current));
  document.addEventListener('visibilitychange', () => { if (document.hidden) snapshot(current); });
  return { start, close };
})();

